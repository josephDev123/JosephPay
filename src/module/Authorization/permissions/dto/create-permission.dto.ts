import { z } from 'zod';

export const createPermissionSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  code: z
    .string()
    .trim()
    .min(2, 'Code must be at least 2 characters')
    .max(100)
    .toLowerCase(),
  resource: z
    .string()
    .trim()
    .min(2, 'Resource must be at least 2 characters')
    .max(50)
    .toLowerCase(),
  action: z
    .string()
    .trim()
    .min(2, 'Action must be at least 2 characters')
    .max(50)
    .toLowerCase(),
  description: z.string().trim().max(255).optional(),
});

export type CreatePermissionDto = z.infer<typeof createPermissionSchema>;
