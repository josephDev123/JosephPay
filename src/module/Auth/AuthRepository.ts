import { Injectable } from '@nestjs/common';
import {
  Prisma,
  PrismaClient,
  type Kyc,
  type LedgerAccount,
  type Permission,
  type Role,
  type RolePermission,
  type UserRole,
  type Wallet,
  type WalletBalance,
} from '../../lib/prisma/generated/client.js';
import { PrismaService } from '../../lib/prisma/prisma.service.js';
import type { ProfileRecord } from '../Profile/mappers/profile.mapper.js';
import type { UserRecord } from '../User/mappers/user.mapper.js';

type DatabaseClient = PrismaService | PrismaClient | Prisma.TransactionClient;

@Injectable()
export class AuthRepository {
  constructor(private readonly prisma: PrismaService) {}

  findByEmail(email: string, database: DatabaseClient = this.prisma) {
    return database.user.findUnique({
      where: {
        email,
      },
      include: {
        wallet: { include: { balances: { include: { ledgerAccount: true } } } },
        kyc: true,
        profile: true,
        userRole: {
          include: {
            role: {
              include: {
                permissions: {
                  include: { permission: true },
                },
              },
            },
          },
        },
      } as never,
    }) as unknown as Promise<
      | (UserRecord & {
          passwordHash: string | null;
          wallet:
            | (Wallet & {
                balances: (WalletBalance & { ledgerAccount: LedgerAccount })[];
              })
            | null;
          kyc: Kyc | null;
          profile: ProfileRecord | null;
          userRole: (UserRole & {
            role:
              | (Role & {
                  permissions: (RolePermission & { permission: Permission })[];
                })
              | null;
          })[];
        })
      | null
    >;
  }
}
