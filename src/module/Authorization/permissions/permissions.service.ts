import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../../../lib/prisma/generated/client.js';
import { errorResponse } from '../../../shared/http/api-response.js';
import type { CreatePermissionDto } from './dto/create-permission.dto.js';
import type { QueryPermissionDto } from './dto/query-permission.dto.js';
import type { UpdatePermissionDto } from './dto/update-permission.dto.js';
import {
  mapPermission,
  mapPermissions,
} from './mappers/permission.mapper.js';
import { PermissionsRepository } from './permissions.repository.js';
import type {
  PaginatedPermissions,
  PermissionView,
} from './types/permission.types.js';

@Injectable()
export class PermissionsService {
  constructor(private readonly permissionsRepository: PermissionsRepository) {}

  async createPermission(dto: CreatePermissionDto): Promise<PermissionView> {
    try {
      const permission = await this.permissionsRepository.create(dto);
      return mapPermission(permission);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          errorResponse(
            'Permission with this code already exists',
            'PERMISSION_CODE_EXISTS',
            [`Permission code "${dto.code}" is already in use`],
          ),
        );
      }

      throw error;
    }
  }

  async getPermissions(
    query: QueryPermissionDto,
  ): Promise<PaginatedPermissions> {
    const { items, total } = await this.permissionsRepository.findMany(query);
    const limit = query.limit ?? 20;
    const page = query.page ?? 1;

    return {
      items: mapPermissions(items),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  async getPermissionById(id: string): Promise<PermissionView> {
    const permission = await this.permissionsRepository.findById(id);
    if (!permission) {
      throw new NotFoundException(
        errorResponse('Permission not found', 'PERMISSION_NOT_FOUND', [
          `No permission found with id: ${id}`,
        ]),
      );
    }
    return mapPermission(permission);
  }

  async updatePermission(
    id: string,
    dto: UpdatePermissionDto,
  ): Promise<PermissionView> {
    await this.getPermissionById(id);

    try {
      const updated = await this.permissionsRepository.update(id, dto);
      return mapPermission(updated);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          errorResponse(
            'Permission code already in use',
            'PERMISSION_CODE_EXISTS',
            [`Permission code "${dto.code}" is already in use`],
          ),
        );
      }

      throw error;
    }
  }

  async deletePermission(id: string): Promise<{ deleted: boolean }> {
    await this.getPermissionById(id);

    const activeRolesCount =
      await this.permissionsRepository.countRoleAssociations(id);
    if (activeRolesCount > 0) {
      throw new ConflictException(
        errorResponse(
          'Cannot delete permission attached to active roles',
          'PERMISSION_ATTACHED_TO_ROLES',
          [
            `This permission is currently attached to ${activeRolesCount} role(s). Detach it first before deleting.`,
          ],
        ),
      );
    }

    await this.permissionsRepository.delete(id);
    return { deleted: true };
  }
}
