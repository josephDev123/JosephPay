import type { UserWithRelations } from '../../module/User/mappers/user.mapper.js';

declare global {
  namespace Express {
    interface Request {
      user?: UserWithRelations | null;
    }
  }
}

export {};
