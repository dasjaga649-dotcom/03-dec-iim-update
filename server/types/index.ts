import { Request } from "express";

export type UserRole = "SUPER_ADMIN" | "COLLEGE_ADMIN" | "TEACHER" | "STUDENT";

export const UserRoleEnum = {
  SUPER_ADMIN: "SUPER_ADMIN" as UserRole,
  COLLEGE_ADMIN: "COLLEGE_ADMIN" as UserRole,
  TEACHER: "TEACHER" as UserRole,
  STUDENT: "STUDENT" as UserRole,
} as const;

export interface AuthenticatedRequest extends Request {
  user?: {
    userId: string;
    email: string;
    role: UserRole;
    tenantId?: string;
  };
  tenantId?: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  user?: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: UserRole;
    tenantId?: string;
  };
  accessToken?: string;
  refreshToken?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  tenantId?: string;
}

export interface TenantCreateRequest {
  name: string;
  email: string;
  phone?: string;
  address?: string;
}

export interface DepartmentCreateRequest {
  name: string;
  code: string;
}

export interface StudentCreateRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  rollNumber: string;
  batchId: string;
  sectionId: string;
  parentName?: string;
  parentPhone?: string;
}

export interface TeacherCreateRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  departmentId: string;
  qualifications?: string;
  experience?: number;
}

export interface CourseCreateRequest {
  name: string;
  code: string;
  description?: string;
  departmentId: string;
}

export interface SubjectCreateRequest {
  name: string;
  code: string;
  courseId: string;
  teacherId: string;
}

export interface AssignmentCreateRequest {
  title: string;
  description?: string;
  subjectId: string;
  courseId: string;
  dueDate: string;
}

export interface ExamCreateRequest {
  title: string;
  subjectId: string;
  courseId: string;
  examDate: string;
  duration: number;
  totalMarks: number;
}

export interface AnnouncementCreateRequest {
  title: string;
  content: string;
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
  search?: string;
  sort?: string;
}
