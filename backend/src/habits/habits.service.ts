import { Injectable, NotFoundException } from '@nestjs/common';
import { Types } from 'mongoose';
import { Habit } from '../database/schemas/habit.schema';
import { HabitsRepository } from './habits.repository';
import { LogsRepository } from '../logs/logs.repository';
import { CreateHabitDto } from './dto/create-habit.dto';
import { UpdateHabitDto } from './dto/update-habit.dto';

@Injectable()
export class HabitsService {
  constructor(
    private readonly habitsRepository: HabitsRepository,
    private readonly logsRepository: LogsRepository,
  ) {}

  findForUser(userId: string, includeArchived: boolean) {
    return this.habitsRepository.findForUser(userId, includeArchived);
  }

  async create(userId: string, input: CreateHabitDto) {
    const order = await this.habitsRepository.countForUser(userId);
    return this.habitsRepository.create({
      ...input,
      userId: new Types.ObjectId(userId),
      order,
    } as Partial<Habit>);
  }

  async update(userId: string, id: string, input: UpdateHabitDto) {
    const habit = await this.habitsRepository.findOwned(id, userId);
    if (!habit) throw new NotFoundException('Habit not found');
    Object.assign(habit, input);
    return this.habitsRepository.save(habit);
  }

  async remove(userId: string, id: string) {
    const habit = await this.habitsRepository.findOwned(id, userId);
    if (!habit) throw new NotFoundException('Habit not found');
    await this.logsRepository.deleteForHabit(userId, id);
    await this.habitsRepository.removeOwned(id, userId);
    return { message: 'Habit deleted' };
  }

  async toggleArchive(userId: string, id: string) {
    const habit = await this.habitsRepository.findOwned(id, userId);
    if (!habit) throw new NotFoundException('Habit not found');
    habit.isArchived = !habit.isArchived;
    return this.habitsRepository.save(habit);
  }

  async reorder(userId: string, ids: string[]) {
    await Promise.all(ids.map((id, order) => this.habitsRepository.setOrder(id, userId, order)));
    return { message: 'Reordered' };
  }
}
