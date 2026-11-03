import { Injectable, NotFoundException } from '@nestjs/common';
import type {
  ContentResponse,
  HabitSuggestion,
  SuggestionsResponse,
} from '@habit-tracker/contracts';
import { calculateStreak, lastUtcDays, utcTodayKey } from '../common/date/date.utils';
import { HabitsRepository } from '../habits/habits.repository';
import { LogsRepository } from '../logs/logs.repository';
import { AIInsightsRepository } from './ai-insights.repository';
import { ChatDto } from './dto/chat.dto';
import { RecoveryPlanDto } from './dto/recovery-plan.dto';
import { SuggestHabitsDto } from './dto/suggest-habits.dto';
import { GeminiService, SYSTEM_PROMPTS } from './gemini.service';

const FALLBACK_SUGGESTIONS: HabitSuggestion[] = [
  {
    name: '10-minute morning walk',
    description: 'Start the day with light movement and fresh air.',
    frequency: 'daily',
    category: 'Fitness',
    icon: '🚶',
    reason: 'Low-friction way to build consistency early in the day.',
  },
  {
    name: 'Read 5 pages',
    description: 'Short daily reading to build a learning routine.',
    frequency: 'daily',
    category: 'Learning',
    icon: '📚',
    reason: 'Compounds into significant knowledge over weeks.',
  },
  {
    name: '2 minutes of mindful breathing',
    description: 'Pause and breathe to reset focus and reduce stress.',
    frequency: 'daily',
    category: 'Mindfulness',
    icon: '🧘',
    reason: 'Tiny anchor habit that fits any schedule.',
  },
];

@Injectable()
export class AIService {
  constructor(
    private readonly gemini: GeminiService,
    private readonly habitsRepository: HabitsRepository,
    private readonly logsRepository: LogsRepository,
    private readonly insightsRepository: AIInsightsRepository,
  ) {}

  async weeklyReport(userId: string): Promise<ContentResponse> {
    const habits = await this.habitsRepository.findForUser(userId);
    const days = lastUtcDays(7);
    if (habits.length === 0) {
      return {
        content: "You don't have any active habits yet. Create your first habit to start tracking – I'll generate a weekly report once you have some data.",
      };
    }

    const logs = await this.logsRepository.findRange(userId, days[0], days[6]);
    const perHabit = habits.map((habit) => ({
      habit,
      completed: logs.filter((log) => log.habitId.toString() === habit._id.toString()).length,
    }));
    const userMessage = `Here is the user's habit data for the past 7 days (${days[0]} to ${days[6]}):\n\n${perHabit
      .map(({ habit, completed }) => `- ${habit.name} (${habit.category}, ${habit.frequency}): completed ${completed} of the past 7 days, target ${habit.targetDays}/week`)
      .join('\n')}\n\nPlease write the personalised weekly report now.`;
    const { content } = await this.gemini.chatCompletion({
      system: SYSTEM_PROMPTS.weekly,
      user: userMessage,
    });
    await this.insightsRepository.create(userId, 'weekly', content);
    return { content };
  }

  async suggestHabits(userId: string, input: SuggestHabitsDto): Promise<SuggestionsResponse> {
    const userMessage = `User goals: ${input.goals || 'not provided'}\nMost productive time: ${input.productiveTime || 'not provided'}\nPast struggles: ${input.struggles || 'not provided'}\n\nSuggest 3 personalised habits now. Return JSON only.`;
    const { content } = await this.gemini.chatCompletion({
      system: SYSTEM_PROMPTS.suggestion,
      user: userMessage,
    });

    let suggestions: HabitSuggestion[] | undefined;
    try {
      const parsed = JSON.parse(content.replace(/```json|```/g, '').trim()) as {
        suggestions?: HabitSuggestion[];
      };
      suggestions = Array.isArray(parsed.suggestions) ? parsed.suggestions : [];
    } catch {
      // Invalid or malformed Gemini JSON falls back to the built-in suggestions.
    }
    if (!suggestions?.length) suggestions = FALLBACK_SUGGESTIONS;

    await this.insightsRepository.create(userId, 'suggestion', JSON.stringify(suggestions), {
      goals: input.goals,
      productiveTime: input.productiveTime,
      struggles: input.struggles,
    });
    return { suggestions };
  }

  async recoveryPlan(userId: string, input: RecoveryPlanDto): Promise<ContentResponse> {
    const habit = await this.habitsRepository.findOwned(input.habitId, userId);
    if (!habit) throw new NotFoundException('Habit not found');
    const logs = await this.logsRepository.findForHabit(userId, input.habitId);
    const { current, longest } = calculateStreak(logs.map((log) => log.completedDate));
    const userMessage = `Habit: ${habit.name} (${habit.category}).\nDescription: ${habit.description || 'none'}.\nCurrent streak: ${current} days. Longest ever: ${longest} days. The user just broke a streak. Write a warm, actionable 3-day recovery plan.`;
    const { content } = await this.gemini.chatCompletion({
      system: SYSTEM_PROMPTS.recovery,
      user: userMessage,
    });
    await this.insightsRepository.create(userId, 'recovery', content, {
      habitId: input.habitId,
    });
    return { content };
  }

  async chat(userId: string, input: ChatDto): Promise<ContentResponse> {
    const habits = await this.habitsRepository.findForUser(userId);
    const days = lastUtcDays(30);
    const logs = await this.logsRepository.findRange(userId, days[0], days[29]);
    const context = habits
      .map((habit) => {
        const habitLogs = logs.filter((log) => log.habitId.toString() === habit._id.toString());
        const byDay = [0, 0, 0, 0, 0, 0, 0];
        for (const log of habitLogs) {
          const weekday = new Date(`${log.completedDate}T00:00:00.000Z`).getUTCDay();
          byDay[weekday] += 1;
        }
        return `${habit.name} (${habit.category}): ${habitLogs.length}/30 in last 30 days, by weekday [Sun,Mon,Tue,Wed,Thu,Fri,Sat]: ${JSON.stringify(byDay)}`;
      })
      .join('\n');
    const userMessage = `User question: "${input.question}"\n\nUser data (last 30 days):\n${context}\n\nAnswer now.`;
    const { content } = await this.gemini.chatCompletion({
      system: SYSTEM_PROMPTS.chat,
      user: userMessage,
    });
    await this.insightsRepository.create(userId, 'chat', content, {
      question: input.question,
    });
    return { content };
  }

  async morning(userId: string): Promise<ContentResponse> {
    const habits = await this.habitsRepository.findForUser(userId);
    if (habits.length === 0) {
      return { content: "Good morning! Add your first habit today and let's get the momentum started." };
    }

    const days = lastUtcDays(30);
    const logs = await this.logsRepository.findRange(userId, days[0], days[29]);
    const context = habits
      .map((habit) => {
        const dates = logs
          .filter((log) => log.habitId.toString() === habit._id.toString())
          .map((log) => log.completedDate);
        return `${habit.name}: current streak ${calculateStreak(dates).current}`;
      })
      .join('\n');
    const today = utcTodayKey();
    const done = logs.filter((log) => log.completedDate === today).length;
    const userMessage = `Today's habits and streaks:\n${context}\n\nDone today: ${done}/${habits.length}. Write the morning motivation now.`;
    const { content } = await this.gemini.chatCompletion({
      system: SYSTEM_PROMPTS.morning,
      user: userMessage,
      temperature: 0.8,
    });
    await this.insightsRepository.create(userId, 'morning', content);
    return { content };
  }
}
