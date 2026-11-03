import { IsMongoId } from 'class-validator';

export class HabitIdDto {
  @IsMongoId()
  habitId!: string;
}
