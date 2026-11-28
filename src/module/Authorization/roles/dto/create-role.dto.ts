import { z } from 'zod';

export const createRoleSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  code: z
    .string()
    .trim()
    .min(2, 'Code must be at least 2 characters')
    .max(50)
    .toUpperCase(),
  description: z.string().trim().max(255).optional(),
  isSystem: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
  permissionIds: z.array(z.string().uuid('Invalid permission ID')).optional().default([]),
});

export type CreateRoleDto = z.infer<typeof createRoleSchema>;
