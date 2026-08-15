// Request payload for POST /auth/refresh.

import { IsString } from 'class-validator';

// Wraps the refresh token string submitted by the client to obtain a new token pair.
export class RefreshDto {
  @IsString()
  refreshToken!: string;
}
