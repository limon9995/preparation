// Passport strategy that authenticates requests using a Bearer access token in the
// Authorization header. Registered under the name 'jwt' and used by JwtAuthGuard.

import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../../prisma/prisma.service';
import { JwtPayload } from '../jwt-payload.interface';

// Verifies the access token's signature/expiry (via passport-jwt) and then confirms
// the referenced user still exists before attaching a user object to the request.
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      // Uses the access-token secret specifically — refresh tokens are signed with a
      // different secret and are never accepted here.
      secretOrKey: config.getOrThrow<string>('JWT_ACCESS_SECRET'),
    });
  }

  // Called by Passport after the token signature/expiry check passes. Re-fetches the
  // user from the database (rather than trusting the token payload) so a deleted
  // account is rejected immediately instead of staying valid until token expiry.
  // The returned object becomes `request.user`, consumed by @CurrentUser().
  async validate(payload: JwtPayload) {
    const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user) {
      throw new UnauthorizedException('User no longer exists');
    }
    // Rejects a banned user's access token immediately, even if it hasn't expired yet —
    // an admin ban must take effect on the very next request, not on next login.
    if (user.accountStatus === 'BANNED') {
      throw new UnauthorizedException('Account suspended');
    }
    return { id: user.id, email: user.email, name: user.name, role: user.role };
  }
}
