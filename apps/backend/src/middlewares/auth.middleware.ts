import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '@clerk/express';

export interface AuthRequest extends Request {
  userId?: string;
  empresaId?: string;
}

export async function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
      res.status(401).json({ error: 'No token provided' });
      return;
    }

    const token = authHeader.substring(7);

    // Verify Clerk JWT using the official @clerk/express verifyToken helper
    const payload = await verifyToken(token, {
      secretKey: process.env.CLERK_SECRET_KEY,
    });

    if (!payload?.sub) {
      res.status(401).json({ error: 'Invalid token payload' });
      return;
    }

    req.userId = payload.sub;

    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}