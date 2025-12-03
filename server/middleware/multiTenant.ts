import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../types";

export function multiTenantMiddleware(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  // Super admin doesn't need tenantId
  if (req.user?.role === "SUPER_ADMIN") {
    next();
    return;
  }

  // All other users must have tenantId
  if (!req.user?.tenantId) {
    return res.status(403).json({
      success: false,
      message: "Tenant context required",
    });
  }

  // Attach tenantId to request for data isolation
  req.tenantId = req.user.tenantId;
  next();
}

export function validateTenantId(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  const tenantId = req.query.tenantId as string;

  // Only super admin can query across tenants
  if (
    req.user?.role === "SUPER_ADMIN" &&
    tenantId
  ) {
    req.tenantId = tenantId;
    next();
    return;
  }

  // Other users can only access their own tenant
  if (req.user?.tenantId) {
    req.tenantId = req.user.tenantId;
    next();
    return;
  }

  res.status(403).json({
    success: false,
    message: "Unauthorized tenant access",
  });
}
