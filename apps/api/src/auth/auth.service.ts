// Core authentication logic: user registration, credential verification, and
// issuing/refreshing the JWT access + refresh token pair.

import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtPayload } from './jwt-payload.interface';

// bcrypt cost factor for password hashing; higher is slower but more resistant to brute force.
const SALT_ROUNDS = 10;

// Handles account creation, login, and token refresh for the auth endpoints.
@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  // Creates a new user account after checking the email isn't already taken,
  // storing only a bcrypt hash of the password (never the plaintext).
  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) {
      throw new ConflictException('An account with this email already exists');
    }

    const passwordHash = await bcrypt.hash(dto.password, SALT_ROUNDS);
    const user = await this.prisma.user.create({
      data: { email: dto.email, passwordHash, name: dto.name },
    });

    return this.issueTokens({ sub: user.id, email: user.email, role: user.role });
  }

  // Verifies email + password and issues a fresh token pair. The same generic
  // "Invalid email or password" error is used for both a missing user and a
  // wrong password so callers can't use the response to enumerate valid emails.
  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const passwordMatches = await bcrypt.compare(dto.password, user.passwordHash);
    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Checked after password verification (not before) so a banned user still gets the
    // same timing/response shape as everyone else up to this point, then a clear reason.
    if (user.accountStatus === 'BANNED') {
      throw new UnauthorizedException('This account has been suspended');
    }

    return this.issueTokens({ sub: user.id, email: user.email, role: user.role });
  }

  // Exchanges a valid, non-expired refresh token for a brand-new access + refresh
  // token pair. Also re-checks the user still exists, in case the account was
  // deleted after the refresh token was issued.
  async refresh(refreshToken: string) {
    let payload: JwtPayload;
    try {
      payload = await this.jwt.verifyAsync<JwtPayload>(refreshToken, {
        secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
      });
    } catch {
      // Covers both malformed tokens and expired ones — same generic error either way.
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user) {
      throw new UnauthorizedException('User no longer exists');
    }
    // A ban issued after this refresh token was minted must still block renewal —
    // otherwise a banned student could keep refreshing indefinitely.
    if (user.accountStatus === 'BANNED') {
      throw new UnauthorizedException('This account has been suspended');
    }

    return this.issueTokens({ sub: user.id, email: user.email, role: user.role });
  }

  // Signs a new access token and refresh token in parallel. The two use separate
  // secrets and separate (configurable) expiries so a leaked access token has a
  // short blast radius while refresh tokens can live much longer.
  private async issueTokens(payload: JwtPayload) {
    const accessExpiresIn = this.config.get<string>('JWT_ACCESS_EXPIRES_IN', '15m') as JwtSignOptions['expiresIn'];
    const refreshExpiresIn = this.config.get<string>('JWT_REFRESH_EXPIRES_IN', '30d') as JwtSignOptions['expiresIn'];

    const [accessToken, refreshToken] = await Promise.all([
      this.jwt.signAsync(payload, {
        secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
        expiresIn: accessExpiresIn,
      }),
      this.jwt.signAsync(payload, {
        secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
        expiresIn: refreshExpiresIn,
      }),
    ]);

    return { accessToken, refreshToken };
  }
}
