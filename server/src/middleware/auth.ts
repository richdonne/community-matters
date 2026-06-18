import type { NextFunction, Request, Response } from 'express';
import { verifyToken, AUTH_COOKIE, type JwtPayload } from '../lib/jwt.js';
import { AppError } from './error-handler.js';

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const token = req.cookies?.[AUTH_COOKIE];

  if (!token) {
    return next(new AppError(401, 'Authentication required'));
  }

  try {
    req.user = verifyToken(token);
    next();
  } catch {
    next(new AppError(401, 'Invalid or expired session'));
  }
}

export function requireAdmin(req: Request, _res: Response, next: NextFunction) {
  if (!req.user) {
    return next(new AppError(401, 'Authentication required'));
  }

  if (req.user.role !== 'ADMIN') {
    return next(new AppError(403, 'Admin access required'));
  }

  next();
}
