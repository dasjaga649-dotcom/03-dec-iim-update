import { Router } from "express";
import { authMiddleware, requireRole } from "../middleware/auth";
import { userService } from "../services/userService";
import { AuthenticatedRequest, UserRole } from "../types";

const router = Router();

// ============= STUDENT ROUTES =============
router.post(
  "/students",
  authMiddleware,
  requireRole("COLLEGE_ADMIN", "SUPER_ADMIN"),
  async (req: AuthenticatedRequest, res) => {
    try {
      const {
        email,
        password,
        firstName,
        lastName,
        rollNumber,
        batchId,
        sectionId,
        parentName,
        parentPhone,
      } = req.body;

      if (!req.tenantId) {
        return res.status(403).json({
          success: false,
          message: "Tenant context required",
        });
      }

      const result = await userService.createStudent(req.tenantId, {
        email,
        password,
        firstName,
        lastName,
        rollNumber,
        batchId,
        sectionId,
        parentName,
        parentPhone,
      });

      res.status(201).json({
        success: true,
        message: "Student created successfully",
        data: result,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to create student";
      res.status(400).json({
        success: false,
        message,
      });
    }
  }
);

router.get(
  "/students",
  authMiddleware,
  async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.tenantId) {
        return res.status(403).json({
          success: false,
          message: "Tenant context required",
        });
      }

      const students = await userService.getStudents(req.tenantId);

      res.json({
        success: true,
        message: "Students retrieved successfully",
        data: students,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to fetch students";
      res.status(400).json({
        success: false,
        message,
      });
    }
  }
);

router.get(
  "/students/:studentId",
  authMiddleware,
  async (req: AuthenticatedRequest, res) => {
    try {
      const { studentId } = req.params;

      if (!req.tenantId) {
        return res.status(403).json({
          success: false,
          message: "Tenant context required",
        });
      }

      const student = await userService.getStudent(req.tenantId, studentId);

      if (!student) {
        return res.status(404).json({
          success: false,
          message: "Student not found",
        });
      }

      res.json({
        success: true,
        message: "Student retrieved successfully",
        data: student,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to fetch student";
      res.status(400).json({
        success: false,
        message,
      });
    }
  }
);

// ============= TEACHER ROUTES =============
router.post(
  "/teachers",
  authMiddleware,
  requireRole("COLLEGE_ADMIN", "SUPER_ADMIN"),
  async (req: AuthenticatedRequest, res) => {
    try {
      const {
        email,
        password,
        firstName,
        lastName,
        departmentId,
        qualifications,
        experience,
      } = req.body;

      if (!req.tenantId) {
        return res.status(403).json({
          success: false,
          message: "Tenant context required",
        });
      }

      const result = await userService.createTeacher(req.tenantId, {
        email,
        password,
        firstName,
        lastName,
        departmentId,
        qualifications,
        experience,
      });

      res.status(201).json({
        success: true,
        message: "Teacher created successfully",
        data: result,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to create teacher";
      res.status(400).json({
        success: false,
        message,
      });
    }
  }
);

router.get(
  "/teachers",
  authMiddleware,
  async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.tenantId) {
        return res.status(403).json({
          success: false,
          message: "Tenant context required",
        });
      }

      const teachers = await userService.getTeachers(req.tenantId);

      res.json({
        success: true,
        message: "Teachers retrieved successfully",
        data: teachers,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to fetch teachers";
      res.status(400).json({
        success: false,
        message,
      });
    }
  }
);

router.get(
  "/teachers/:teacherId",
  authMiddleware,
  async (req: AuthenticatedRequest, res) => {
    try {
      const { teacherId } = req.params;

      if (!req.tenantId) {
        return res.status(403).json({
          success: false,
          message: "Tenant context required",
        });
      }

      const teacher = await userService.getTeacher(req.tenantId, teacherId);

      if (!teacher) {
        return res.status(404).json({
          success: false,
          message: "Teacher not found",
        });
      }

      res.json({
        success: true,
        message: "Teacher retrieved successfully",
        data: teacher,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to fetch teacher";
      res.status(400).json({
        success: false,
        message,
      });
    }
  }
);

export default router;
