import { Injectable } from '@nestjs/common';
import {
  Prisma,
  type Permission,
  PrismaClient,
} from '../../../lib/prisma/generated/client.js';
import { PrismaService } from '../../../lib/prisma/prisma.service.js';
import type { CreatePermissionDto } from './dto/create-permission.dto.js';
import type { UpdatePermissionDto } from './dto/update-permission.dto.js';
import type { PermissionFilterQuery } from './types/permission.types.js';

type DatabaseClient = PrismaService | PrismaClient | Prisma.TransactionClient;

@Injectable()
export class PermissionsRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: CreatePermissionDto, database: DatabaseClient = this.prisma) {
    return database.permission.create({
      data: {
        name: data.name,
        code: data.code,
        resource: data.resource,
        action: data.action,
        description: data.description,
      },
    });
  }

  findById(id: string, database: DatabaseClient = this.prisma) {
    return database.permission.findUnique({
      where: { id },
    });
  }

  findByCode(code: string, database: DatabaseClient = this.prisma) {
    return database.permission.findUnique({
      where: { code },
    });
  }

  findByIds(ids: string[], database: DatabaseClient = this.prisma) {
    return database.permission.findMany({
      where: { id: { in: ids } },
    });
  }

  async findMany(
    filter: PermissionFilterQuery,
    database: DatabaseClient = this.prisma,
  ): Promise<{ items: Permission[]; total: number }> {
    const { resource, search, page = 1, limit = 20 } = filter;
    const skip = (page - 1) * limit;

    const where: Prisma.PermissionWhereInput = {
      ...(resource ? { resource: { equals: resource, mode: 'insensitive' } } : {}),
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
      database.permission.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ resource: 'asc' }, { action: 'asc' }],
      }),
      database.permission.count({ where }),
    ]);

    return { items, total };
  }

  update(
    id: string,
    data: UpdatePermissionDto,
    database: DatabaseClient = this.prisma,
  ) {
    return database.permission.update({
      where: { id },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.code !== undefined ? { code: data.code } : {}),
        ...(data.resource !== undefined ? { resource: data.resource } : {}),
        ...(data.action !== undefined ? { action: data.action } : {}),
        ...(data.description !== undefined ? { description: data.description } : {}),
      },
    });
  }

  delete(id: string, database: DatabaseClient = this.prisma) {
    return database.permission.delete({
      where: { id },
    });
  }

  countRoleAssociations(permissionId: string, database: DatabaseClient = this.prisma) {
    return database.rolePermission.count({
      where: { permissionId },
    });
  }
}
