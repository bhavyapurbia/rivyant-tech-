import { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { ApiError } from '../utils/apiError';
import { env } from '../config/env';

export const notFoundHandler = (_req: Request, res: Response): void => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found.',
  });
};

export const errorHandler = (
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (err instanceof ApiError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
    return;
  }

  if (err instanceof multer.MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? `File exceeds maximum allowed size (${env.maxFileSizeMb}MB).`
        : err.message;
    res.status(400).json({ success: false, message });
    return;
  }

  if (err?.name === 'ValidationError') {
    const messages = Object.values(err.errors || {}).map((e: any) => e.message);
    res.status(400).json({
      success: false,
      message: messages[0] || 'Database validation failed.',
      details: messages,
    });
    return;
  }

  if (err?.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'record';
    res.status(409).json({
      success: false,
      message: `A ${field} with this value already exists.`,
    });
    return;
  }

  if (err?.name === 'CastError') {
    res.status(400).json({
      success: false,
      message: 'Invalid identifier format.',
    });
    return;
  }

  console.error('[Unhandled Error]', err);
  res.status(500).json({
    success: false,
    message: env.isProd ? 'Internal server error.' : err?.message || 'Internal server error.',
  });
};
