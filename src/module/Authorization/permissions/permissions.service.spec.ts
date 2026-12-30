import { jest } from '@jest/globals';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { Prisma } from '../../../lib/prisma/generated/client.js';
import { PermissionsRepository } from './permissions.repository.js';
import { PermissionsService } from './permissions.service.js';

describe('PermissionsService', () => {
  const createdAt = new Date('2026-11-28T12:00:00.000Z');

  let permissionsRepository: jest.Mocked<PermissionsRepository>;
  let service: PermissionsService;

  beforeEach(() => {
    permissionsRepository = {
      create: jest.fn(),
      findById: jest.fn(),
      findByCode: jest.fn(),
      findByIds: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      countRoleAssociations: jest.fn(),
    } as unknown as jest.Mocked<PermissionsRepository>;

    service = new PermissionsService(permissionsRepository);
  });

  describe('createPermission', () => {
    it('creates and returns mapped permission when code is unique', async () => {
      permissionsRepository.create.mockResolvedValue({
        id: 'p-1',
        name: 'Create Users',
        code: 'users:create',
        resource: 'users',
        action: 'create',
        description: 'Allows creating users',
        createdAt,
      });

      const result = await service.createPermission({
        name: 'Create Users',
        code: 'users:create',
        resource: 'users',
        action: 'create',
        description: 'Allows creating users',
      });

      expect(result.id).toBe('p-1');
      expect(result.code).toBe('users:create');
      expect(permissionsRepository.create).toHaveBeenCalledTimes(1);
    });

    it('throws ConflictException if permission code already exists', async () => {
      permissionsRepository.create.mockRejectedValue(
        new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
          code: 'P2002',
          clientVersion: '7.9.1',
        }),
      );

      await expect(
        service.createPermission({
          name: 'Create Users',
          code: 'users:create',
          resource: 'users',
          action: 'create',
        }),
      ).rejects.toThrow(ConflictException);
      expect(permissionsRepository.findByCode).not.toHaveBeenCalled();
    });
  });

  describe('getPermissionById', () => {
    it('returns permission when found', async () => {
      permissionsRepository.findById.mockResolvedValue({
        id: 'p-1',
        name: 'Read Wallets',
        code: 'wallets:read',
        resource: 'wallets',
        action: 'read',
        description: null,
        createdAt,
      });

      const result = await service.getPermissionById('p-1');
      expect(result.id).toBe('p-1');
      expect(result.resource).toBe('wallets');
    });

    it('throws NotFoundException when permission does not exist', async () => {
      permissionsRepository.findById.mockResolvedValue(null);

      await expect(service.getPermissionById('p-none')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('deletePermission', () => {
    it('throws ConflictException if permission is attached to roles', async () => {
      permissionsRepository.findById.mockResolvedValue({
        id: 'p-1',
        name: 'Read',
        code: 'read',
        resource: 'test',
        action: 'read',
        description: null,
        createdAt,
      });
      permissionsRepository.countRoleAssociations.mockResolvedValue(2);

      await expect(service.deletePermission('p-1')).rejects.toThrow(
        ConflictException,
      );
    });

    it('deletes permission if not attached to roles', async () => {
      permissionsRepository.findById.mockResolvedValue({
        id: 'p-1',
        name: 'Read',
        code: 'read',
        resource: 'test',
        action: 'read',
        description: null,
        createdAt,
      });
      permissionsRepository.countRoleAssociations.mockResolvedValue(0);
      permissionsRepository.delete.mockResolvedValue({} as never);

      const result = await service.deletePermission('p-1');
      expect(result.deleted).toBe(true);
      expect(permissionsRepository.delete).toHaveBeenCalledWith('p-1');
    });
  });
});
