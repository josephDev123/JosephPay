import type { Permission } from '../../../../lib/prisma/generated/client.js';
import type { PermissionView } from '../types/permission.types.js';

export function mapPermission(permission: Permission): PermissionView {
  return {
    id: permission.id,
    name: permission.name,
    code: permission.code,
    resource: permission.resource,
    action: permission.action,
    description: permission.description,
    createdAt: permission.createdAt,
  };
}

export function mapPermissions(permissions: Permission[]): PermissionView[] {
  return permissions.map(mapPermission);
}
