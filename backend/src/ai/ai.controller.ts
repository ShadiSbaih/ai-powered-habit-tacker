import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import type { AuthenticatedUser } from '../common/auth/authenticated-user';
import { CurrentUser } from '../common/auth/current-user.decorator';
import { JwtAuthGuard } from '../common/auth/jwt-auth.guard';
import { AIService } from './ai.service';
import { ChatDto } from './dto/chat.dto';
import { RecoveryPlanDto } from './dto/recovery-plan.dto';
import { SuggestHabitsDto } from './dto/suggest-habits.dto';

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AIController {
  constructor(private readonly aiService: AIService) {}

  @Post('weekly-report')
  @HttpCode(HttpStatus.OK)
  weeklyReport(@CurrentUser() user: AuthenticatedUser) {
    return this.aiService.weeklyReport(user._id);
  }

  @Post('suggest-habits')
  @HttpCode(HttpStatus.OK)
  suggestHabits(
    @CurrentUser() user: AuthenticatedUser,
    @Body() input: SuggestHabitsDto,
  ) {
    return this.aiService.suggestHabits(user._id, input);
  }

  @Post('recovery-plan')
  @HttpCode(HttpStatus.OK)
  recoveryPlan(
    @CurrentUser() user: AuthenticatedUser,
    @Body() input: RecoveryPlanDto,
  ) {
    return this.aiService.recoveryPlan(user._id, input);
  }

  @Post('chat')
  @HttpCode(HttpStatus.OK)
  chat(@CurrentUser() user: AuthenticatedUser, @Body() input: ChatDto) {
    return this.aiService.chat(user._id, input);
  }

  @Get('morning')
  morning(@CurrentUser() user: AuthenticatedUser) {
    return this.aiService.morning(user._id);
  }
}
