import { Body, Controller, Post, Res } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags, ApiBody } from '@nestjs/swagger';
import { AuthService } from './AuthService.js';
import { successResponse } from '../../shared/http/api-response.js';
import { ZodValidationPipe } from '../../shared/pipes/zod-validation.pipe.js';
import { AuthLoginResponseDto } from '../../docs/swagger.models.js';
import { loginSchema } from './schema/loginSchema.js';
import type { LoginDto } from './dto/login.dto.js';
import { AuthLoginRequestDto } from '../../docs/swagger.models.js';
import type { Response } from 'express';
// import { Public } from '../../shared/decorators/auth.public.decorator.js';
import { TokenService, Public } from '@nestjs/authentication';
import { HttpAdapterHost } from '@nestjs/core';

@Public()
@ApiTags('Auth')
@Controller('api/v1/auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly jwtTokenProvider: TokenService,
    private readonly adapterHost: HttpAdapterHost,
  ) {}

  @Post('login')
  @ApiOperation({ summary: 'Authenticate a user' })
  @ApiBody({
    type: AuthLoginRequestDto,
  })
  @ApiOkResponse({
    type: AuthLoginResponseDto,
  })
  async login(
    @Body(new ZodValidationPipe(loginSchema))
    body: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.authService.login(body);
    const token = await this.jwtTokenProvider.issue(result.id, {
      method: 'password',
      claims: { amr: ['pwd'] },
    });

    const cookieOption = {
      signed: true,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax' as const,
      maxAge: 60 * 15,
    };

    this.adapterHost.httpAdapter.setCookie(
      Res,
      'accessToken',
      token.accessToken,
      cookieOption,
    );

    this.adapterHost.httpAdapter.setCookie(
      Res,
      'refreshToken',
      token.refreshToken,
      cookieOption,
    );

    return successResponse('Login successful', result);
  }
}
