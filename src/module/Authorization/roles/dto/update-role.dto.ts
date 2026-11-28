import { z } from 'zod';

export const updateRoleSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().max(255).optional().nullable(),
  isActive: z.boolean().optional(),
  permissionIds: z.array(z.string().uuid('Invalid permission ID')).optional(),
});

export type UpdateRoleDto = z.infer<typeof updateRoleSchema>;
