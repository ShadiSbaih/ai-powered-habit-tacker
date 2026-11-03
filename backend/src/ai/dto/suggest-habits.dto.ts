import { IsOptional, IsString, MaxLength } from 'class-validator';
import type { SuggestHabitsRequest } from '@habit-tracker/contracts';

export class SuggestHabitsDto implements SuggestHabitsRequest {
  @IsOptional()
  @IsString()
  @MaxLength(500)
  goals?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  productiveTime?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  struggles?: string;
}
