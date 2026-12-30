import type { UserWithRelations } from '../module/User/mappers/user.mapper.js';

declare module '@nestjs/authentication' {
  interface AuthenticationTypes {
    user: UserWithRelations;
  }
}
