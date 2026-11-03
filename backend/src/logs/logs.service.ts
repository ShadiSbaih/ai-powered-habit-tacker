import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type {
  AllHabitStats,
  DateKey,
  HabitStats,
  HeatmapDay,
} from '@habit-tracker/contracts';
import {
  calculateStreak,
  dateKeyDistance,
  isDateKey,
  lastUtcDays,
  utcTodayKey,
} from '../common/date/date.utils';
import { LogsRepository } from './logs.repository';

@Injectable()
export class LogsService {
  constructor(private readonly logsRepository: LogsRepository) {}

  async markComplete(userId: string, habitId: string, date?: string) {
    const habit = await this.logsRepository.findOwnedHabit(userId, habitId);
    if (!habit) throw new NotFoundException('Habit not found');

    const completedDate = date ?? utcTodayKey();
    if (!isDateKey(completedDate)) throw new BadRequestException('date must be a valid YYYY-MM-DD date');
    const log = await this.logsRepository.createOrFind(userId, habitId, completedDate);
    if (!log) throw new NotFoundException('Unable to create habit log');
    return log;
  }

  async unmarkComplete(userId: string, habitId: string, date?: string) {
    const completedDate = date ?? utcTodayKey();
    if (!isDateKey(completedDate)) throw new BadRequestException('date must be a valid YYYY-MM-DD date');
    await this.logsRepository.remove(userId, habitId, completedDate);
    return { message: 'Unmarked' };
  }

  getToday(userId: string) {
    return this.logsRepository.findToday(userId, utcTodayKey());
  }

  getRange(userId: string, start: string, end: string) {
    if (!isDateKey(start) || !isDateKey(end)) {
      throw new BadRequestException('start and end must be valid YYYY-MM-DD dates');
    }
    return this.logsRepository.findRange(userId, start, end);
  }

  async getHeatmap(userId: string): Promise<HeatmapDay[]> {
    const days = lastUtcDays(90);
    const logs = await this.logsRepository.findRange(userId, days[0], days[days.length - 1]);
    const counts = new Map<string, number>(days.map((day) => [day, 0]));
    for (const log of logs) counts.set(log.completedDate, (counts.get(log.completedDate) ?? 0) + 1);
    return days.map((date) => ({ date, count: counts.get(date) ?? 0 }));
  }

  async getHabitStats(userId: string, habitId: string): Promise<HabitStats> {
    const habit = await this.logsRepository.findOwnedHabit(userId, habitId);
    if (!habit) throw new NotFoundException('Habit not found');
    const logs = await this.logsRepository.findForHabit(userId, habitId);
    const { current, longest } = calculateStreak(logs.map((log) => log.completedDate));
    const createdKey = habit.createdAt.toISOString().slice(0, 10);
    const today = utcTodayKey();
    const totalDays = Math.max(1, dateKeyDistance(today, createdKey) + 1);
    const monthly: Record<string, number> = {};
    for (const log of logs) {
      const month = log.completedDate.slice(0, 7);
      monthly[month] = (monthly[month] ?? 0) + 1;
    }
    return {
      habit,
      totalCompletions: logs.length,
      currentStreak: current,
      longestStreak: longest,
      completionRate: Math.round((logs.length / totalDays) * 100),
      monthly,
    } as unknown as HabitStats;
  }

  async getAllStats(userId: string): Promise<AllHabitStats> {
    const habits = await this.logsRepository.findActiveHabits(userId);
    const days = lastUtcDays(30);
    const logs = await this.logsRepository.findRange(userId, days[0], days[days.length - 1]);
    const perHabit = habits.map((habit) => {
      const habitLogs = logs.filter((log) => log.habitId.toString() === habit._id.toString());
      const { current, longest } = calculateStreak(habitLogs.map((log) => log.completedDate));
      return {
        habitId: habit._id.toString(),
        name: habit.name,
        icon: habit.icon,
        color: habit.color,
        category: habit.category,
        completions30d: habitLogs.length,
        currentStreak: current,
        longestStreak: longest,
      };
    });
    return { perHabit, days: days as DateKey[] };
  }
}
