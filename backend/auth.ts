import bcrypt from "bcryptjs";
import type { Request } from "express";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: string;
  organizationId?: string;
}

declare module "express-session" {
  interface SessionData {
    userId?: string;
    organizationId?: string;
  }
}

declare module "express-serve-static-core" {
  interface Request {
    user?: AuthUser;
    organizationId?: string;
  }
}

// Password hashing
export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

// Password verification
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// Helper to get user from session
export function getUserFromRequest(req: Request): AuthUser | null {
  if (!req.session.userId) {
    return null;
  }

  return req.user || null;
}

