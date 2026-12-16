import type { NextFunction, Request, Response } from 'express';

export function httpResponse<T>(
  res: Response,
  req: Request,
  next: NextFunction,
  message: string,
  data: T,
): void {
  const statusCode = 200;

  console.log('HTTP response', {
    method: req.method,
    url: req.url,
    statusCode,
    message,
  });

  try {
    res.status(statusCode).json({
      success: true,
      message,
      data,
    });
  } catch (error) {
    next(error);
  }
}