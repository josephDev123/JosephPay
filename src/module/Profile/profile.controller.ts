import { Controller, Get } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { ProfileService } from './profile.service.js';
import { successResponse } from '../../shared/http/api-response.js';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { ProfileResponseDto } from '../../docs/swagger.models.js';

@ApiTags('Profiles')
@Controller('api/v1/users/profile')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get()
  @ApiBearerAuth('bearerAuth')
  @ApiOperation({ summary: 'Fetch the authenticated user profile' })
  @ApiOkResponse({
    type: ProfileResponseDto,
  })
  async getProfile(@CurrentUser('id') userId: string) {
    const profile = await this.profileService.getProfile(userId);

    return successResponse('User profile fetched successfully', profile);
  }
}
