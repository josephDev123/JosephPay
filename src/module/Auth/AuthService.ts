import { Injectable, UnauthorizedException } from '@nestjs/common';
import { errorResponse } from '../../shared/http/api-response.js';
import { verifyPassword } from '../../shared/lib/password.js';
import {
  mapUserProfile,
  type UserProfileView,
  type UserWithRelations,
} from '../User/mappers/user.mapper.js';
import { AuthRepository } from './AuthRepository.js';
import type { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
  constructor(private readonly authRepository: AuthRepository) {}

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

    return mapUserProfile(user as UserWithRelations);
  }
}
