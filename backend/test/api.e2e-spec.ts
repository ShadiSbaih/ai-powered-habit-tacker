import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, type TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { Types } from 'mongoose';
import type { Habit, HabitLog, User } from '@habit-tracker/contracts';
import request from 'supertest';
import { AuthController } from '../src/auth/auth.controller';
import { AuthService } from '../src/auth/auth.service';
import { JwtAuthGuard } from '../src/common/auth/jwt-auth.guard';
import { HttpExceptionFilter } from '../src/common/filters/http-exception.filter';
import { AIController } from '../src/ai/ai.controller';
import { AIService } from '../src/ai/ai.service';
import { AIInsightsRepository } from '../src/ai/ai-insights.repository';
import { GeminiService } from '../src/ai/gemini.service';
import { HabitsController } from '../src/habits/habits.controller';
import { HabitsRepository } from '../src/habits/habits.repository';
import { HabitsService } from '../src/habits/habits.service';
import { HealthController } from '../src/health/health.controller';
import { LogsController } from '../src/logs/logs.controller';
import { LogsRepository } from '../src/logs/logs.repository';
import { LogsService } from '../src/logs/logs.service';
import { UsersRepository } from '../src/users/users.repository';
import { addUtcDays, lastUtcDays, utcTodayKey } from '../src/common/date/date.utils';

const TEST_SECRET = 'test-jwt-secret-long-enough-for-testing';
const now = () => new Date();
const objectId = () => new Types.ObjectId().toHexString();

type DateDocument<T> = Omit<T, 'createdAt' | 'updatedAt'> & {
  createdAt: Date;
  updatedAt: Date;
};

type TestUser = DateDocument<User> & {
  password: string;
};
type TestHabit = DateDocument<Habit>;
type TestLog = DateDocument<HabitLog>;

