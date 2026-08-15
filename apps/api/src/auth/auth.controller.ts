// Public authentication endpoints: registration, login, and access-token refresh.
// These routes issue JWTs and are rate-limited more tightly than the app default
// since they are common brute-force/credential-stuffing targets.

import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshDto } from './dto/refresh.dto';

/** Tighter than the global 100/min default — auth endpoints are brute-force targets. */
const AUTH_THROTTLE = { default: { ttl: 60_000, limit: 10 } };

// Exposes /auth/register, /auth/login, and /auth/refresh. All delegate straight
// to AuthService, which owns password hashing/verification and JWT issuance.
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Throttle(AUTH_THROTTLE)
  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  // Returns 200 (not the default 201) since login doesn't create a resource.
  @Throttle(AUTH_THROTTLE)
  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  // Not throttled at the tighter auth rate: legitimate clients refresh routinely
  // as access tokens expire, so it stays under the global default limit instead.
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  refresh(@Body() dto: RefreshDto) {
    return this.authService.refresh(dto.refreshToken);
  }
}
