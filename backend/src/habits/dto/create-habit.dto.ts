import { HABIT_CATEGORIES, HABIT_FREQUENCIES } from '@habit-tracker/contracts';
import { Transform } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import type { CreateHabitRequest } from '@habit-tracker/contracts';

export class CreateHabitDto implements CreateHabitRequest {
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name!: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @IsOptional()
  @IsIn(HABIT_CATEGORIES)
  category?: (typeof HABIT_CATEGORIES)[number];

  @IsOptional()
  @IsIn(HABIT_FREQUENCIES)
  frequency?: (typeof HABIT_FREQUENCIES)[number];

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(7)
  targetDays?: number;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  color?: string;

  @IsOptional()
  @IsString()
  @MaxLength(16)
  icon?: string;
}
