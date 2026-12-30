import { jest } from '@jest/globals';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../../../lib/prisma/generated/client.js';
import { PrismaService } from '../../../lib/prisma/prisma.service.js';
import { PermissionsRepository } from '../permissions/permissions.repository.js';
import { RolesRepository } from './roles.repository.js';
import { RolesService } from './roles.service.js';
import type { RoleWithPermissions } from './types/role.types.js';

describe('RolesService', () => {
  const createdAt = new Date('2026-11-28T12:00:00.000Z');

  let prisma: PrismaService;
  let rolesRepository: jest.Mocked<RolesRepository>;
  let permissionsRepository: jest.Mocked<PermissionsRepository>;
  let service: RolesService;

  beforeEach(() => {
    prisma = {
      $transaction: jest.fn((callback: (tx: unknown) => unknown) =>
        callback(prisma),
      ),
      user: {
        findUnique: jest.fn(),
      },
    } as unknown as PrismaService;

    rolesRepository = {
      create: jest.fn(),
      findById: jest.fn(),
      findByCode: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      addPermissions: jest.fn(),
      removePermissions: jest.fn(),
      syncPermissions: jest.fn(),
      assignRoleToUser: jest.fn(),
      removeRoleFromUser: jest.fn(),
      findUserRoles: jest.fn(),
      countAssignedUsers: jest.fn(),
    } as unknown as jest.Mocked<RolesRepository>;

    permissionsRepository = {
      findByIds: jest.fn(),
    } as unknown as jest.Mocked<PermissionsRepository>;

    service = new RolesService(prisma, rolesRepository, permissionsRepository);
  });

  describe('createRole', () => {
    it('creates a new role with permissions', async () => {
      permissionsRepository.findByIds.mockResolvedValue([
        {
          id: 'perm-1',
          name: 'Read',
          code: 'users:read',
          resource: 'users',
          action: 'read',
          description: null,
          createdAt,
        },
      ]);

      const mockRoleWithPerms: RoleWithPermissions = {
        id: 'role-1',
        name: 'Support Agent',
        code: 'SUPPORT',
        description: 'Customer support',
        isSystem: false,
        isActive: true,
        createdAt,
        updatedAt: createdAt,
        permissions: [
          {
            id: 'rp-1',
            roleId: 'role-1',
            permissionId: 'perm-1',
            createdAt,
            updatedAt: createdAt,
            permission: {
              id: 'perm-1',
              name: 'Read',
              code: 'users:read',
              resource: 'users',
              action: 'read',
              description: null,
              createdAt,
            },
          },
        ],
      };

      rolesRepository.create.mockResolvedValue(mockRoleWithPerms);
      rolesRepository.findById.mockResolvedValue(mockRoleWithPerms);

      const result = await service.createRole({
        name: 'Support Agent',
        code: 'SUPPORT',
        permissionIds: ['perm-1'],
      });

      expect(result.id).toBe('role-1');
      expect(result.code).toBe('SUPPORT');
      expect(result.permissions).toHaveLength(1);
    });

    it('throws ConflictException if role code already exists', async () => {
      rolesRepository.create.mockRejectedValue(
        new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
          code: 'P2002',
          clientVersion: '7.9.1',
        }),
      );

      await expect(
        service.createRole({
          name: 'Admin',
          code: 'ADMIN',
        }),
      ).rejects.toThrow(ConflictException);
      expect(rolesRepository.findByCode).not.toHaveBeenCalled();
    });
  });

  describe('deleteRole', () => {
    it('throws ForbiddenException if role is a system role', async () => {
      rolesRepository.findById.mockResolvedValue({
        id: 'r-sys',
        name: 'Super Admin',
        code: 'SUPER_ADMIN',
        isSystem: true,
      } as never);

      await expect(service.deleteRole('r-sys')).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('throws ConflictException if role is currently assigned to users', async () => {
      rolesRepository.findById.mockResolvedValue({
        id: 'r-custom',
        name: 'Custom Role',
        code: 'CUSTOM',
        isSystem: false,
      } as never);
      rolesRepository.countAssignedUsers.mockResolvedValue(3);

      await expect(service.deleteRole('r-custom')).rejects.toThrow(
        ConflictException,
      );
    });

    it('deletes role when it is non-system and has no assigned users', async () => {
      rolesRepository.findById.mockResolvedValue({
        id: 'r-custom',
        name: 'Custom Role',
        code: 'CUSTOM',
        isSystem: false,
      } as never);
      rolesRepository.countAssignedUsers.mockResolvedValue(0);
      rolesRepository.delete.mockResolvedValue({} as never);

      const result = await service.deleteRole('r-custom');
      expect(result.deleted).toBe(true);
      expect(rolesRepository.delete).toHaveBeenCalledWith('r-custom');
    });
  });

  describe('assignRoleToUser', () => {
    it('assigns role to user successfully', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 'u-1',
        email: 'test@example.com',
      } as never);
      rolesRepository.findById.mockResolvedValue({
        id: 'r-1',
        name: 'Customer',
        code: 'CUSTOMER',
        isActive: true,
      } as never);

      rolesRepository.assignRoleToUser.mockResolvedValue({
        id: 'ur-1',
        userId: 'u-1',
        roleId: 'r-1',
        assignedBy: 'admin-1',
        assignedAt: createdAt,
        expiresAt: null,
        role: {
          id: 'r-1',
          name: 'Customer',
          code: 'CUSTOMER',
        },
      } as never);

      const result = await service.assignRoleToUser(
        { userId: 'u-1', roleId: 'r-1' },
        'admin-1',
      );

      expect(result.userId).toBe('u-1');
      expect(result.roleId).toBe('r-1');
      expect(result.assignedBy).toBe('admin-1');
    });

    it('throws NotFoundException if user not found', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        service.assignRoleToUser({ userId: 'u-none', roleId: 'r-1' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('throws BadRequestException if role is deactivated', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 'u-1',
      } as never);
      rolesRepository.findById.mockResolvedValue({
        id: 'r-1',
        isActive: false,
      } as never);

      await expect(
        service.assignRoleToUser({ userId: 'u-1', roleId: 'r-1' }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('assignRoleOnRegistration', () => {
    it('assigns default CUSTOMER role during registration', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 'u-1',
        email: 'customer@example.com',
      } as never);
      rolesRepository.findByCode.mockResolvedValue({
        id: 'r-cust',
        name: 'Customer',
        code: 'CUSTOMER',
        isActive: true,
      } as never);

      rolesRepository.assignRoleToUser.mockResolvedValue({
        id: 'ur-1',
        userId: 'u-1',
        roleId: 'r-cust',
        assignedBy: 'SYSTEM_REGISTRATION',
        assignedAt: createdAt,
        expiresAt: null,
        role: {
          id: 'r-cust',
          name: 'Customer',
          code: 'CUSTOMER',
        },
      } as never);

      const result = await service.assignRoleOnRegistration(
        { userId: 'u-1' },
        prisma,
      );

      expect(result.userId).toBe('u-1');
      expect(result.roleCode).toBe('CUSTOMER');
      expect(rolesRepository.assignRoleToUser).toHaveBeenCalledWith(
        {
          userId: 'u-1',
          roleId: 'r-cust',
          assignedBy: 'SYSTEM_REGISTRATION',
        },
        prisma,
      );
    });

    it('auto-creates CUSTOMER role if not existing yet', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 'u-1',
      } as never);
      rolesRepository.findByCode.mockResolvedValue(null);
      rolesRepository.create.mockResolvedValue({
        id: 'r-cust-new',
        name: 'Customer',
        code: 'CUSTOMER',
        isActive: true,
      } as never);

      rolesRepository.assignRoleToUser.mockResolvedValue({
        id: 'ur-1',
        userId: 'u-1',
        roleId: 'r-cust-new',
        assignedBy: 'SYSTEM_REGISTRATION',
        assignedAt: createdAt,
        expiresAt: null,
        role: {
          id: 'r-cust-new',
          name: 'Customer',
          code: 'CUSTOMER',
        },
      } as never);

      const result = await service.assignRoleOnRegistration(
        { userId: 'u-1' },
        prisma,
      );

      expect(rolesRepository.create).toHaveBeenCalledWith(
        {
          name: 'Customer',
          code: 'CUSTOMER',
          description: 'Standard customer account',
          isSystem: true,
          isActive: true,
        },
        prisma,
      );
      expect(result.roleId).toBe('r-cust-new');
    });

    it('throws ForbiddenException if attempting to self-assign ADMIN role', async () => {
      await expect(
        service.assignRoleOnRegistration(
          { userId: 'u-1', roleCode: 'ADMIN' },
          prisma,
        ),
      ).rejects.toThrow(ForbiddenException);
    });
  });
});
