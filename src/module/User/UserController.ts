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
import { ZodValidationPipe } from '../../shared/pipes/zod-validation.pipe.js';
import { UserService } from './UserService.js';
import type { CreateUserDto } from './dto/create-user.dto.js';
import { createUserSchema } from './schema/createUserSchema.js';
import type { VerifyEmailDto } from './dto/verify-email.dto.js';
import { verifyEmailSchema } from './schema/verifyEmailSchema.js';
import type { ResendVerificationDto } from './dto/resend-verification.dto.js';
import { resendVerificationSchema } from './schema/resendVerificationSchema.js';
import {
  CreateUserRequestDto,
  UserProfileResponseDto,
  ResendVerificationRequestDto,
  VerificationEmailResponseDto,
  VerifyEmailRequestDto,
} from '../../docs/swagger.models.js';
// import { Public } from '../../shared/decorators/auth.public.decorator.js';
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
  async register(
    @Body(new ZodValidationPipe(createUserSchema)) body: CreateUserDto,
  ) {
    const user = await this.userService.register(body);
    await this.emailVerificationService.send(user);
    return successResponse(
      'User registered successfully. Check your email for the OTP.',
      user,
    );
  }

  // @Public()
  // @Post('verify-email')
  // @ApiOperation({ summary: 'Verify a newly registered user email address' })
  // @ApiBody({
  //   type: VerifyEmailRequestDto,
  // })
  // @ApiOkResponse({
  //   type: UserProfileResponseDto,
  // })
  // async verifyEmail(
  //   @Body(new ZodValidationPipe(verifyEmailSchema)) body: VerifyEmailDto,
  // ) {
  //   const user = await this.userService.verifyEmail(body);

  //   return successResponse('Email verified successfully', user);
  // }

  // @Public()
  // @Post('resend-verification')
  // @ApiOperation({ summary: 'Resend the email verification OTP' })
  // @ApiBody({
  //   type: ResendVerificationRequestDto,
  // })
  // @ApiOkResponse({
  //   type: VerificationEmailResponseDto,
  // })
  // async resendVerification(
  //   @Body(new ZodValidationPipe(resendVerificationSchema))
  //   body: ResendVerificationDto,
  // ) {
  //   const result = await this.userService.resendVerification(body);

  //   return successResponse('Verification email sent successfully', result);
  // }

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
