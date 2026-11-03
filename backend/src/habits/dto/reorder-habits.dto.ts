import { IsArray, IsMongoId, ArrayMaxSize } from 'class-validator';
import type { ReorderHabitsRequest } from '@habit-tracker/contracts';

export class ReorderHabitsDto implements ReorderHabitsRequest {
  @IsArray()
  @ArrayMaxSize(500)
  @IsMongoId({ each: true })
  order!: string[];
}
