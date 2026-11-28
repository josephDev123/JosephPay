import type {
  Permission,
  Role,
  RolePermission,
  UserRole,
} from '../../../../lib/prisma/generated/client.js';
import type { PermissionView } from '../../permissions/types/permission.types.js';

export type RoleRecord = Role;

export type RoleWithPermissions = Role & {
  permissions: (RolePermission & {
    permission: Permission;
  })[];
};

export interface RoleView {
  id: string;
  name: string;
  code: string;
  description: string | null;
  isSystem: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  permissions: PermissionView[];
}

export interface UserRoleView {
  id: string;
  userId: string;
  roleId: string;
  roleName?: string;
  roleCode?: string;
  assignedBy: string | null;
  assignedAt: Date;
  expiresAt: Date | null;
}

export interface RoleFilterQuery {
  isActive?: boolean;
  isSystem?: boolean;
  search?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedRoles {
  items: RoleView[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
