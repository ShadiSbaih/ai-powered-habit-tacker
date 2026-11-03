import { IsMongoId } from 'class-validator';
import type { RecoveryPlanRequest } from '@habit-tracker/contracts';

export class RecoveryPlanDto implements RecoveryPlanRequest {
  @IsMongoId()
  habitId!: string;
}
