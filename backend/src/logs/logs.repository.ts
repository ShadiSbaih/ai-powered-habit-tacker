import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Habit, HabitDocument } from '../database/schemas/habit.schema';
import { HabitLog, HabitLogDocument } from '../database/schemas/habit-log.schema';

@Injectable()
export class LogsRepository {
  constructor(
    @InjectModel(HabitLog.name) private readonly model: Model<HabitLog>,
    @InjectModel(Habit.name) private readonly habits: Model<Habit>,
  ) {}

  findOwnedHabit(userId: string, habitId: string): Promise<HabitDocument | null> {
    return this.habits.findOne({ _id: habitId, userId }).exec() as Promise<HabitDocument | null>;
  }

  findActiveHabits(userId: string): Promise<HabitDocument[]> {
    return this.habits.find({ userId, isArchived: false }).exec() as Promise<HabitDocument[]>;
  }

  createOrFind(userId: string, habitId: string, completedDate: string): Promise<HabitLogDocument | null> {
    return this.model
      .findOneAndUpdate(
        { userId, habitId, completedDate },
        { $setOnInsert: { userId, habitId, completedDate, notes: '' } },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      )
      .exec() as Promise<HabitLogDocument | null>;
  }

  remove(userId: string, habitId: string, completedDate: string): Promise<HabitLogDocument | null> {
    return this.model.findOneAndDelete({ userId, habitId, completedDate }).exec() as Promise<HabitLogDocument | null>;
  }

  findToday(userId: string, today: string): Promise<HabitLogDocument[]> {
    return this.model.find({ userId, completedDate: today }).exec() as Promise<HabitLogDocument[]>;
  }

  findRange(userId: string, start: string, end: string): Promise<HabitLogDocument[]> {
    return this.model
      .find({ userId, completedDate: { $gte: start, $lte: end } })
      .exec() as Promise<HabitLogDocument[]>;
  }

  findForHabit(userId: string, habitId: string): Promise<HabitLogDocument[]> {
    return this.model
      .find({ userId, habitId })
      .sort({ completedDate: -1 })
      .exec() as Promise<HabitLogDocument[]>;
  }

  async deleteForHabit(userId: string, habitId: string): Promise<void> {
    await this.model.deleteMany({ userId, habitId }).exec();
  }
}
