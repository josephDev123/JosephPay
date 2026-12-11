import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { errorResponse } from '../../shared/http/api-response.js';
import { verifyPassword } from '../../shared/lib/password.js';
import {
  mapUserProfile,
  type UserProfileView,
} from '../User/mappers/user.mapper.js';
import { AuthRepository } from './AuthRepository.js';
import type { LoginDto } from './dto/login.dto.js';
import type {
  Kyc,
  LedgerAccount,
  Wallet,
  WalletBalance,
} from '../../lib/prisma/generated/client.js';
import type { ProfileRecord } from '../Profile/mappers/profile.mapper.js';
import type { UserRecord } from '../User/mappers/user.mapper.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly jwtService: JwtService,
  ) {}

  async login(input: LoginDto): Promise<UserProfileView> {
    const user = await this.authRepository.findByEmail(input.email);

    if (!user || !user.passwordHash) {
      throw new UnauthorizedException(
        errorResponse('Invalid credentials', 'INVALID_CREDENTIALS'),
      );
    }

    const isPasswordValid = await verifyPassword(
      input.password,
      user.passwordHash,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException(
        errorResponse('Invalid credentials', 'INVALID_CREDENTIALS'),
      );
    }

    if (!user.emailVerifiedAt) {
      throw new UnauthorizedException(
        errorResponse('Email address is not verified', 'EMAIL_NOT_VERIFIED'),
      );
    }

    return mapUserProfile(
      user as UserRecord & {
        passwordHash: string | null;
        wallet:
          | (Wallet & {
              balances: (WalletBalance & {
                ledgerAccount: Pick<LedgerAccount, 'accountNumber'>;
              })[];
            })
          | null;
        kyc: Kyc | null;
        profile: ProfileRecord | null;
      },
    );
  }
}
