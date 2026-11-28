import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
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
import type { Request } from 'express';
import {
  AssignUserRoleRequestDto,
  CreateRoleRequestDto,
  DeleteRoleResponseDto,
  ManageRolePermissionsRequestDto,
  PaginatedRolesResponseDto,
  RevokeUserRoleRequestDto,
  RevokeUserRoleResponseDto,
  RoleResponseDto,
  UpdateRoleRequestDto,
  UserRoleResponseDto,
  UserRolesListResponseDto,
} from '../../../docs/swagger.models.js';
import { successResponse } from '../../../shared/http/api-response.js';
import { ZodValidationPipe } from '../../../shared/pipes/zod-validation.pipe.js';
import {
  assignUserRoleSchema,
  revokeUserRoleSchema,
  type AssignUserRoleDto,
  type RevokeUserRoleDto,
} from './dto/assign-user-role.dto.js';
import {
  createRoleSchema,
  type CreateRoleDto,
} from './dto/create-role.dto.js';
import {
  manageRolePermissionsSchema,
  type ManageRolePermissionsDto,
} from './dto/manage-role-permissions.dto.js';
import {
  queryRoleSchema,
  type QueryRoleDto,
} from './dto/query-role.dto.js';
import {
  updateRoleSchema,
  type UpdateRoleDto,
} from './dto/update-role.dto.js';
import { RolesService } from './roles.service.js';

@ApiTags('Roles')
@ApiCookieAuth('cookieAuth')
@Controller('api/v1/roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new role' })
  @ApiBody({ type: CreateRoleRequestDto })
  @ApiCreatedResponse({ type: RoleResponseDto })
  async create(
    @Body(new ZodValidationPipe(createRoleSchema)) body: CreateRoleDto,
  ) {
    const role = await this.rolesService.createRole(body);
    return successResponse('Role created successfully', role);
  }

  @Get()
  @ApiOperation({ summary: 'List and filter roles' })
  @ApiQuery({ name: 'isActive', required: false, enum: ['true', 'false'] })
  @ApiQuery({ name: 'isSystem', required: false, enum: ['true', 'false'] })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 20 })
  @ApiOkResponse({ type: PaginatedRolesResponseDto })
  async findAll(
    @Query(new ZodValidationPipe(queryRoleSchema)) query: QueryRoleDto,
  ) {
    const result = await this.rolesService.getRoles(query);
    return successResponse('Roles retrieved successfully', result);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get role details by ID' })
  @ApiParam({ name: 'id', description: 'Role UUID' })
  @ApiOkResponse({ type: RoleResponseDto })
  async findOne(@Param('id') id: string) {
    const role = await this.rolesService.getRoleById(id);
    return successResponse('Role retrieved successfully', role);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update role details and permissions' })
  @ApiParam({ name: 'id', description: 'Role UUID' })
  @ApiBody({ type: UpdateRoleRequestDto })
  @ApiOkResponse({ type: RoleResponseDto })
  async update(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateRoleSchema)) body: UpdateRoleDto,
  ) {
    const role = await this.rolesService.updateRole(id, body);
    return successResponse('Role updated successfully', role);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a non-system role' })
  @ApiParam({ name: 'id', description: 'Role UUID' })
  @ApiOkResponse({ type: DeleteRoleResponseDto })
  async remove(@Param('id') id: string) {
    const result = await this.rolesService.deleteRole(id);
    return successResponse('Role deleted successfully', result);
  }

  @Post(':id/permissions')
  @ApiOperation({ summary: 'Attach permissions to a role' })
  @ApiParam({ name: 'id', description: 'Role UUID' })
  @ApiBody({ type: ManageRolePermissionsRequestDto })
  @ApiOkResponse({ type: RoleResponseDto })
  async attachPermissions(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(manageRolePermissionsSchema))
    body: ManageRolePermissionsDto,
  ) {
    const role = await this.rolesService.attachPermissions(
      id,
      body.permissionIds,
    );
    return successResponse('Permissions attached to role successfully', role);
  }

  @Delete(':id/permissions')
  @ApiOperation({ summary: 'Detach permissions from a role' })
  @ApiParam({ name: 'id', description: 'Role UUID' })
  @ApiBody({ type: ManageRolePermissionsRequestDto })
  @ApiOkResponse({ type: RoleResponseDto })
  async detachPermissions(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(manageRolePermissionsSchema))
    body: ManageRolePermissionsDto,
  ) {
    const role = await this.rolesService.detachPermissions(
      id,
      body.permissionIds,
    );
    return successResponse('Permissions detached from role successfully', role);
  }

  @Post('assign-user')
  @ApiOperation({ summary: 'Assign a role to a user' })
  @ApiBody({ type: AssignUserRoleRequestDto })
  @ApiOkResponse({ type: UserRoleResponseDto })
  async assignRoleToUser(
    @Body(new ZodValidationPipe(assignUserRoleSchema)) body: AssignUserRoleDto,
    @Req() req: Request,
  ) {
    const adminUserId = req.user?.sub;
    const userRole = await this.rolesService.assignRoleToUser(
      body,
      adminUserId,
    );
    return successResponse('Role assigned to user successfully', userRole);
  }

  @Post('revoke-user')
  @ApiOperation({ summary: 'Revoke a role from a user' })
  @ApiBody({ type: RevokeUserRoleRequestDto })
  @ApiOkResponse({ type: RevokeUserRoleResponseDto })
  async revokeRoleFromUser(
    @Body(new ZodValidationPipe(revokeUserRoleSchema)) body: RevokeUserRoleDto,
  ) {
    const result = await this.rolesService.revokeRoleFromUser(body);
    return successResponse('Role revoked from user successfully', result);
  }

  @Get('users/:userId')
  @ApiOperation({ summary: 'Get all roles assigned to a user' })
  @ApiParam({ name: 'userId', description: 'User UUID' })
  @ApiOkResponse({ type: UserRolesListResponseDto })
  async getUserRoles(@Param('userId') userId: string) {
    const roles = await this.rolesService.getUserRoles(userId);
    return successResponse('User roles retrieved successfully', roles);
  }
}
