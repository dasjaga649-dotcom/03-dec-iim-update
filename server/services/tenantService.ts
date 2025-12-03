import { TenantCreateRequest } from "../types";
import prisma from "../utils/prisma";

export class TenantService {
  async createTenant(data: TenantCreateRequest) {
    return await prisma.tenant.create({
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        address: data.address,
      },
    });
  }

  async getTenants(page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    const [tenants, total] = await Promise.all([
      prisma.tenant.findMany({
        skip,
        take: limit,
        include: {
          users: { select: { id: true, email: true, role: true } },
          departments: { select: { id: true, name: true } },
          students: { select: { id: true } },
          teachers: { select: { id: true } },
        },
      }),
      prisma.tenant.count(),
    ]);

    return {
      data: tenants,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getTenant(tenantId: string) {
    return await prisma.tenant.findUnique({
      where: { id: tenantId },
      include: {
        users: true,
        departments: { include: { courses: true } },
        students: true,
        teachers: true,
        announcements: true,
      },
    });
  }

  async updateTenant(tenantId: string, data: Partial<TenantCreateRequest>) {
    return await prisma.tenant.update({
      where: { id: tenantId },
      data,
    });
  }

  async deleteTenant(tenantId: string) {
    return await prisma.tenant.delete({
      where: { id: tenantId },
    });
  }
}

export const tenantService = new TenantService();
