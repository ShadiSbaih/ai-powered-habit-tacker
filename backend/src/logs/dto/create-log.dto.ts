import { IsMongoId, IsOptional, Matches, MaxLength, IsString } from 'class-validator';
import type { HabitLogRequest } from '@habit-tracker/contracts';

export class CreateLogDto implements HabitLogRequest {
  @IsMongoId()
  habitId!: string;

  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  date?: `${number}-${number}-${number}`;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}
