// Decorator used to annotate controllers/routes with the roles allowed to access
// them; read by RolesGuard to enforce authorization. Usage: @Roles('ADMIN').

import { SetMetadata } from '@nestjs/common';
import type { Role } from '@prisma/client';

export const ROLES_KEY = 'roles';
// Attaches the allowed roles as route metadata under ROLES_KEY.
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
