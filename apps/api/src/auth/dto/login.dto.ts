// Request payload for POST /auth/login.

import { IsEmail, IsString, MinLength } from 'class-validator';

// Validated shape of a login request: a well-formed email and a password of at
// least 8 characters (length is checked here; the actual match happens in AuthService).
export class LoginDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(8)
  password!: string;
}
