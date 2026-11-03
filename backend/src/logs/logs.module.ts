import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module';
import { Habit, HabitSchema } from '../database/schemas/habit.schema';
import { HabitLog, HabitLogSchema } from '../database/schemas/habit-log.schema';
import { LogsController } from './logs.controller';
import { LogsRepository } from './logs.repository';
import { LogsService } from './logs.service';

@Module({
  imports: [
    AuthModule,
    MongooseModule.forFeature([
      { name: HabitLog.name, schema: HabitLogSchema },
      { name: Habit.name, schema: HabitSchema },
    ]),
  ],
  controllers: [LogsController],
  providers: [LogsRepository, LogsService],
  exports: [LogsRepository],
})
export class LogsModule {}
