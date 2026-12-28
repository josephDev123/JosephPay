import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
} from '@nestjs/common';
import {
  ApiBody,
  ApiCreatedResponse,
  ApiCookieAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { successResponse } from '../../shared/http/api-response.js';
import { UserService } from './UserService.js';
import type { CreateUserDto } from './dto/create-user.dto.js';
import { createUserSchema } from './schema/createUserSchema.js';
import {
  CreateUserRequestDto,
  UserProfileResponseDto,
} from '../../docs/swagger.models.js';
import {
  Public,
  TokenService,
  EmailVerificationService,
  CurrentUser,
} from '@nestjs/authentication';
import { type Request } from 'express';
import type { UserWithRelations } from './mappers/user.mapper.js';

@ApiTags('Users')
@Controller('api/v1/users')
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly tokenService: TokenService,
    private readonly emailVerificationService: EmailVerificationService,
  ) {}

  @Public()
  @Post()
  @ApiOperation({ summary: 'Register a new user' })
  @ApiBody({
    type: CreateUserRequestDto,
  })
  @ApiCreatedResponse({
    type: UserProfileResponseDto,
  })
  async register(@Body({ schema: createUserSchema }) body: CreateUserDto) {
    const user = await this.userService.register(body);
    await this.emailVerificationService.send(user);
    return successResponse(
      'User registered successfully. Check your email for the OTP.',
      user,
    );
  }

  @Get()
  @ApiCookieAuth('cookieAuth')
  @ApiOperation({ summary: 'Fetch the authenticated user profile' })
  @ApiOkResponse({
    type: UserProfileResponseDto,
  })
  async getProfile(@Req() req: Request) {
    const id = req.user?.sub;
    const user = await this.userService.getProfile(id);

    return successResponse('User profile fetched successfully', user);
  }

  @Public()
  @Post('refresh')
  @HttpCode(200)
  refresh(@Body('refreshToken') refreshToken: string) {
    return this.tokenService.refresh(refreshToken);
  }

  @Public()
  @Post('verify')
  @HttpCode(200)
  async verify(@Body('token') token: string) {
    const verified = await this.emailVerificationService.verify(token);
    if (!verified) {
      throw new BadRequestException('Invalid or expired link');
    }
    return { email: verified.email, emailVerified: true };
  }

  // "Send the link again", to the signed-in customer's current address.
  @Post('verification')
  @HttpCode(202)
  async resend(@CurrentUser() user: UserWithRelations) {
    if (user.emailVerifiedAt) {
      throw new ConflictException('Email address already verified');
    }
    await this.emailVerificationService.send(user);
  }
}
