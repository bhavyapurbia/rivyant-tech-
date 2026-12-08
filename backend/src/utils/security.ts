import { NextFunction, Request, Response } from 'express';
import path from 'path';
import { ApiError } from './apiError';

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export const escapeHtml = (value: unknown): string => {
  const str = String(value ?? '');
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

export const isSafeHttpUrl = (raw?: string): boolean => {
  if (!raw || !raw.trim()) return true;
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

export const isSafeAssetOrHttpUrl = (raw?: string): boolean => {
  if (!raw || !raw.trim()) return true;
  const val = raw.trim();
  if (val.startsWith('/api/files/') || val.startsWith('/uploads/')) {
    return !val.includes('..') && !/[\r\n<>"']/.test(val);
  }
  return isSafeHttpUrl(val);
};

const sanitizeObjectInPlace = (input: unknown, depth = 0): unknown => {
  if (depth > 12 || input === null || typeof input !== 'object') {
    return input;
  }

  if (Array.isArray(input)) {
    for (let i = 0; i < input.length; i += 1) {
      input[i] = sanitizeObjectInPlace(input[i], depth + 1);
    }
    return input;
  }

  const record = input as Record<string, unknown>;
  for (const key of Object.keys(record)) {
    if (key.startsWith('$') || DANGEROUS_KEYS.has(key)) {
      delete record[key];
      continue;
    }
    record[key] = sanitizeObjectInPlace(record[key], depth + 1);
  }
  return record;
};

export const sanitizeRequestMiddleware = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  if (req.body && typeof req.body === 'object') {
    sanitizeObjectInPlace(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    sanitizeObjectInPlace(req.query);
  }
  if (req.params && typeof req.params === 'object') {
    sanitizeObjectInPlace(req.params);
  }
  next();
};

const startsWithBytes = (buf: Buffer, bytes: number[]): boolean => {
  if (buf.length < bytes.length) return false;
  for (let i = 0; i < bytes.length; i += 1) {
    if (buf[i] !== bytes[i]) return false;
  }
  return true;
};

const hasExecutableOrScriptPrefix = (buf: Buffer): boolean => {
  // Windows PE/EXE/DLL ("MZ"), Linux ELF, Mach-O, Shebang scripts
  if (startsWithBytes(buf, [0x4d, 0x5a])) return true;
  if (startsWithBytes(buf, [0x7f, 0x45, 0x4c, 0x46])) return true;
  if (startsWithBytes(buf, [0x23, 0x21])) return true;

  const head = buf.subarray(0, 512).toString('utf8').trimStart().toLowerCase();
  if (
    head.startsWith('<!doctype') ||
    head.startsWith('<html') ||
    head.startsWith('<script') ||
    head.startsWith('<svg') ||
    head.startsWith('<?php')
  ) {
    return true;
  }
  return false;
};

export const assertSafeUploadedFile = (
  file: Express.Multer.File,
  mode: 'image' | 'document'
): void => {
  const buf = file.buffer;
  if (!buf || buf.length === 0) {
    throw new ApiError(400, 'Uploaded file is empty.');
  }

  if (hasExecutableOrScriptPrefix(buf)) {
    throw new ApiError(400, 'Potentially unsafe or executable file content was rejected.');
  }

  const ext = path.extname(file.originalname || '').toLowerCase();

  if (ext === '.jpg' || ext === '.jpeg') {
    if (!startsWithBytes(buf, [0xff, 0xd8, 0xff])) {
      throw new ApiError(400, 'Invalid JPEG file signature.');
    }
    return;
  }

  if (ext === '.png') {
    if (!startsWithBytes(buf, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
      throw new ApiError(400, 'Invalid PNG file signature.');
    }
    return;
  }

  if (ext === '.gif') {
    const sig = buf.subarray(0, 6).toString('ascii');
    if (sig !== 'GIF87a' && sig !== 'GIF89a') {
      throw new ApiError(400, 'Invalid GIF file signature.');
    }
    return;
  }

  if (ext === '.webp') {
    const riff = buf.subarray(0, 4).toString('ascii');
    const webp = buf.subarray(8, 12).toString('ascii');
    if (riff !== 'RIFF' || webp !== 'WEBP') {
      throw new ApiError(400, 'Invalid WebP file signature.');
    }
    return;
  }

  if (mode === 'image') {
    throw new ApiError(400, 'Unsupported image format.');
  }

  if (ext === '.pdf') {
    if (buf.subarray(0, 5).toString('ascii') !== '%PDF-') {
      throw new ApiError(400, 'Invalid PDF file signature.');
    }
    return;
  }

  if (ext === '.zip' || ext === '.docx' || ext === '.xlsx') {
    const isPk =
      startsWithBytes(buf, [0x50, 0x4b, 0x03, 0x04]) ||
      startsWithBytes(buf, [0x50, 0x4b, 0x05, 0x06]);
    if (!isPk) {
      throw new ApiError(400, `Invalid ${ext.toUpperCase().slice(1)} archive signature.`);
    }
    return;
  }

  if (ext === '.doc' || ext === '.xls') {
    if (!startsWithBytes(buf, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])) {
      throw new ApiError(400, `Invalid ${ext.toUpperCase().slice(1)} document signature.`);
    }
    return;
  }

  if (ext === '.txt' || ext === '.csv') {
    if (buf.includes(0x00)) {
      throw new ApiError(400, 'Binary data is not allowed inside text or CSV uploads.');
    }
    return;
  }

  throw new ApiError(400, 'Unsupported file format.');
};
