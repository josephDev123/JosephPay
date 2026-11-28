import type { Permission } from '../../../../lib/prisma/generated/client.js';

export type PermissionRecord = Permission;

export interface PermissionView {
  id: string;
  name: string;
  code: string;
  resource: string;
  action: string;
  description: string | null;
  createdAt: Date;
}

export interface PermissionFilterQuery {
  resource?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedPermissions {
  items: PermissionView[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
