import type { Request, Response, NextFunction } from "express";
import type { User } from "@shared/schema";

// Extend Express Request to include user
declare global {
  namespace Express {
    interface User {
      id: string;
      username: string;
      email: string;
      role: string;
    }
  }
}

// Middleware to require authentication
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ error: "Unauthorized. Please log in." });
}

// Middleware to check if user is a physician
export function requirePhysician(req: Request, res: Response, next: NextFunction) {
  if (req.isAuthenticated() && req.user?.role === "Physician") {
    return next();
  }
  res.status(403).json({ error: "Forbidden. Physician role required." });
}

// Middleware to check if user is an NP
export function requireNP(req: Request, res: Response, next: NextFunction) {
  if (req.isAuthenticated() && req.user?.role === "NP") {
    return next();
  }
  res.status(403).json({ error: "Forbidden. NP role required." });
}

// Middleware to attach profile to request
export async function attachProfile(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    return next();
  }

  try {
    const { storage } = await import("../storage");
    const profile = await storage.getProfileByUserId(req.user.id);
    (req as any).profile = profile;
    next();
  } catch (error) {
    console.error("Error attaching profile:", error);
    next();
  }
}
