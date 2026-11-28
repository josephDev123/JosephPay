import { z } from 'zod';

export const manageRolePermissionsSchema = z.object({
  permissionIds: z
    .array(z.string().uuid('Invalid permission ID'))
    .min(1, 'At least one permission ID is required'),
});

export type ManageRolePermissionsDto = z.infer<
  typeof manageRolePermissionsSchema
>;
