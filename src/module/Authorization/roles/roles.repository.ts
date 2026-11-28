import { Injectable } from '@nestjs/common';
import {
  Prisma,
  type Role,
  PrismaClient,
} from '../../../lib/prisma/generated/client.js';
import { PrismaService } from '../../../lib/prisma/prisma.service.js';
import type {
  RoleFilterQuery,
  RoleWithPermissions,
} from './types/role.types.js';

export type DatabaseClient =
  | PrismaService
  | PrismaClient
  | Prisma.TransactionClient;

const ROLE_INCLUDE = {
  permissions: {
    include: {
      permission: true,
    },
  },
} as const;

@Injectable()
export class RolesRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(
    data: {
      name: string;
      code: string;
      description?: string;
      isSystem?: boolean;
      isActive?: boolean;
    },
    database: DatabaseClient = this.prisma,
  ): Promise<RoleWithPermissions> {
    return database.role.create({
      data: {
        name: data.name,
        code: data.code,
        description: data.description,
        isSystem: data.isSystem ?? false,
        isActive: data.isActive ?? true,
      },
      include: ROLE_INCLUDE,
    }) as Promise<RoleWithPermissions>;
  }

  findById(
    id: string,
    database: DatabaseClient = this.prisma,
  ): Promise<RoleWithPermissions | null> {
    return database.role.findUnique({
      where: { id },
      include: ROLE_INCLUDE,
    }) as Promise<RoleWithPermissions | null>;
  }

  findByCode(
    code: string,
    database: DatabaseClient = this.prisma,
  ): Promise<RoleWithPermissions | null> {
    return database.role.findUnique({
      where: { code },
      include: ROLE_INCLUDE,
    }) as Promise<RoleWithPermissions | null>;
  }

  async findMany(
    filter: RoleFilterQuery,
    database: DatabaseClient = this.prisma,
  ): Promise<{ items: RoleWithPermissions[]; total: number }> {
    const { isActive, isSystem, search, page = 1, limit = 20 } = filter;
    const skip = (page - 1) * limit;

    const where: Prisma.RoleWhereInput = {
      ...(isActive !== undefined ? { isActive } : {}),
      ...(isSystem !== undefined ? { isSystem } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { code: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      database.role.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: ROLE_INCLUDE,
      }),
      database.role.count({ where }),
    ]);

    return { items: items as RoleWithPermissions[], total };
  }

  update(
    id: string,
    data: {
      name?: string;
      description?: string | null;
      isActive?: boolean;
    },
    database: DatabaseClient = this.prisma,
  ): Promise<RoleWithPermissions> {
    return database.role.update({
      where: { id },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.description !== undefined ? { description: data.description } : {}),
        ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
      },
      include: ROLE_INCLUDE,
    }) as Promise<RoleWithPermissions>;
  }

  delete(id: string, database: DatabaseClient = this.prisma): Promise<Role> {
    return database.role.delete({
      where: { id },
    });
  }

  async addPermissions(
    roleId: string,
    permissionIds: string[],
    database: DatabaseClient = this.prisma,
  ) {
    await database.rolePermission.createMany({
      data: permissionIds.map((permissionId) => ({
        roleId,
        permissionId,
      })),
      skipDuplicates: true,
    });
  }

  async removePermissions(
    roleId: string,
    permissionIds: string[],
    database: DatabaseClient = this.prisma,
  ) {
    await database.rolePermission.deleteMany({
      where: {
        roleId,
        permissionId: { in: permissionIds },
      },
    });
  }

  async syncPermissions(
    roleId: string,
    permissionIds: string[],
    database: DatabaseClient = this.prisma,
  ) {
    await database.rolePermission.deleteMany({
      where: {
        roleId,
        permissionId: { notIn: permissionIds },
      },
    });

    if (permissionIds.length > 0) {
      await database.rolePermission.createMany({
        data: permissionIds.map((permissionId) => ({
          roleId,
          permissionId,
        })),
        skipDuplicates: true,
      });
    }
  }

  assignRoleToUser(
    data: {
      userId: string;
      roleId: string;
      assignedBy?: string | null;
      expiresAt?: Date | null;
    },
    database: DatabaseClient = this.prisma,
  ) {
    return database.userRole.upsert({
      where: {
        userId_roleId: {
          userId: data.userId,
          roleId: data.roleId,
        },
      },
      create: {
        userId: data.userId,
        roleId: data.roleId,
        assignedBy: data.assignedBy,
        expiresAt: data.expiresAt,
      },
      update: {
        assignedBy: data.assignedBy,
        expiresAt: data.expiresAt,
      },
      include: {
        role: true,
      },
    });
  }

  removeRoleFromUser(
    userId: string,
    roleId: string,
    database: DatabaseClient = this.prisma,
  ) {
    return database.userRole.deleteMany({
      where: {
        userId,
        roleId,
      },
    });
  }

  findUserRoles(userId: string, database: DatabaseClient = this.prisma) {
    return database.userRole.findMany({
      where: { userId },
      include: { role: true },
    });
  }

  countAssignedUsers(
    roleId: string,
    database: DatabaseClient = this.prisma,
  ): Promise<number> {
    return database.userRole.count({
      where: { roleId },
    });
  }
}
