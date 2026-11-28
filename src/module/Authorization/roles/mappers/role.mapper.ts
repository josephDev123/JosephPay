import type {
  Permission,
  Role,
  UserRole,
} from '../../../../lib/prisma/generated/client.js';
import { mapPermission } from '../../permissions/mappers/permission.mapper.js';
import type {
  RoleView,
  RoleWithPermissions,
  UserRoleView,
} from '../types/role.types.js';

export function mapRole(role: RoleWithPermissions): RoleView {
  return {
    id: role.id,
    name: role.name,
    code: role.code,
    description: role.description,
    isSystem: role.isSystem,
    isActive: role.isActive,
    createdAt: role.createdAt,
    updatedAt: role.updatedAt,
    permissions: (role.permissions || []).map(
      (rp: { permission: Permission }) => mapPermission(rp.permission),
    ),
  };
}

export function mapRoles(roles: RoleWithPermissions[]): RoleView[] {
  return roles.map(mapRole);
}

export function mapUserRole(
  userRole: UserRole & { role?: Role | null },
): UserRoleView {
  return {
    id: userRole.id,
    userId: userRole.userId,
    roleId: userRole.roleId,
    roleName: userRole.role?.name,
    roleCode: userRole.role?.code,
    assignedBy: userRole.assignedBy,
    assignedAt: userRole.assignedAt,
    expiresAt: userRole.expiresAt,
  };
}
