import { Router } from "express";
import { authMiddleware, requireRole } from "../middleware/auth";
import { tenantService } from "../services/tenantService";
import { AuthenticatedRequest } from "../types";

const router = Router();

// Super admin only routes
router.post(
  "/",
  authMiddleware,
  requireRole("SUPER_ADMIN"),
  async (req: AuthenticatedRequest, res) => {
    try {
      const { name, email, phone, address } = req.body;

      if (!name || !email) {
        return res.status(400).json({
          success: false,
          message: "Name and email are required",
        });
      }

      const tenant = await tenantService.createTenant({
        name,
        email,
        phone,
        address,
      });

      res.status(201).json({
        success: true,
        message: "Tenant created successfully",
        data: tenant,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to create tenant";
      res.status(400).json({
        success: false,
        message,
      });
    }
  }
);

router.get(
  "/",
  authMiddleware,
  requireRole("SUPER_ADMIN"),
  async (req: AuthenticatedRequest, res) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const result = await tenantService.getTenants(page, limit);

      res.json({
        success: true,
        message: "Tenants retrieved successfully",
        data: result.data,
        pagination: result.pagination,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to fetch tenants";
      res.status(400).json({
        success: false,
        message,
      });
    }
  }
);

router.get(
  "/:tenantId",
  authMiddleware,
  async (req: AuthenticatedRequest, res) => {
    try {
      const { tenantId } = req.params;

      // Only super admin or users of this tenant can view
      if (
        req.user?.role !== "SUPER_ADMIN" &&
        req.user?.tenantId !== tenantId
      ) {
        return res.status(403).json({
          success: false,
          message: "Unauthorized",
        });
      }

      const tenant = await tenantService.getTenant(tenantId);

      if (!tenant) {
        return res.status(404).json({
          success: false,
          message: "Tenant not found",
        });
      }

      res.json({
        success: true,
        message: "Tenant retrieved successfully",
        data: tenant,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to fetch tenant";
      res.status(400).json({
        success: false,
        message,
      });
    }
  }
);

router.put(
  "/:tenantId",
  authMiddleware,
  requireRole("SUPER_ADMIN", "COLLEGE_ADMIN"),
  async (req: AuthenticatedRequest, res) => {
    try {
      const { tenantId } = req.params;
      const { name, email, phone, address } = req.body;

      // College admin can only update their own tenant
      if (req.user?.role === "COLLEGE_ADMIN" && req.user?.tenantId !== tenantId) {
        return res.status(403).json({
          success: false,
          message: "Unauthorized",
        });
      }

      const tenant = await tenantService.updateTenant(tenantId, {
        name,
        email,
        phone,
        address,
      });

      res.json({
        success: true,
        message: "Tenant updated successfully",
        data: tenant,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to update tenant";
      res.status(400).json({
        success: false,
        message,
      });
    }
  }
);

router.delete(
  "/:tenantId",
  authMiddleware,
  requireRole("SUPER_ADMIN"),
  async (req: AuthenticatedRequest, res) => {
    try {
      const { tenantId } = req.params;

      await tenantService.deleteTenant(tenantId);

      res.json({
        success: true,
        message: "Tenant deleted successfully",
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to delete tenant";
      res.status(400).json({
        success: false,
        message,
      });
    }
  }
);

export default router;
