// Param decorator that pulls the authenticated user off the request, populated
// earlier by JwtStrategy.validate(). Use as a controller method parameter, e.g.
// `getMe(@CurrentUser() user: RequestUser)`. Requires JwtAuthGuard to have run first.

import { createParamDecorator, ExecutionContext } from '@nestjs/common';

// Shape of the user object attached to the request after successful JWT authentication.
export interface RequestUser {
  id: string;
  email: string;
  name: string;
  role: 'STUDENT' | 'ADMIN';
}

export const CurrentUser = createParamDecorator((_data: unknown, ctx: ExecutionContext): RequestUser => {
  const request = ctx.switchToHttp().getRequest();
  return request.user;
});
