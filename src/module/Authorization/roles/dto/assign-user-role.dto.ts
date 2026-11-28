import { z } from 'zod';

export const assignUserRoleSchema = z.object({
  userId: z.string().uuid('Invalid user ID'),
  roleId: z.string().uuid('Invalid role ID'),
  expiresAt: z.string().datetime().optional().nullable(),
});

export type AssignUserRoleDto = z.infer<typeof assignUserRoleSchema>;

export const revokeUserRoleSchema = z.object({
  userId: z.string().uuid('Invalid user ID'),
  roleId: z.string().uuid('Invalid role ID'),
});

export type RevokeUserRoleDto = z.infer<typeof revokeUserRoleSchema>;
