// Wires up the live MCQ competition feature: REST session management plus the
// real-time WebSocket gateway. JwtModule is imported (with empty options) so LiveGateway
// can inject JwtService to verify tokens on socket handshake independently of the HTTP auth module.
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { LiveSessionsController } from './live-sessions.controller';
import { LiveSessionsService } from './live-sessions.service';
import { LiveGateway } from './live.gateway';

@Module({
  imports: [JwtModule.register({})],
  controllers: [LiveSessionsController],
  providers: [LiveSessionsService, LiveGateway],
})
export class LiveModule {}
