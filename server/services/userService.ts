import { UserRole } from "../types";
import { hashPassword } from "../utils/password";
import { StudentCreateRequest, TeacherCreateRequest } from "../types";
import prisma from "../utils/prisma";

export class UserService {
  // Student Operations
  async createStudent(tenantId: string, data: StudentCreateRequest) {
    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new Error("User with this email already exists");
    }

    // Hash password
    const hashedPassword = await hashPassword(data.password);

    // Create user and student record
    const user = await prisma.user.create({
      data: {
        email: data.email,
        password: hashedPassword,
        firstName: data.firstName,
        lastName: data.lastName,
        role: "STUDENT",
        tenantId,
      },
    });

    const student = await prisma.student.create({
      data: {
        userId: user.id,
        rollNumber: data.rollNumber,
        batchId: data.batchId,
        sectionId: data.sectionId,
        tenantId,
        parentName: data.parentName,
        parentPhone: data.parentPhone,
      },
    });

    return { user, student };
  }

  async getStudents(tenantId: string) {
    return await prisma.student.findMany({
      where: { tenantId },
      include: {
        user: true,
        batch: { include: { academicYear: true } },
        section: true,
      },
    });
  }

  async getStudent(tenantId: string, studentId: string) {
    return await prisma.student.findFirst({
      where: { id: studentId, tenantId },
      include: {
        user: true,
        batch: { include: { academicYear: true } },
        section: true,
        attendance: { include: { subject: true } },
        submissions: { include: { assignment: true } },
        fees: true,
        examResults: { include: { exam: true } },
      },
    });
  }

  // Teacher Operations
  async createTeacher(tenantId: string, data: TeacherCreateRequest) {
    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new Error("User with this email already exists");
    }

    // Hash password
    const hashedPassword = await hashPassword(data.password);

    // Create user and teacher record
    const user = await prisma.user.create({
      data: {
        email: data.email,
        password: hashedPassword,
        firstName: data.firstName,
        lastName: data.lastName,
        role: "TEACHER",
        tenantId,
      },
    });

    const teacher = await prisma.teacher.create({
      data: {
        userId: user.id,
        departmentId: data.departmentId,
        tenantId,
        qualifications: data.qualifications,
        experience: data.experience,
      },
    });

    return { user, teacher };
  }

  async getTeachers(tenantId: string) {
    return await prisma.teacher.findMany({
      where: { tenantId },
      include: {
        user: true,
        department: true,
        subjects: { include: { course: true } },
      },
    });
  }

  async getTeacher(tenantId: string, teacherId: string) {
    return await prisma.teacher.findFirst({
      where: { id: teacherId, tenantId },
      include: {
        user: true,
        department: true,
        subjects: { include: { course: true } },
        courses: true,
        assignments: { include: { submissions: true } },
        exams: { include: { results: true } },
      },
    });
  }

  // College Admin Operations
  async createCollegeAdmin(tenantId: string, userId: string) {
    return await prisma.collegeAdmin.create({
      data: {
        userId,
        tenantId,
      },
    });
  }

  async getCollegeAdmins(tenantId: string) {
    return await prisma.collegeAdmin.findMany({
      where: { tenantId },
      include: {
        user: true,
      },
    });
  }

  async getUsers(tenantId: string, role?: UserRole) {
    return await prisma.user.findMany({
      where: {
        tenantId,
        ...(role && { role }),
      },
    });
  }

  async deactivateUser(tenantId: string, userId: string) {
    return await prisma.user.update({
      where: { id: userId },
      data: { isActive: false },
    });
  }

  async activateUser(tenantId: string, userId: string) {
    return await prisma.user.update({
      where: { id: userId },
      data: { isActive: true },
    });
  }
}

export const userService = new UserService();
