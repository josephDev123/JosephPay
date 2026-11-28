import { z } from 'zod';

export const updatePermissionSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  code: z.string().trim().min(2).max(100).toLowerCase().optional(),
  resource: z.string().trim().min(2).max(50).toLowerCase().optional(),
  action: z.string().trim().min(2).max(50).toLowerCase().optional(),
  description: z.string().trim().max(255).optional().nullable(),
});

export type UpdatePermissionDto = z.infer<typeof updatePermissionSchema>;
