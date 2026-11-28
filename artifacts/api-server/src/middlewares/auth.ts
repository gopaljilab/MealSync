import type { Request, Response, NextFunction } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  if (!req.session || !req.session.userId) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }
  next();
}

export function requireRole(allowedRoles: string | string[]) {
  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    if (!req.session || !req.session.userId) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }

    let role = req.session.role;
    if (!role) {
      const [user] = await db
        .select({ role: usersTable.role })
        .from(usersTable)
        .where(eq(usersTable.id, req.session.userId))
        .limit(1);

      if (!user) {
        res.status(401).json({ error: "User session invalid or user not found" });
        return;
      }
      role = user.role;
      req.session.role = role;
    }

    if (!roles.includes(role)) {
      res.status(403).json({
        error: `Access denied. Operation requires one of the following roles: [${roles.join(", ")}]. Current role: ${role}`,
      });
      return;
    }

    next();
  };
}
