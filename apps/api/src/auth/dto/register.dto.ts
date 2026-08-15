// Request payload for POST /auth/register.

import { IsEmail, IsString, MinLength } from 'class-validator';

// Validated shape of a new-account request: email, an 8+ character password,
// and a display name of at least 2 characters.
export class RegisterDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(8)
  password!: string;

  @IsString()
  @MinLength(2)
  name!: string;
}
