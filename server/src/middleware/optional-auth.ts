import type { NextFunction, Request, Response } from 'express';
import { verifyToken, AUTH_COOKIE } from '../lib/jwt.js';

export function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const token = req.cookies?.[AUTH_COOKIE];

  if (!token) {
    return next();
  }

  try {
    req.user = verifyToken(token);
  } catch {
    // Ignore invalid tokens for optional auth routes.
  }

  next();
}
