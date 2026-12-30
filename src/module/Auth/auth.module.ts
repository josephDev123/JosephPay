import { Module } from '@nestjs/common';
// import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './AuthController.js';
import { AuthRepository } from './AuthRepository.js';
import { AuthService } from './AuthService.js';
import { PrismaModule } from '../../lib/prisma/prisma.module.js';
import { JwtAuth } from '../jwtAuth/jwtAuthService.js';
import { UserModule } from '../User/user.module.js';

@Module({
  imports: [PrismaModule, UserModule],
  controllers: [AuthController],
  providers: [AuthService, AuthRepository, JwtAuth],
  exports: [AuthService],
})
export class AuthModule {}
