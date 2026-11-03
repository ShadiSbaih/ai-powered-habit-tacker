import { IsString, MaxLength, MinLength } from 'class-validator';
import type { ChatRequest } from '@habit-tracker/contracts';

export class ChatDto implements ChatRequest {
  @IsString()
  @MinLength(1)
  @MaxLength(2000)
  question!: string;
}
