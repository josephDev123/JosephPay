import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBody,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import {
  CreatePermissionRequestDto,
  DeletePermissionResponseDto,
  PaginatedPermissionsResponseDto,
  PermissionResponseDto,
  UpdatePermissionRequestDto,
} from '../../../docs/swagger.models.js';
import { successResponse } from '../../../shared/http/api-response.js';
import { ZodValidationPipe } from '../../../shared/pipes/zod-validation.pipe.js';
import {
  createPermissionSchema,
  type CreatePermissionDto,
} from './dto/create-permission.dto.js';
import {
  queryPermissionSchema,
  type QueryPermissionDto,
} from './dto/query-permission.dto.js';
import {
  updatePermissionSchema,
  type UpdatePermissionDto,
} from './dto/update-permission.dto.js';
import { PermissionsService } from './permissions.service.js';

@ApiTags('Permissions')
@ApiCookieAuth('cookieAuth')
@Controller('api/v1/permissions')
export class PermissionsController {
  constructor(private readonly permissionsService: PermissionsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new permission' })
  @ApiBody({ type: CreatePermissionRequestDto })
  @ApiCreatedResponse({ type: PermissionResponseDto })
  async create(
    @Body(new ZodValidationPipe(createPermissionSchema))
    body: CreatePermissionDto,
  ) {
    const permission = await this.permissionsService.createPermission(body);
    return successResponse('Permission created successfully', permission);
  }

  @Get()
  @ApiOperation({ summary: 'List and filter permissions' })
  @ApiQuery({ name: 'resource', required: false, type: String })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 20 })
  @ApiOkResponse({ type: PaginatedPermissionsResponseDto })
  async findAll(
    @Query(new ZodValidationPipe(queryPermissionSchema))
    query: QueryPermissionDto,
  ) {
    const result = await this.permissionsService.getPermissions(query);
    return successResponse('Permissions retrieved successfully', result);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get permission details by ID' })
  @ApiParam({ name: 'id', description: 'Permission UUID' })
  @ApiOkResponse({ type: PermissionResponseDto })
  async findOne(@Param('id') id: string) {
    const permission = await this.permissionsService.getPermissionById(id);
    return successResponse('Permission retrieved successfully', permission);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an existing permission' })
  @ApiParam({ name: 'id', description: 'Permission UUID' })
  @ApiBody({ type: UpdatePermissionRequestDto })
  @ApiOkResponse({ type: PermissionResponseDto })
  async update(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updatePermissionSchema))
    body: UpdatePermissionDto,
  ) {
    const permission = await this.permissionsService.updatePermission(id, body);
    return successResponse('Permission updated successfully', permission);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a permission' })
  @ApiParam({ name: 'id', description: 'Permission UUID' })
  @ApiOkResponse({ type: DeletePermissionResponseDto })
  async remove(@Param('id') id: string) {
    const result = await this.permissionsService.deletePermission(id);
    return successResponse('Permission deleted successfully', result);
  }
}