describe('Habit Tracker HTTP API', () => {
  let app: import('@nestjs/common').INestApplication;
  let moduleRef: TestingModule;
  let tokenA: string;
  let tokenB: string;
  let userA: TestUser;
  let habits: TestHabit[];
  let logs: TestLog[];
  let insights: Array<{ userId: string; type: string; content: string; meta: Record<string, unknown> }>;
  let gemini: { chatCompletion: jest.Mock };

  const users: TestUser[] = [];

  beforeEach(async () => {
    users.splice(0, users.length);
    habits = [];
    logs = [];
    insights = [];
    gemini = {
      chatCompletion: jest.fn(async () => ({ ok: true, content: 'Mocked Gemini response.' })),
    };

    const usersRepository = {
      findByEmail: async (email: string) => users.find((user) => user.email === email) ?? null,
      findById: async (id: string) => users.find((user) => user._id === id) ?? null,
      create: async (input: Partial<TestUser>) => {
        const user: TestUser = {
          _id: objectId(),
          name: input.name ?? '',
          email: input.email ?? '',
          password: input.password ?? '',
          avatar: input.avatar ?? '',
          morningMotivation: input.morningMotivation ?? false,
          createdAt: now(),
          updatedAt: now(),
        };
        users.push(user);
        return user;
      },
      updateProfile: async (id: string, update: Partial<TestUser>) => {
        const user = users.find((candidate) => candidate._id === id);
        if (!user) return null;
        Object.assign(user, update, { updatedAt: now() });
        return user;
      },
    };

    const habitsRepository = {
      findForUser: async (userId: string, includeArchived = false) =>
        habits.filter((habit) => habit.userId === userId && (includeArchived || !habit.isArchived)),
      findOwned: async (id: string, userId: string) =>
        habits.find((habit) => habit._id === id && habit.userId === userId) ?? null,
      create: async (input: Partial<Habit>) => {
        const habit: TestHabit = {
          _id: objectId(),
          userId: input.userId?.toString() ?? '',
          name: input.name ?? '',
          description: input.description ?? '',
          category: input.category ?? 'Other',
          frequency: input.frequency ?? 'daily',
          targetDays: input.targetDays ?? 7,
          color: input.color ?? '#6366f1',
          icon: input.icon ?? '✨',
          isArchived: input.isArchived ?? false,
          order: input.order ?? 0,
          createdAt: now(),
          updatedAt: now(),
        };
        habits.push(habit);
        return habit;
      },
      save: async (habit: TestHabit) => {
        habit.updatedAt = now();
        return habit;
      },
      removeOwned: async (id: string, userId: string) => {
        const index = habits.findIndex((habit) => habit._id === id && habit.userId === userId);
        if (index < 0) return null;
        return habits.splice(index, 1)[0];
      },
      countForUser: async (userId: string) => habits.filter((habit) => habit.userId === userId).length,
      setOrder: async (id: string, userId: string, order: number) => {
        const habit = habits.find((candidate) => candidate._id === id && candidate.userId === userId);
        if (habit) habit.order = order;
      },
    };

    const logsRepository = {
      findOwnedHabit: async (userId: string, habitId: string) =>
        habits.find((habit) => habit.userId === userId && habit._id === habitId) ?? null,
      findActiveHabits: async (userId: string) =>
        habits.filter((habit) => habit.userId === userId && !habit.isArchived),
      createOrFind: async (userId: string, habitId: string, completedDate: string) => {
        let log = logs.find((item) => item.userId === userId && item.habitId === habitId && item.completedDate === completedDate);
        if (!log) {
          log = {
            _id: objectId(),
            userId,
            habitId,
            completedDate: completedDate as HabitLog['completedDate'],
            notes: '',
            createdAt: now(),
            updatedAt: now(),
          };
          logs.push(log);
        }
        return log;
      },
      remove: async (userId: string, habitId: string, completedDate: string) => {
        const index = logs.findIndex((item) => item.userId === userId && item.habitId === habitId && item.completedDate === completedDate);
        return index < 0 ? null : logs.splice(index, 1)[0];
      },
      findToday: async (userId: string, today: string) =>
        logs.filter((log) => log.userId === userId && log.completedDate === today),
      findRange: async (userId: string, start: string, end: string) =>
        logs.filter((log) => log.userId === userId && log.completedDate >= start && log.completedDate <= end),
      findForHabit: async (userId: string, habitId: string) =>
        logs.filter((log) => log.userId === userId && log.habitId === habitId).sort((a, b) => b.completedDate.localeCompare(a.completedDate)),
      deleteForHabit: async (userId: string, habitId: string) => {
        for (let index = logs.length - 1; index >= 0; index -= 1) {
          if (logs[index].userId === userId && logs[index].habitId === habitId) logs.splice(index, 1);
        }
      },
    };

    const insightsRepository = {
      create: async (userId: string, type: string, content: string, meta: Record<string, unknown> = {}) => {
        const insight = { userId, type, content, meta };
        insights.push(insight);
        return insight;
      },
    };
    const configService = {
      get: (key: string, fallback?: string) => key === 'JWT_EXPIRES_IN' ? '30d' : fallback,
      getOrThrow: (key: string) => key === 'JWT_SECRET' ? TEST_SECRET : undefined,
    };
    const jwtService = new JwtService({ secret: TEST_SECRET });

    moduleRef = await Test.createTestingModule({
      controllers: [AuthController, HabitsController, LogsController, AIController, HealthController],
      providers: [
        AuthService,
        HabitsService,
        LogsService,
        AIService,
        JwtAuthGuard,
        { provide: UsersRepository, useValue: usersRepository },
        { provide: HabitsRepository, useValue: habitsRepository },
        { provide: LogsRepository, useValue: logsRepository },
        { provide: AIInsightsRepository, useValue: insightsRepository },
        { provide: GeminiService, useValue: gemini },
        { provide: JwtService, useValue: jwtService },
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    app.useGlobalFilters(new HttpExceptionFilter());
    await app.init();

    const registerA = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({ name: 'Alex', email: 'alex@example.com', password: 'password123' })
      .expect(201);
    tokenA = registerA.body.token as string;
    userA = registerA.body.user as TestUser;
    const registerB = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({ name: 'Sam', email: 'sam@example.com', password: 'password123' })
      .expect(201);
    tokenB = registerB.body.token as string;
  });

  afterEach(async () => {
    await app.close();
    await moduleRef.close();
  });

  it('keeps public health and protects authenticated routes', async () => {
    await request(app.getHttpServer())
      .get('/api/health')
      .expect(200)
      .expect(({ body }) => expect(body.status).toBe('ok'));

    await request(app.getHttpServer()).get('/api/habits').expect(401);
    await request(app.getHttpServer())
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${tokenA}`)
      .expect(200)
      .expect(({ body }) => {
        expect(body.user.email).toBe('alex@example.com');
        expect(body.user.password).toBeUndefined();
      });
  });

  it('preserves login and profile-update response shapes', async () => {
    const login = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'alex@example.com', password: 'password123' })
      .expect(200);
    expect(login.body.user._id).toBe(userA._id);
    expect(login.body.token).toEqual(expect.any(String));

    const profile = await request(app.getHttpServer())
      .put('/api/auth/profile')
      .set('Authorization', `Bearer ${login.body.token as string}`)
      .send({ name: 'Alex R.', morningMotivation: true })
      .expect(200);
    expect(profile.body).toEqual({
      user: expect.objectContaining({
        _id: userA._id,
        name: 'Alex R.',
        avatar: 'A',
        morningMotivation: true,
      }),
    });
  });

  it('validates request DTOs and keeps habits scoped to the owner', async () => {
    await request(app.getHttpServer())
      .post('/api/habits')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ name: '   ' })
      .expect(400);

    const created = await request(app.getHttpServer())
      .post('/api/habits')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ name: 'Read', category: 'Learning' })
      .expect(201);

    await request(app.getHttpServer())
      .get('/api/habits')
      .set('Authorization', `Bearer ${tokenB}`)
      .expect(200)
      .expect(({ body }) => expect(body).toHaveLength(0));

    await request(app.getHttpServer())
      .put(`/api/habits/${created.body._id}`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ name: 'Changed' })
      .expect(404);
  });

  it('makes check-ins idempotent and returns the UTC 90-day heatmap', async () => {
    const created = await request(app.getHttpServer())
      .post('/api/habits')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ name: 'Walk' })
      .expect(201);
    const completedDate = utcTodayKey();

    const first = await request(app.getHttpServer())
      .post('/api/logs')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ habitId: created.body._id, date: completedDate })
      .expect(201);
    const second = await request(app.getHttpServer())
      .post('/api/logs')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ habitId: created.body._id, date: completedDate })
      .expect(201);

    expect(first.body._id).toBe(second.body._id);
    expect(logs).toHaveLength(1);

    const expectedDays = lastUtcDays(90);
    const heatmap = await request(app.getHttpServer())
      .get('/api/logs/heatmap')
      .set('Authorization', `Bearer ${tokenA}`)
      .expect(200);
    expect(heatmap.body).toHaveLength(90);
    expect(heatmap.body[0].date).toBe(expectedDays[0]);
    expect(heatmap.body[89]).toEqual({ date: completedDate, count: 1 });
  });

  it('uses UTC dates for log ranges, today results, and streak statistics', async () => {
    const created = await request(app.getHttpServer())
      .post('/api/habits')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ name: 'Stretch' })
      .expect(201);
    const today = utcTodayKey();
    const yesterday = addUtcDays(today, -1);

    await request(app.getHttpServer())
      .post('/api/logs')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ habitId: created.body._id, date: yesterday })
      .expect(201);
    await request(app.getHttpServer())
      .post('/api/logs')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ habitId: created.body._id, date: today })
      .expect(201);

    const range = await request(app.getHttpServer())
      .get('/api/logs/range')
      .query({ start: yesterday, end: today })
      .set('Authorization', `Bearer ${tokenA}`)
      .expect(200);
    expect(range.body).toHaveLength(2);
    expect(range.body.map((log: HabitLog) => log.completedDate).sort()).toEqual([yesterday, today]);

    const todayLogs = await request(app.getHttpServer())
      .get('/api/logs/today')
      .set('Authorization', `Bearer ${tokenA}`)
      .expect(200);
    expect(todayLogs.body).toHaveLength(1);
    expect(todayLogs.body[0].completedDate).toBe(today);

    const stats = await request(app.getHttpServer())
      .get(`/api/logs/stats/${created.body._id}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .expect(200);
    expect(stats.body.currentStreak).toBe(2);
    expect(stats.body.longestStreak).toBe(2);
    expect(stats.body.totalCompletions).toBe(2);

    await request(app.getHttpServer())
      .get('/api/logs/range')
      .query({ start: '2025-02-30', end: today })
      .set('Authorization', `Bearer ${tokenA}`)
      .expect(400);
  });

  it('returns analytics and routes AI calls through the mocked Gemini provider', async () => {
    const created = await request(app.getHttpServer())
      .post('/api/habits')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ name: 'Journal', category: 'Mindfulness' })
      .expect(201);
    await request(app.getHttpServer())
      .post('/api/logs')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ habitId: created.body._id, date: utcTodayKey() })
      .expect(201);

    const stats = await request(app.getHttpServer())
      .get('/api/logs/stats')
      .set('Authorization', `Bearer ${tokenA}`)
      .expect(200);
    expect(stats.body.perHabit[0].name).toBe('Journal');

    const chat = await request(app.getHttpServer())
      .post('/api/ai/chat')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ question: 'What did I complete today?' })
      .expect(200);
    expect(chat.body.content).toBe('Mocked Gemini response.');
    expect(gemini.chatCompletion).toHaveBeenCalledTimes(1);
    expect(insights).toEqual(expect.arrayContaining([
      expect.objectContaining({ userId: userA._id, type: 'chat' }),
    ]));
  });

  it('uses the legacy suggestion fallback when Gemini output is not JSON', async () => {
    gemini.chatCompletion.mockResolvedValueOnce({ ok: false, content: 'Unavailable' });
    const response = await request(app.getHttpServer())
      .post('/api/ai/suggest-habits')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ goals: 'More focus' })
      .expect(200);
    expect(response.body.suggestions).toHaveLength(3);
    expect(insights.at(-1)?.type).toBe('suggestion');
  });
});
