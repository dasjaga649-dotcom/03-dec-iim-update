import {
  DepartmentCreateRequest,
  CourseCreateRequest,
  SubjectCreateRequest,
} from "../types";
import prisma from "../utils/prisma";

export class AcademicService {
  // Department Operations
  async createDepartment(
    tenantId: string,
    data: DepartmentCreateRequest
  ) {
    return await prisma.department.create({
      data: {
        name: data.name,
        code: data.code,
        tenantId,
      },
    });
  }

  async getDepartments(tenantId: string) {
    return await prisma.department.findMany({
      where: { tenantId },
      include: {
        courses: true,
        teachers: { include: { user: true } },
      },
    });
  }

  async getDepartment(tenantId: string, departmentId: string) {
    return await prisma.department.findFirst({
      where: { id: departmentId, tenantId },
      include: {
        courses: { include: { subjects: true } },
        teachers: { include: { user: true } },
      },
    });
  }

  // Course Operations
  async createCourse(tenantId: string, data: CourseCreateRequest) {
    return await prisma.course.create({
      data: {
        name: data.name,
        code: data.code,
        description: data.description,
        departmentId: data.departmentId,
        tenantId,
      },
    });
  }

  async getCourses(tenantId: string) {
    return await prisma.course.findMany({
      where: { tenantId },
      include: {
        department: true,
        subjects: { include: { teacher: { include: { user: true } } } },
      },
    });
  }

  // Subject Operations
  async createSubject(tenantId: string, data: SubjectCreateRequest) {
    return await prisma.subject.create({
      data: {
        name: data.name,
        code: data.code,
        courseId: data.courseId,
        teacherId: data.teacherId,
        tenantId,
      },
    });
  }

  async getSubjects(tenantId: string, courseId?: string) {
    return await prisma.subject.findMany({
      where: { tenantId, ...(courseId && { courseId }) },
      include: {
        course: true,
        teacher: { include: { user: true } },
      },
    });
  }

  // Academic Year Operations
  async createAcademicYear(
    tenantId: string,
    year: string,
    startDate: Date,
    endDate: Date
  ) {
    return await prisma.academicYear.create({
      data: {
        year,
        startDate,
        endDate,
        tenantId,
      },
    });
  }

  async getAcademicYears(tenantId: string) {
    return await prisma.academicYear.findMany({
      where: { tenantId },
      include: { batches: { include: { sections: true } } },
    });
  }

  // Batch Operations
  async createBatch(tenantId: string, academicYearId: string, name: string) {
    return await prisma.batch.create({
      data: {
        name,
        academicYearId,
        tenantId,
      },
    });
  }

  async getBatches(tenantId: string, academicYearId?: string) {
    return await prisma.batch.findMany({
      where: { tenantId, ...(academicYearId && { academicYearId }) },
      include: {
        academicYear: true,
        sections: true,
        students: { include: { user: true } },
      },
    });
  }

  // Section Operations
  async createSection(tenantId: string, batchId: string, name: string) {
    return await prisma.section.create({
      data: {
        name,
        batchId,
        tenantId,
      },
    });
  }

  async getSections(tenantId: string, batchId?: string) {
    return await prisma.section.findMany({
      where: { tenantId, ...(batchId && { batchId }) },
      include: {
        batch: true,
        students: { include: { user: true } },
      },
    });
  }
}

export const academicService = new AcademicService();
