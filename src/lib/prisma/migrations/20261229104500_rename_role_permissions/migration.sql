-- Rename table without dropping existing role-permission rows
ALTER TABLE "RolePermission" RENAME TO "role_permissions";

-- Rename columns to snake_case
ALTER TABLE "role_permissions" RENAME COLUMN "roleId" TO "role_id";
ALTER TABLE "role_permissions" RENAME COLUMN "permissionId" TO "permission_id";
ALTER TABLE "role_permissions" RENAME COLUMN "createdAt" TO "created_at";

-- Convert created_at to timestamptz and add updated_at
ALTER TABLE "role_permissions"
  ALTER COLUMN "created_at" TYPE TIMESTAMPTZ(6)
  USING "created_at" AT TIME ZONE 'UTC';

ALTER TABLE "role_permissions"
  ADD COLUMN "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Rename constraints and indexes to match Prisma conventions
ALTER TABLE "role_permissions"
  RENAME CONSTRAINT "RolePermission_pkey" TO "role_permissions_pkey";

ALTER TABLE "role_permissions"
  RENAME CONSTRAINT "RolePermission_roleId_fkey" TO "role_permissions_role_id_fkey";

ALTER TABLE "role_permissions"
  RENAME CONSTRAINT "RolePermission_permissionId_fkey" TO "role_permissions_permission_id_fkey";

ALTER INDEX "RolePermission_permissionId_idx"
  RENAME TO "role_permissions_permission_id_idx";

ALTER INDEX "RolePermission_roleId_permissionId_key"
  RENAME TO "role_permissions_role_id_permission_id_key";
