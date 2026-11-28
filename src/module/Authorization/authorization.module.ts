import { Module } from '@nestjs/common';
import { PermissionsController } from './permissions/permissions.controller.js';
import { PermissionsRepository } from './permissions/permissions.repository.js';
import { PermissionsService } from './permissions/permissions.service.js';
import { RolesController } from './roles/roles.controller.js';
import { RolesRepository } from './roles/roles.repository.js';
import { RolesService } from './roles/roles.service.js';

@Module({
  controllers: [RolesController, PermissionsController],
  providers: [
    RolesService,
    RolesRepository,
    PermissionsService,
    PermissionsRepository,
  ],
  exports: [
    RolesService,
    RolesRepository,
    PermissionsService,
    PermissionsRepository,
  ],
})
export class AuthorizationModule {}
