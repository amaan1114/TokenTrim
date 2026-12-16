import type { ErrorRequestHandler } from 'express';
import { HttpError } from '../utils/httpError.js';

export const globalErrorHandler: ErrorRequestHandler = (
  error: unknown,
  req,
  res,
  next,
) => {
  const isHttpError = error instanceof HttpError;
  const statusCode = isHttpError ? error.statusCode : 500;
  const message = isHttpError ? error.message : 'Internal server error';

  console.error('HTTP request failed', {
    method: req.method,
    url: req.url,
    statusCode,
    error,
  });

  if (res.headersSent) {
    next(error);
    return;
  }

  res.status(statusCode).json({
    success: false,
    message,
    data: null,
  });
};