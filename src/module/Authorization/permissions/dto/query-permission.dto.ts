import { z } from 'zod';

export const queryPermissionSchema = z.object({
  resource: z.string().trim().optional(),
  search: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type QueryPermissionDto = z.infer<typeof queryPermissionSchema>;
