import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Habit, HabitDocument } from '../database/schemas/habit.schema';

@Injectable()
export class HabitsRepository {
  constructor(@InjectModel(Habit.name) private readonly model: Model<Habit>) {}

  findForUser(userId: string, includeArchived = false): Promise<HabitDocument[]> {
    const filter: Record<string, unknown> = { userId };
    if (!includeArchived) filter.isArchived = false;
    return this.model.find(filter).sort({ order: 1, createdAt: 1 }).exec() as Promise<HabitDocument[]>;
  }

  findOwned(id: string, userId: string): Promise<HabitDocument | null> {
    return this.model.findOne({ _id: id, userId }).exec() as Promise<HabitDocument | null>;
  }

  create(input: Partial<Habit>): Promise<HabitDocument> {
    return this.model.create(input) as Promise<HabitDocument>;
  }

  save(document: HabitDocument): Promise<HabitDocument> {
    return document.save();
  }

  removeOwned(id: string, userId: string): Promise<HabitDocument | null> {
    return this.model.findOneAndDelete({ _id: id, userId }).exec() as Promise<HabitDocument | null>;
  }

  countForUser(userId: string): Promise<number> {
    return this.model.countDocuments({ userId }).exec();
  }

  async setOrder(id: string, userId: string, order: number): Promise<void> {
    await this.model.updateOne({ _id: id, userId }, { $set: { order } }).exec();
  }
}
