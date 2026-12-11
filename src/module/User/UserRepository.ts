import { Injectable } from '@nestjs/common';
import {
  Prisma,
  type Kyc,
  PrismaClient,
  type Role,
  type UserRole,
  Wallet,
  WalletBalance,
} from '../../lib/prisma/generated/client.js';
import { PrismaService } from '../../lib/prisma/prisma.service.js';
import { WalletRepository } from '../Wallet/walletRepository.js';
import type { ProfileRecord } from '../Profile/mappers/profile.mapper.js';
import type { UserRecord } from './mappers/user.mapper.js';

type DatabaseClient = PrismaService | PrismaClient | Prisma.TransactionClient;

type CreateUserInput = {
  email: string;
  firstName: string;
  lastName: string;
  middleName: string;
  passwordHash: string;
};

@Injectable()
export class UserRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly walletRepository: WalletRepository,
  ) {}

  findByEmail(email: string, database: DatabaseClient = this.prisma) {
    return database.user.findUnique({
      where: {
        email,
      },
    });
  }

  findById(id: string, database: DatabaseClient = this.prisma) {
    return database.user.findUnique({
      where: {
        id,
      },
      include: {
        wallet: { include: { balances: { include: { ledgerAccount: true } } } },
        kyc: true,
        profile: true,
        userRole: { include: { role: true } },
      } as never,
    }) as unknown as Promise<
      | (UserRecord & {
          wallet:
            | (Wallet & {
                balances: (WalletBalance & {
                  ledgerAccount: { accountNumber: string | null };
                })[];
              })
            | null;
          kyc: Kyc | null;
          profile: ProfileRecord | null;
          userRole: (UserRole & { role: Role | null })[];
        })
      | null
    >;
  }

  createUser(database: DatabaseClient, data: CreateUserInput) {
    return database.user.create({
      data: {
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        middleName: data.middleName,
        passwordHash: data.passwordHash,
      } as never,
    }) as unknown as Promise<UserRecord>;
  }

  createWallets(database: DatabaseClient, userId: string) {
    return this.walletRepository.createWallets(userId, database);
  }

  findWalletsByUserId(database: DatabaseClient, userId: string) {
    return this.walletRepository.findWalletsByUserId(userId);
  }

  // markEmailVerified(
  //   database: DatabaseClient,
  //   userId: string,
  //   emailVerifiedAt: Date,
  // ) {
  //   return database.user.update({
  //     where: {
  //       id: userId,
  //     },
  //     data: {
  //       emailVerifiedAt,
  //     } as never,
  //   }) as unknown as Promise<UserRecord>;
  // }

  async markEmailVerified(
    database: DatabaseClient,
    userId: string,
    email: string,
    emailVerifiedAt: Date,
  ): Promise<boolean> {
    const result = await database.user.updateMany({
      where: {
        id: userId,
        email: email.trim().toLowerCase(),
      },
      data: {
        emailVerifiedAt,
      },
    });

    return result.count > 0;
  }

  upsertWalletBalance(userId: string, database: DatabaseClient = this.prisma) {
    return this.walletRepository.createWallets(userId, database);
  }
}
