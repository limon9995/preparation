// Shape of the claims encoded into both access and refresh JWTs.

// sub carries the user's id (standard JWT "subject" claim); role drives
// authorization checks (see RolesGuard).
export interface JwtPayload {
  sub: string;
  email: string;
  role: 'STUDENT' | 'ADMIN';
}
