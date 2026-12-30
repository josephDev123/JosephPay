import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../../../lib/prisma/generated/client.js';
import { PrismaService } from '../../../lib/prisma/prisma.service.js';
import { errorResponse } from '../../../shared/http/api-response.js';
import { PermissionsRepository } from '../permissions/permissions.repository.js';
import type {
  AssignUserRoleDto,
  RevokeUserRoleDto,
} from './dto/assign-user-role.dto.js';
import type { CreateRoleDto } from './dto/create-role.dto.js';
import type { QueryRoleDto } from './dto/query-role.dto.js';
import type { UpdateRoleDto } from './dto/update-role.dto.js';
import { mapRole, mapRoles, mapUserRole } from './mappers/role.mapper.js';
import { RolesRepository, type DatabaseClient } from './roles.repository.js';
import type {
  PaginatedRoles,
  RoleView,
  UserRoleView,
} from './types/role.types.js';

const ALLOWED_REGISTRATION_ROLES = ['CUSTOMER', 'MERCHANT'] as const;

@Injectable()
export class RolesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly rolesRepository: RolesRepository,
    private readonly permissionsRepository: PermissionsRepository,
  ) {}

  private async validatePermissionIds(
    permissionIds: string[],
    database: DatabaseClient = this.prisma,
  ): Promise<string[]> {
    const uniquePermissionIds = [...new Set(permissionIds)];
    if (uniquePermissionIds.length === 0) {
      return [];
    }

    const permissions = await this.permissionsRepository.findByIds(
      uniquePermissionIds,
      database,
    );
    if (permissions.length !== uniquePermissionIds.length) {
      throw new BadRequestException(
        errorResponse(
          'One or more permission IDs are invalid',
          'INVALID_PERMISSIONS',
          ['Ensure all specified permission IDs exist in the database'],
        ),
      );
    }

    return uniquePermissionIds;
  }

  async createRole(dto: CreateRoleDto): Promise<RoleView> {
    try {
      const created = await this.prisma.$transaction(async (tx) => {
        const role = await this.rolesRepository.create(
          {
            name: dto.name,
            code: dto.code,
            description: dto.description,
            isSystem: dto.isSystem,
            isActive: dto.isActive,
          },
          tx,
        );

        const uniquePermissionIds = dto.permissionIds?.length
          ? await this.validatePermissionIds(dto.permissionIds, tx)
          : [];

        if (uniquePermissionIds.length > 0) {
          await this.rolesRepository.addPermissions(
            role.id,
            uniquePermissionIds,
            tx,
          );
        }

        return this.rolesRepository.findById(role.id, tx);
      });

      return mapRole(created!);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          errorResponse(
            'Role with this code already exists',
            'ROLE_CODE_EXISTS',
            [`Role code "${dto.code}" is already taken`],
          ),
        );
      }

      throw error;
    }
  }

  async getRoles(query: QueryRoleDto): Promise<PaginatedRoles> {
    const { items, total } = await this.rolesRepository.findMany(query);
    const limit = query.limit ?? 20;
    const page = query.page ?? 1;

    return {
      items: mapRoles(items),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  async getRoleById(id: string): Promise<RoleView> {
    const role = await this.rolesRepository.findById(id);
    if (!role) {
      throw new NotFoundException(
        errorResponse('Role not found', 'ROLE_NOT_FOUND', [
          `No role found with id: ${id}`,
        ]),
      );
    }
    return mapRole(role);
  }

  async updateRole(id: string, dto: UpdateRoleDto): Promise<RoleView> {
    const role = await this.rolesRepository.findById(id);
    if (!role) {
      throw new NotFoundException(
        errorResponse('Role not found', 'ROLE_NOT_FOUND', [
          `No role found with id: ${id}`,
        ]),
      );
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const uniquePermissionIds =
        dto.permissionIds !== undefined
          ? await this.validatePermissionIds(dto.permissionIds, tx)
          : undefined;

      await this.rolesRepository.update(
        id,
        {
          name: dto.name,
          description: dto.description,
          isActive: dto.isActive,
        },
        tx,
      );

      if (uniquePermissionIds !== undefined) {
        await this.rolesRepository.syncPermissions(
          id,
          uniquePermissionIds,
          tx,
        );
      }

      return this.rolesRepository.findById(id, tx);
    });

    return mapRole(updated!);
  }

  async deleteRole(id: string): Promise<{ deleted: boolean }> {
    const role = await this.rolesRepository.findById(id);
    if (!role) {
      throw new NotFoundException(
        errorResponse('Role not found', 'ROLE_NOT_FOUND', [
          `No role found with id: ${id}`,
        ]),
      );
    }

    if (role.isSystem) {
      throw new ForbiddenException(
        errorResponse(
          'System roles cannot be deleted',
          'SYSTEM_ROLE_PROTECTED',
          [
            `Role "${role.name}" (${role.code}) is a core system role and cannot be deleted`,
          ],
        ),
      );
    }

    const assignedCount = await this.rolesRepository.countAssignedUsers(id);
    if (assignedCount > 0) {
      throw new ConflictException(
        errorResponse(
          'Cannot delete role assigned to users',
          'ROLE_ASSIGNED_TO_USERS',
          [
            `This role is currently assigned to ${assignedCount} user(s). Revoke all user assignments before deleting.`,
          ],
        ),
      );
    }

    await this.rolesRepository.delete(id);
    return { deleted: true };
  }

  async attachPermissions(
    roleId: string,
    permissionIds: string[],
  ): Promise<RoleView> {
    const updated = await this.prisma.$transaction(async (tx) => {
      const role = await this.rolesRepository.findById(roleId, tx);
      if (!role) {
        throw new NotFoundException(
          errorResponse('Role not found', 'ROLE_NOT_FOUND', [
            `No role found with id: ${roleId}`,
          ]),
        );
      }

      const uniquePermissionIds = await this.validatePermissionIds(
        permissionIds,
        tx,
      );
      await this.rolesRepository.addPermissions(
        roleId,
        uniquePermissionIds,
        tx,
      );

      return this.rolesRepository.findById(roleId, tx);
    });

    return mapRole(updated!);
  }

  async detachPermissions(
    roleId: string,
    permissionIds: string[],
  ): Promise<RoleView> {
    const updated = await this.prisma.$transaction(async (tx) => {
      const role = await this.rolesRepository.findById(roleId, tx);
      if (!role) {
        throw new NotFoundException(
          errorResponse('Role not found', 'ROLE_NOT_FOUND', [
            `No role found with id: ${roleId}`,
          ]),
        );
      }

      const uniquePermissionIds = [...new Set(permissionIds)];
      await this.rolesRepository.removePermissions(
        roleId,
        uniquePermissionIds,
        tx,
      );

      return this.rolesRepository.findById(roleId, tx);
    });

    return mapRole(updated!);
  }

  async assignRoleToUser(
    dto: AssignUserRoleDto,
    assignedBy?: string,
    database: DatabaseClient = this.prisma,
  ): Promise<UserRoleView> {
    const [user, role] = await Promise.all([
      database.user.findUnique({ where: { id: dto.userId } }),
      this.rolesRepository.findById(dto.roleId, database),
    ]);

    if (!user) {
      throw new NotFoundException(
        errorResponse('User not found', 'USER_NOT_FOUND', [
          `No user found with id: ${dto.userId}`,
        ]),
      );
    }

    if (!role) {
      throw new NotFoundException(
        errorResponse('Role not found', 'ROLE_NOT_FOUND', [
          `No role found with id: ${dto.roleId}`,
        ]),
      );
    }

    if (!role.isActive) {
      throw new BadRequestException(
        errorResponse('Role is inactive', 'ROLE_INACTIVE', [
          `Cannot assign deactivated role "${role.name}" to users`,
        ]),
      );
    }

    const expiresAt = dto.expiresAt ? new Date(dto.expiresAt) : null;
    const userRole = await this.rolesRepository.assignRoleToUser(
      {
        userId: dto.userId,
        roleId: dto.roleId,
        assignedBy: assignedBy ?? null,
        expiresAt,
      },
      database,
    );

    return mapUserRole(userRole);
  }

  async assignRoleOnRegistration(
    params: {
      userId: string;
      roleCode?: string;
      assignedBy?: string;
    },
    database: DatabaseClient = this.prisma,
  ): Promise<UserRoleView> {
    const roleCode = (params.roleCode || 'CUSTOMER').toUpperCase();

    if (
      !ALLOWED_REGISTRATION_ROLES.includes(
        roleCode as (typeof ALLOWED_REGISTRATION_ROLES)[number],
      )
    ) {
      throw new ForbiddenException(
        errorResponse(
          'Cannot self-assign privileged role during registration',
          'PRIVILEGED_ROLE_FORBIDDEN',
          [
            `Role "${roleCode}" is not allowed for public self-registration. Allowed roles: ${ALLOWED_REGISTRATION_ROLES.join(
              ', ',
            )}`,
          ],
        ),
      );
    }

    let role = await this.rolesRepository.findByCode(roleCode, database);
    if (!role && roleCode === 'CUSTOMER') {
      role = await this.rolesRepository.create(
        {
          name: 'Customer',
          code: 'CUSTOMER',
          description: 'Standard customer account',
          isSystem: true,
          isActive: true,
        },
        database,
      );
    }

    if (!role) {
      throw new NotFoundException(
        errorResponse('Role not found', 'ROLE_NOT_FOUND', [
          `No role found with code: ${roleCode}`,
        ]),
      );
    }

    if (!role.isActive) {
      throw new BadRequestException(
        errorResponse('Role is inactive', 'ROLE_INACTIVE', [
          `Cannot assign deactivated role "${role.name}" to users`,
        ]),
      );
    }

    const user = await database.user.findUnique({
      where: { id: params.userId },
    });
    if (!user) {
      throw new NotFoundException(
        errorResponse('User not found', 'USER_NOT_FOUND', [
          `No user found with id: ${params.userId}`,
        ]),
      );
    }

    const userRole = await this.rolesRepository.assignRoleToUser(
      {
        userId: params.userId,
        roleId: role.id,
        assignedBy: params.assignedBy ?? 'SYSTEM_REGISTRATION',
      },
      database,
    );

    return mapUserRole(userRole);
  }

  async revokeRoleFromUser(
    dto: RevokeUserRoleDto,
  ): Promise<{ revoked: boolean }> {
    await this.rolesRepository.removeRoleFromUser(dto.userId, dto.roleId);
    return { revoked: true };
  }

  async getUserRoles(userId: string): Promise<UserRoleView[]> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException(
        errorResponse('User not found', 'USER_NOT_FOUND', [
          `No user found with id: ${userId}`,
        ]),
      );
    }

    const userRoles = await this.rolesRepository.findUserRoles(userId);
    return userRoles.map(mapUserRole);
  }
}
