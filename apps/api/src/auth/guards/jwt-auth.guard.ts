// Route guard that requires a valid JWT access token (used with @UseGuards(JwtAuthGuard)
// on protected controllers/routes). Delegates the actual token verification to the
// 'jwt' Passport strategy registered in strategies/jwt.strategy.ts.

import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
