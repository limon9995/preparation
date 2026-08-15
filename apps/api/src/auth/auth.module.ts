// Wires up authentication: the auth HTTP routes, the service that issues/verifies
// JWTs, and the Passport strategy used to authenticate incoming requests.

import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './strategies/jwt.strategy';

@Module({
  // JwtModule.register({}) with no options: AuthService/JwtStrategy each supply their
  // own secret/expiry per call rather than relying on module-wide defaults, since
  // access and refresh tokens use different secrets.
  imports: [PassportModule, JwtModule.register({})],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
})
export class AuthModule {}
