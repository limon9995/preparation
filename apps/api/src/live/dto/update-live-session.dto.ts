// Request body for editing a live session that hasn't started yet.
import { IsDateString, IsInt, IsOptional, IsString, Min, MinLength } from 'class-validator';

// All fields are optional (partial update). Only sessions still in SCHEDULED status may
// be edited (enforced in LiveSessionsService, not here) — once a session goes LIVE its
// title/timing are locked in for the participants who already joined.
export class UpdateLiveSessionDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  title?: string;

  @IsOptional()
  @IsInt()
  @Min(5)
  questionDurationSeconds?: number;

  // ISO date string; validated as a date but not parsed here — parsing/assignment
  // happens in the service when building the Prisma update payload.
  @IsOptional()
  @IsDateString()
  scheduledAt?: string;
}
