import type { Request, Response, NextFunction } from "express";
import { log } from "../vite";
import type { AuthUser } from "../auth";

export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
  organizationId?: string;
}

// Middleware to require authentication
export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.session.userId) {
    return res.status(401).json({ error: "Unauthorized - Please login" });
  }
  next();
}

// Middleware to optionally load user (doesn't fail if not authenticated)
export function optionalAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  // This allows routes to work with or without auth
  next();
}

// Helper to log authentication events
export function logAuth(message: string, userId?: string) {
  log(`[AUTH] ${message}${userId ? ` - User: ${userId}` : ""}`, "auth");
}

