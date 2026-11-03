import 'dotenv/config';
import * as bcrypt from 'bcryptjs';
import mongoose, { type HydratedDocument } from 'mongoose';
import type { HabitCategory, HabitFrequency } from '@habit-tracker/contracts';
import { addUtcDays, utcTodayKey } from '../src/common/date/date.utils';
import { AIInsight, AIInsightSchema } from '../src/database/schemas/ai-insight.schema';
import { Habit, HabitSchema } from '../src/database/schemas/habit.schema';
import { HabitLog, HabitLogSchema } from '../src/database/schemas/habit-log.schema';
import { User, UserSchema, type UserDocument } from '../src/database/schemas/user.schema';

const EMAIL = 'alex@timetoprogram.com';
const PASSWORD = 'password123';
const NAME = 'Alex Rivera';

interface HabitSeed {
  name: string;
  description: string;
  category: HabitCategory;
  frequency: HabitFrequency;
  targetDays: number;
  color: string;
  icon: string;
  streakProbability: number;
  pattern?: 'weekdays' | 'dropoff';
  brokeAt?: number;
}

const HABITS: HabitSeed[] = [
  { name: 'Drink 2L of water', description: 'Stay hydrated throughout the day.', category: 'Health', frequency: 'daily', targetDays: 7, color: '#0ea5e9', icon: '💧', streakProbability: 0.95 },
  { name: 'Morning run', description: '30-minute run before breakfast.', category: 'Fitness', frequency: 'daily', targetDays: 5, color: '#ef4444', icon: '🏃', streakProbability: 0.7, pattern: 'weekdays', brokeAt: 20 },
  { name: 'Read 20 minutes', description: 'Fiction or non-fiction, no phone.', category: 'Learning', frequency: 'daily', targetDays: 7, color: '#6366f1', icon: '📚', streakProbability: 0.82 },
  { name: 'Meditate', description: '10 minutes of breath-focused meditation.', category: 'Mindfulness', frequency: 'daily', targetDays: 7, color: '#8b5cf6', icon: '🧘', streakProbability: 0.6 },
  { name: 'Journal', description: "Write 3 things I'm grateful for.", category: 'Mindfulness', frequency: 'daily', targetDays: 5, color: '#ec4899', icon: '✏️', streakProbability: 0.75, pattern: 'dropoff' },
  { name: 'Strength training', description: 'Push/pull/legs split.', category: 'Fitness', frequency: 'weekly', targetDays: 3, color: '#f59e0b', icon: '💪', streakProbability: 0.55, pattern: 'weekdays' },
  { name: 'No phone after 10pm', description: 'Leave phone outside the bedroom.', category: 'Health', frequency: 'daily', targetDays: 6, color: '#10b981', icon: '😴', streakProbability: 0.65 },
  { name: 'Side project - 1hr', description: 'Ship something small every day.', category: 'Productivity', frequency: 'daily', targetDays: 6, color: '#14b8a6', icon: '🎯', streakProbability: 0.78 },
];

function buildLogs(habit: HabitSeed, totalDays = 90): string[] {
  const today = utcTodayKey();
  const dates: string[] = [];
  for (let offset = 0; offset < totalDays; offset += 1) {
    const completedDate = addUtcDays(today, -offset);
    const weekday = new Date(`${completedDate}T00:00:00.000Z`).getUTCDay();
    let probability = habit.streakProbability;
    if (habit.pattern === 'weekdays' && (weekday === 0 || weekday === 6)) probability *= 0.35;
    if (habit.pattern === 'dropoff' && offset < 14) probability *= 0.25;
    if (habit.brokeAt && offset >= habit.brokeAt - 2 && offset <= habit.brokeAt + 2) continue;

    const seed = Math.sin(offset * 9301 + habit.name.length * 49297) * 233280;
    const random = seed - Math.floor(seed);
    if (random < probability) dates.push(completedDate);
  }
  return dates;
}

async function seed(): Promise<void> {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error('MONGO_URI is required to seed demo data');
  await mongoose.connect(uri);

  const UserModel = mongoose.model<User>(User.name, UserSchema);
  const HabitModel = mongoose.model<Habit>(Habit.name, HabitSchema);
  const HabitLogModel = mongoose.model<HabitLog>(HabitLog.name, HabitLogSchema);
  const InsightModel = mongoose.model<AIInsight>(AIInsight.name, AIInsightSchema);

  try {
    let user = await UserModel.findOne({ email: EMAIL }).select('+password').exec() as UserDocument | null;
    if (user) {
      console.log(`Found existing user ${EMAIL} - clearing their data...`);
      await HabitModel.deleteMany({ userId: user._id });
      await HabitLogModel.deleteMany({ userId: user._id });
      await InsightModel.deleteMany({ userId: user._id });
      user.name = NAME;
      user.avatar = NAME.charAt(0).toUpperCase();
      user.morningMotivation = true;
      user.password = await bcrypt.hash(PASSWORD, 10);
      await user.save();
    } else {
      user = await UserModel.create({
        name: NAME,
        email: EMAIL,
        password: await bcrypt.hash(PASSWORD, 10),
        avatar: NAME.charAt(0).toUpperCase(),
        morningMotivation: true,
      }) as UserDocument;
      console.log(`Created user ${EMAIL}`);
    }

    const createdAt = new Date(`${addUtcDays(utcTodayKey(), -89)}T00:00:00.000Z`);
    const createdHabits: Array<{ habit: HydratedDocument<Habit>; config: HabitSeed }> = [];
    for (const [order, config] of HABITS.entries()) {
      const habit = await HabitModel.create({
        userId: user._id,
        name: config.name,
        description: config.description,
        category: config.category,
        frequency: config.frequency,
        targetDays: config.targetDays,
        color: config.color,
        icon: config.icon,
        order,
        createdAt,
        updatedAt: createdAt,
      });
      habit.createdAt = createdAt;
      habit.updatedAt = createdAt;
      await habit.save({ timestamps: false });
      createdHabits.push({ habit, config });
    }

    let totalLogs = 0;
    for (const { habit, config } of createdHabits) {
      const dates = buildLogs(config);
      const documents = dates.map((completedDate) => ({
        userId: user._id,
        habitId: habit._id,
        completedDate,
      }));
      if (documents.length) {
        await HabitLogModel.insertMany(documents, { ordered: false });
        totalLogs += documents.length;
      }
    }

    const today = utcTodayKey();
    for (const { habit } of createdHabits.slice(0, 4)) {
      await HabitLogModel.updateOne(
        { userId: user._id, habitId: habit._id, completedDate: today },
        { $setOnInsert: { userId: user._id, habitId: habit._id, completedDate: today } },
        { upsert: true },
      );
    }

    console.log('\nSeed complete');
    console.log(`  User:     ${EMAIL}`);
    console.log(`  Password: ${PASSWORD}`);
    console.log(`  Habits:   ${createdHabits.length}`);
    console.log(`  Logs:     ~${totalLogs}`);
  } finally {
    await mongoose.disconnect();
  }
}

void seed().catch((error: unknown) => {
  console.error('Seed failed:', error);
  process.exitCode = 1;
});
