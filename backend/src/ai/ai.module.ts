import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module';
import { AIInsight, AIInsightSchema } from '../database/schemas/ai-insight.schema';
import { HabitsModule } from '../habits/habits.module';
import { LogsModule } from '../logs/logs.module';
import { AIController } from './ai.controller';
import { AIInsightsRepository } from './ai-insights.repository';
import { AIService } from './ai.service';
import { GeminiService } from './gemini.service';

@Module({
  imports: [
    AuthModule,
    HabitsModule,
    LogsModule,
    MongooseModule.forFeature([{ name: AIInsight.name, schema: AIInsightSchema }]),
  ],
  controllers: [AIController],
  providers: [AIInsightsRepository, AIService, GeminiService],
})
export class AIModule {}
