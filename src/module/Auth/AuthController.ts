import { Body, Controller, Post, Res } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AuthService } from './AuthService.js';
import { successResponse } from '../../shared/http/api-response.js';
import { AuthLoginResponseDto } from '../../docs/swagger.models.js';
import { loginSchema } from './schema/loginSchema.js';
import type { LoginDto } from './dto/login.dto.js';
import type { Response } from 'express';
import { TokenService, Public } from '@nestjs/authentication';
// import { HttpAdapterHost } from '@nestjs/core';

@Public()
@ApiTags('Auth')
@Controller('api/v1/auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly jwtTokenProvider: TokenService,
    // private readonly adapterHost: HttpAdapterHost,
  ) {}

  @Post('login')
  @ApiOperation({ summary: 'Authenticate a user' })
  @ApiOkResponse({
    type: AuthLoginResponseDto,
  })
  @ApiUnauthorizedResponse({
    description: 'Invalid credentials or email address is not verified',
  })
  async login(
    @Body({ schema: loginSchema })
    body: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.authService.login(body);
    const token = await this.jwtTokenProvider.issue(result.id, {
      method: 'password',
      claims: { amr: ['pwd'] },
    });

    // const cookieOption = {
    //   signed: true,
    //   httpOnly: true,
    //   secure: process.env.NODE_ENV === 'production',
    //   sameSite: 'lax' as const,
    //   maxAge: 60 * 15,
    // };

    // this.adapterHost.httpAdapter.setCookie(
    //   response,
    //   'accessToken',
    //   token.accessToken,
    //   cookieOption,
    // );

    // this.adapterHost.httpAdapter.setCookie(
    //   response,
    //   'refreshToken',
    //   token.refreshToken,
    //   cookieOption,
    // );

    return successResponse('Login successful', {
      ...result,
      accessToken: token.accessToken,
      refreshToken: token.refreshToken,
    });
  }
}
