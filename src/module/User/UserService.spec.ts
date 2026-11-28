import { jest } from '@jest/globals';
import { ConflictException } from '@nestjs/common';
import { PrismaService } from '../../lib/prisma/prisma.service.js';
import { KycRepository } from '../Kyc/KycRepository.js';
import { ProfileRepository } from '../Profile/profile.repository.js';
import { EmailVerificationService } from '../email-verification/email-verification.service.js';
import { RolesService } from '../Authorization/roles/roles.service.js';
import { UserRepository } from './UserRepository.js';
import { UserService } from './UserService.js';

describe('UserService', () => {
  const createdAt = new Date('2026-11-28T12:00:00.000Z');

  let prisma: PrismaService;
  let userRepository: jest.Mocked<UserRepository>;
  let kycRepository: jest.Mocked<KycRepository>;
  let profileRepository: jest.Mocked<ProfileRepository>;
  let emailVerificationService: jest.Mocked<EmailVerificationService>;
  let rolesService: jest.Mocked<RolesService>;
  let service: UserService;

  beforeEach(() => {
    prisma = {
      $transaction: jest.fn((callback: (tx: unknown) => unknown) =>
        callback(prisma),
      ),
    } as unknown as PrismaService;

    userRepository = {
      findByEmail: jest.fn(),
      findById: jest.fn(),
      createUser: jest.fn(),
      createWallets: jest.fn(),
      findWalletsByUserId: jest.fn(),
    } as unknown as jest.Mocked<UserRepository>;

    kycRepository = {
      createPending: jest.fn(),
    } as unknown as jest.Mocked<KycRepository>;

    profileRepository = {
      createEmpty: jest.fn(),
    } as unknown as jest.Mocked<ProfileRepository>;

    emailVerificationService = {
      createVerification: jest.fn(),
      sendVerificationEmail: jest.fn(),
      verifyEmail: jest.fn(),
      resendVerification: jest.fn(),
    } as unknown as jest.Mocked<EmailVerificationService>;

    rolesService = {
      assignRoleOnRegistration: jest.fn(),
    } as unknown as jest.Mocked<RolesService>;

    service = new UserService(
      prisma,
      userRepository,
      kycRepository,
      profileRepository,
      emailVerificationService,
      rolesService,
    );
  });

  describe('register', () => {
    it('creates user, profile, kyc, wallets, verification, and assigns role in transaction', async () => {
      userRepository.findByEmail.mockResolvedValue(null);
      userRepository.createUser.mockResolvedValue({
        id: 'u-1',
        email: 'john@example.com',
        firstName: 'John',
        lastName: 'Doe',
        middleName: 'M',
        emailVerifiedAt: null,
        createdAt,
        updatedAt: createdAt,
      });

      profileRepository.createEmpty.mockResolvedValue({
        id: 'prof-1',
        userId: 'u-1',
        createdAt,
        updatedAt: createdAt,
      } as never);

      kycRepository.createPending.mockResolvedValue({
        id: 'kyc-1',
        userId: 'u-1',
        status: 'PENDING',
        documentType: 'BVN',
        createdAt,
        updatedAt: createdAt,
      } as never);

      userRepository.createWallets.mockResolvedValue({
        id: 'w-1',
        userId: 'u-1',
        status: 'ACTIVE',
        createdAt,
        updatedAt: createdAt,
        balances: [],
      } as never);

      emailVerificationService.createVerification.mockResolvedValue('123456');
      emailVerificationService.sendVerificationEmail.mockResolvedValue(
        undefined as never,
      );

      rolesService.assignRoleOnRegistration.mockResolvedValue({
        id: 'ur-1',
        userId: 'u-1',
        roleId: 'r-customer',
        roleName: 'Customer',
        roleCode: 'CUSTOMER',
        assignedBy: 'SYSTEM_REGISTRATION',
        assignedAt: createdAt,
        expiresAt: null,
      });

      const result = await service.register({
        email: 'john@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
        middleName: 'M',
      });

      expect(result.id).toBe('u-1');
      expect(result.roles).toHaveLength(1);
      expect(result.roles[0].roleCode).toBe('CUSTOMER');
      expect(rolesService.assignRoleOnRegistration).toHaveBeenCalledWith(
        {
          userId: 'u-1',
          roleCode: 'CUSTOMER',
          assignedBy: 'SYSTEM_REGISTRATION',
        },
        prisma,
      );
    });

    it('throws ConflictException if email is already taken', async () => {
      userRepository.findByEmail.mockResolvedValue({
        id: 'u-existing',
      } as never);

      await expect(
        service.register({
          email: 'john@example.com',
          password: 'password123',
          firstName: 'John',
          lastName: 'Doe',
          middleName: 'M',
        }),
      ).rejects.toThrow(ConflictException);

      expect(rolesService.assignRoleOnRegistration).not.toHaveBeenCalled();
    });
  });
});
