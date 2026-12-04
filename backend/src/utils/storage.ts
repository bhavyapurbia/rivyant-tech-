import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { Types } from 'mongoose';
import { env } from '../config/env';
import { MediaAsset } from '../models/MediaAsset';

export interface StoredFileResult {
  storedName: string;
  url: string;
  driver: string;
}

export const ensureUploadDirs = (): void => {
  if (env.storageDriver === 'mongodb') return;
  const dirs = [
    env.uploadDir,
    path.join(env.uploadDir, 'public'),
    path.join(env.uploadDir, 'private'),
  ];
  for (const dir of dirs) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }
};

export const generateSafeFileName = (originalName: string): string => {
  const ext = path.extname(originalName).toLowerCase().replace(/[^a-z0-9.]/g, '');
  const random = crypto.randomBytes(16).toString('hex');
  return `${Date.now()}-${random}${ext}`;
};

export const saveBufferToStorage = async (
  buffer: Buffer,
  originalName: string,
  visibility: 'public' | 'private',
  mimeType = 'application/octet-stream',
  uploadedBy?: Types.ObjectId | string
): Promise<StoredFileResult> => {
  const storedName = generateSafeFileName(originalName);

  if (env.storageDriver === 'mongodb') {
    await MediaAsset.create({
      storedName,
      originalName,
      mimeType,
      size: buffer.length,
      visibility,
      data: buffer,
      uploadedBy: uploadedBy || undefined,
    });

    const url =
      visibility === 'public'
        ? `/api/files/media/${storedName}`
        : `/api/files/stored/${storedName}`;

    return {
      storedName,
      url,
      driver: 'mongodb',
    };
  }

  ensureUploadDirs();
  const targetDir = path.join(env.uploadDir, visibility);
  const fullPath = path.join(targetDir, storedName);
  await fs.promises.writeFile(fullPath, buffer);

  const url =
    visibility === 'public'
      ? `/uploads/public/${storedName}`
      : `/api/files/stored/${storedName}`;

  return {
    storedName,
    url,
    driver: env.storageDriver,
  };
};

export const deleteFromStorage = async (
  storedName: string,
  visibility: 'public' | 'private'
): Promise<void> => {
  const safeName = path.basename(storedName);
  await MediaAsset.deleteOne({ storedName: safeName });

  const fullPath = path.join(env.uploadDir, visibility, safeName);
  if (fs.existsSync(fullPath)) {
    await fs.promises.unlink(fullPath);
  }
};

export const getPrivateFilePath = (storedName: string): string => {
  return path.join(env.uploadDir, 'private', path.basename(storedName));
};

export const getPublicFilePath = (storedName: string): string => {
  return path.join(env.uploadDir, 'public', path.basename(storedName));
};
