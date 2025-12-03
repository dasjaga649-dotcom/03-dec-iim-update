import { Router } from "express";
import { authMiddleware, requireRole } from "../middleware/auth";
import { academicService } from "../services/academicService";
import { AuthenticatedRequest } from "../types";

const router = Router();

// ============= DEPARTMENT ROUTES =============
router.post(
  "/departments",
  authMiddleware,
  requireRole("COLLEGE_ADMIN", "SUPER_ADMIN"),
  async (req: AuthenticatedRequest, res) => {
    try {
      const { name, code } = req.body;

      if (!req.tenantId) {
        return res.status(403).json({
          success: false,
          message: "Tenant context required",
        });
      }

      const department = await academicService.createDepartment(req.tenantId, {
        name,
        code,
      });

      res.status(201).json({
        success: true,
        message: "Department created successfully",
        data: department,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to create department";
      res.status(400).json({
        success: false,
        message,
      });
    }
  }
);

router.get(
  "/departments",
  authMiddleware,
  async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.tenantId) {
        return res.status(403).json({
          success: false,
          message: "Tenant context required",
        });
      }

      const departments = await academicService.getDepartments(req.tenantId);

      res.json({
        success: true,
        message: "Departments retrieved successfully",
        data: departments,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to fetch departments";
      res.status(400).json({
        success: false,
        message,
      });
    }
  }
);

router.get(
  "/departments/:departmentId",
  authMiddleware,
  async (req: AuthenticatedRequest, res) => {
    try {
      const { departmentId } = req.params;

      if (!req.tenantId) {
        return res.status(403).json({
          success: false,
          message: "Tenant context required",
        });
      }

      const department = await academicService.getDepartment(
        req.tenantId,
        departmentId
      );

      if (!department) {
        return res.status(404).json({
          success: false,
          message: "Department not found",
        });
      }

      res.json({
        success: true,
        message: "Department retrieved successfully",
        data: department,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to fetch department";
      res.status(400).json({
        success: false,
        message,
      });
    }
  }
);

// ============= COURSE ROUTES =============
router.post(
  "/courses",
  authMiddleware,
  requireRole("COLLEGE_ADMIN", "SUPER_ADMIN"),
  async (req: AuthenticatedRequest, res) => {
    try {
      const { name, code, description, departmentId } = req.body;

      if (!req.tenantId) {
        return res.status(403).json({
          success: false,
          message: "Tenant context required",
        });
      }

      const course = await academicService.createCourse(req.tenantId, {
        name,
        code,
        description,
        departmentId,
      });

      res.status(201).json({
        success: true,
        message: "Course created successfully",
        data: course,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to create course";
      res.status(400).json({
        success: false,
        message,
      });
    }
  }
);

router.get(
  "/courses",
  authMiddleware,
  async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.tenantId) {
        return res.status(403).json({
          success: false,
          message: "Tenant context required",
        });
      }

      const courses = await academicService.getCourses(req.tenantId);

      res.json({
        success: true,
        message: "Courses retrieved successfully",
        data: courses,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to fetch courses";
      res.status(400).json({
        success: false,
        message,
      });
    }
  }
);

// ============= SUBJECT ROUTES =============
router.post(
  "/subjects",
  authMiddleware,
  requireRole("COLLEGE_ADMIN", "SUPER_ADMIN"),
  async (req: AuthenticatedRequest, res) => {
    try {
      const { name, code, courseId, teacherId } = req.body;

      if (!req.tenantId) {
        return res.status(403).json({
          success: false,
          message: "Tenant context required",
        });
      }

      const subject = await academicService.createSubject(req.tenantId, {
        name,
        code,
        courseId,
        teacherId,
      });

      res.status(201).json({
        success: true,
        message: "Subject created successfully",
        data: subject,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to create subject";
      res.status(400).json({
        success: false,
        message,
      });
    }
  }
);

router.get(
  "/subjects",
  authMiddleware,
  async (req: AuthenticatedRequest, res) => {
    try {
      const { courseId } = req.query;

      if (!req.tenantId) {
        return res.status(403).json({
          success: false,
          message: "Tenant context required",
        });
      }

      const subjects = await academicService.getSubjects(
        req.tenantId,
        courseId as string | undefined
      );

      res.json({
        success: true,
        message: "Subjects retrieved successfully",
        data: subjects,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to fetch subjects";
      res.status(400).json({
        success: false,
        message,
      });
    }
  }
);

// ============= BATCH & SECTION ROUTES =============
router.post(
  "/academic-years",
  authMiddleware,
  requireRole("COLLEGE_ADMIN", "SUPER_ADMIN"),
  async (req: AuthenticatedRequest, res) => {
    try {
      const { year, startDate, endDate } = req.body;

      if (!req.tenantId) {
        return res.status(403).json({
          success: false,
          message: "Tenant context required",
        });
      }

      const academicYear = await academicService.createAcademicYear(
        req.tenantId,
        year,
        new Date(startDate),
        new Date(endDate)
      );

      res.status(201).json({
        success: true,
        message: "Academic year created successfully",
        data: academicYear,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to create academic year";
      res.status(400).json({
        success: false,
        message,
      });
    }
  }
);

router.get(
  "/academic-years",
  authMiddleware,
  async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.tenantId) {
        return res.status(403).json({
          success: false,
          message: "Tenant context required",
        });
      }

      const academicYears = await academicService.getAcademicYears(req.tenantId);

      res.json({
        success: true,
        message: "Academic years retrieved successfully",
        data: academicYears,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to fetch academic years";
      res.status(400).json({
        success: false,
        message,
      });
    }
  }
);

router.post(
  "/batches",
  authMiddleware,
  requireRole("COLLEGE_ADMIN", "SUPER_ADMIN"),
  async (req: AuthenticatedRequest, res) => {
    try {
      const { academicYearId, name } = req.body;

      if (!req.tenantId) {
        return res.status(403).json({
          success: false,
          message: "Tenant context required",
        });
      }

      const batch = await academicService.createBatch(
        req.tenantId,
        academicYearId,
        name
      );

      res.status(201).json({
        success: true,
        message: "Batch created successfully",
        data: batch,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to create batch";
      res.status(400).json({
        success: false,
        message,
      });
    }
  }
);

router.get(
  "/batches",
  authMiddleware,
  async (req: AuthenticatedRequest, res) => {
    try {
      const { academicYearId } = req.query;

      if (!req.tenantId) {
        return res.status(403).json({
          success: false,
          message: "Tenant context required",
        });
      }

      const batches = await academicService.getBatches(
        req.tenantId,
        academicYearId as string | undefined
      );

      res.json({
        success: true,
        message: "Batches retrieved successfully",
        data: batches,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to fetch batches";
      res.status(400).json({
        success: false,
        message,
      });
    }
  }
);

router.post(
  "/sections",
  authMiddleware,
  requireRole("COLLEGE_ADMIN", "SUPER_ADMIN"),
  async (req: AuthenticatedRequest, res) => {
    try {
      const { batchId, name } = req.body;

      if (!req.tenantId) {
        return res.status(403).json({
          success: false,
          message: "Tenant context required",
        });
      }

      const section = await academicService.createSection(req.tenantId, batchId, name);

      res.status(201).json({
        success: true,
        message: "Section created successfully",
        data: section,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to create section";
      res.status(400).json({
        success: false,
        message,
      });
    }
  }
);

router.get(
  "/sections",
  authMiddleware,
  async (req: AuthenticatedRequest, res) => {
    try {
      const { batchId } = req.query;

      if (!req.tenantId) {
        return res.status(403).json({
          success: false,
          message: "Tenant context required",
        });
      }

      const sections = await academicService.getSections(
        req.tenantId,
        batchId as string | undefined
      );

      res.json({
        success: true,
        message: "Sections retrieved successfully",
        data: sections,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to fetch sections";
      res.status(400).json({
        success: false,
        message,
      });
    }
  }
);

export default router;
