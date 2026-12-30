import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Get,
  HttpCode,
  Post,
} from '@nestjs/common';
import {
  ApiAcceptedResponse,
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { successResponse } from '../../shared/http/api-response.js';
import { UserService } from './UserService.js';
import type { CreateUserDto } from './dto/create-user.dto.js';
import { createUserSchema } from './schema/createUserSchema.js';
import {
  TokenPairResponseDto,
  UserProfileResponseDto,
  VerifyEmailResponseDto,
} from '../../docs/swagger.models.js';
import {
  Public,
  TokenService,
  EmailVerificationService,
  CurrentUser,
} from '@nestjs/authentication';
import type { UserWithRelations } from './mappers/user.mapper.js';
import z from 'zod';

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
  @ApiBearerAuth('bearerAuth')
  @ApiOperation({ summary: 'Fetch the authenticated user profile' })
  @ApiOkResponse({
    type: UserProfileResponseDto,
  })
  @ApiUnauthorizedResponse({
    description: 'Missing or invalid bearer token',
  })
  async getProfile(@CurrentUser('id') id: string) {
    const user = await this.userService.getProfile(id);

    return successResponse('User profile fetched successfully', user);
  }

  @Public()
  @Post('refresh')
  @HttpCode(200)
  @ApiOperation({ summary: 'Exchange a refresh token for a new token pair' })
  @ApiOkResponse({ type: TokenPairResponseDto })
  @ApiUnauthorizedResponse({
    description: 'Invalid, expired, or reused refresh token',
  })
  refresh(
    @Body({ schema: z.object({ refreshToken: z.string().min(6) }) })
    { refreshToken }: { refreshToken: string },
  ) {
    return this.tokenService.refresh(refreshToken);
  }

  @Public()
  @Post('verify')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Verify a user email address using a verification token',
  })
  @ApiOkResponse({ type: VerifyEmailResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid or expired link' })
  async verify(
    @Body({ schema: z.object({ token: z.string().min(6) }) })
    { token }: { token: string },
  ) {
    const verified = await this.emailVerificationService.verify(token);
    if (!verified) {
      throw new BadRequestException('Invalid or expired link');
    }
    return { email: verified.email, emailVerified: true };
  }

  // "Send the link again", to the signed-in customer's current address.
  @Post('verification')
  @ApiBearerAuth('bearerAuth')
  @HttpCode(202)
  @ApiOperation({
    summary: 'Resend the email verification link to the authenticated user',
  })
  @ApiAcceptedResponse({ description: 'Verification email sent' })
  @ApiConflictResponse({ description: 'Email address already verified' })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid bearer token' })
  async resend(@CurrentUser() user: UserWithRelations) {
    if (user.emailVerifiedAt) {
      throw new ConflictException('Email address already verified');
    }
    await this.emailVerificationService.send(user);
  }
}
