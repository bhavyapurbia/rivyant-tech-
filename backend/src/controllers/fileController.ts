import fs from 'fs';
import path from 'path';
import { Request, Response } from 'express';
import { MediaAsset } from '../models/MediaAsset';
import { ProjectFile } from '../models/ProjectFile';
import { Task } from '../models/Task';
import { AuthenticatedRequest } from '../middleware/auth';
import { ApiError, asyncHandler } from '../utils/apiError';
import {
  deleteFromStorage,
  getPrivateFilePath,
  getPublicFilePath,
  saveBufferToStorage,
} from '../utils/storage';
import { ensureProjectAccess } from './projectController';
import { assertSafeUploadedFile } from '../utils/security';

const SAFE_PUBLIC_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

export const uploadPublicImage = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.file) {
    throw new ApiError(400, 'Please select an image file to upload.');
  }
  assertSafeUploadedFile(req.file, 'image');
  const stored = await saveBufferToStorage(
    req.file.buffer,
    req.file.originalname,
    'public',
    req.file.mimetype,
    req.user?._id
  );
  res.status(201).json({
    success: true,
    message: 'Image uploaded successfully.',
    data: {
      url: stored.url,
      originalName: req.file.originalname,
      size: req.file.size,
      mimeType: req.file.mimetype,
    },
  });
});

export const servePublicMedia = asyncHandler(async (req: Request, res: Response) => {
  const safeName = path.basename(String(req.params.storedName || ''));
  if (!safeName) {
    throw new ApiError(404, 'Media file not found.');
  }

  const asset = await MediaAsset.findOne({ storedName: safeName, visibility: 'public' });
  if (asset) {
    const safeMime = SAFE_PUBLIC_IMAGE_MIMES.has(asset.mimeType)
      ? asset.mimeType
      : 'application/octet-stream';
    res.setHeader('Content-Type', safeMime);
    res.setHeader('Content-Length', asset.size.toString());
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'none'");
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.send(asset.data);
    return;
  }

  const filePath = getPublicFilePath(safeName);
  if (fs.existsSync(filePath)) {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'none'");
    res.sendFile(filePath);
    return;
  }

  throw new ApiError(404, 'Media file not found.');
});

export const uploadProjectFile = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.file) {
    throw new ApiError(400, 'Please select a file to upload.');
  }
  assertSafeUploadedFile(req.file, 'document');
  const { projectId, taskId, category = 'document', isPublic = 'false' } = req.body;
  if (!projectId) {
    throw new ApiError(400, 'Project ID is required.');
  }

  const project = await ensureProjectAccess(projectId, req.user);
  const publicFlag = req.user!.role === 'admin' && isPublic === 'true';
  const visibility = publicFlag ? 'public' : 'private';

  const stored = await saveBufferToStorage(
    req.file.buffer,
    req.file.originalname,
    visibility,
    req.file.mimetype,
    req.user!._id
  );

  const fileDoc = await ProjectFile.create({
    project: project._id,
    task: taskId || undefined,
    uploadedBy: req.user!._id,
    originalName: req.file.originalname,
    storedName: stored.storedName,
    storageDriver: stored.driver,
    url: stored.url,
    mimeType: req.file.mimetype,
    size: req.file.size,
    category,
    isPublic: publicFlag,
  });

  if (taskId) {
    await Task.findByIdAndUpdate(taskId, {
      $push: {
        attachments: {
          name: req.file.originalname,
          url: stored.url,
          size: req.file.size,
          mimeType: req.file.mimetype,
          uploadedAt: new Date(),
        },
      },
    });
  }

  const populated = await ProjectFile.findById(fileDoc._id).populate('uploadedBy', 'name role');
  res.status(201).json({
    success: true,
    message: 'File uploaded securely.',
    data: { file: populated },
  });
});

export const getProjectFiles = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const projectId = String(req.params.projectId);
  await ensureProjectAccess(projectId, req.user);
  const files = await ProjectFile.find({ project: projectId })
    .populate('uploadedBy', 'name role')
    .sort({ createdAt: -1 });
  res.json({ success: true, data: { files } });
});

export const downloadPrivateFile = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const safeName = path.basename(String(req.params.storedName || ''));
  const fileDoc = await ProjectFile.findOne({ storedName: safeName });
  if (!fileDoc) {
    throw new ApiError(404, 'File not found.');
  }

  await ensureProjectAccess(fileDoc.project.toString(), req.user);

  const safeDownloadName = path.basename(fileDoc.originalName || 'download').replace(/[\r\n"]/g, '_');

  const asset = await MediaAsset.findOne({ storedName: fileDoc.storedName });
  if (asset) {
    res.setHeader('Content-Type', asset.mimeType || fileDoc.mimeType || 'application/octet-stream');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'none'");
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${encodeURIComponent(safeDownloadName)}"`
    );
    res.send(asset.data);
    return;
  }

  const filePath = getPrivateFilePath(fileDoc.storedName);
  if (!fs.existsSync(filePath)) {
    throw new ApiError(404, 'Stored file could not be located.');
  }

  res.download(filePath, fileDoc.originalName);
});

export const deleteProjectFile = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const fileDoc = await ProjectFile.findById(req.params.fileId);
  if (!fileDoc) {
    throw new ApiError(404, 'File not found.');
  }

  await ensureProjectAccess(fileDoc.project.toString(), req.user);
  await deleteFromStorage(fileDoc.storedName, fileDoc.isPublic ? 'public' : 'private');
  await fileDoc.deleteOne();

  res.json({ success: true, message: 'File deleted.' });
});
