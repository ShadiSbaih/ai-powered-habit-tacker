export const HABIT_CATEGORIES = [
  "Health",
  "Fitness",
  "Learning",
  "Mindfulness",
  "Productivity",
  "Social",
  "Finance",
  "Creative",
  "Other",
] as const;

export const HABIT_FREQUENCIES = ["daily", "weekly"] as const;

export type HabitCategory = (typeof HABIT_CATEGORIES)[number];
export type HabitFrequency = (typeof HABIT_FREQUENCIES)[number];
export type DateKey = `${number}-${number}-${number}`;
export type ISODateString = string;

export interface User {
  _id: string;
  name: string;
  email: string;
  avatar: string;
  morningMotivation: boolean;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface Habit {
  _id: string;
  userId: string;
  name: string;
  description: string;
  category: HabitCategory;
  frequency: HabitFrequency;
  targetDays: number;
  color: string;
  icon: string;
  isArchived: boolean;
  order: number;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface HabitLog {
  _id: string;
  userId: string;
  habitId: string;
  completedDate: DateKey;
  notes: string;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface HeatmapDay {
  date: DateKey;
  count: number;
}

export interface HabitSummary {
  habitId: string;
  name: string;
  icon: string;
  color: string;
  category: HabitCategory;
  completions30d: number;
  currentStreak: number;
  longestStreak: number;
}

export interface AllHabitStats {
  perHabit: HabitSummary[];
  days: DateKey[];
}

export interface HabitStats {
  habit: Habit;
  totalCompletions: number;
  currentStreak: number;
  longestStreak: number;
  completionRate: number;
  monthly: Record<string, number>;
}

export interface HabitSuggestion {
  name: string;
  description: string;
  frequency: HabitFrequency;
  category: HabitCategory;
  icon: string;
  reason: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface UpdateProfileRequest {
  name?: string;
  morningMotivation?: boolean;
}

export interface CreateHabitRequest {
  name: string;
  description?: string;
  category?: HabitCategory;
  frequency?: HabitFrequency;
  targetDays?: number;
  color?: string;
  icon?: string;
}

export type UpdateHabitRequest = Partial<CreateHabitRequest> & {
  order?: number;
};

export interface ReorderHabitsRequest {
  order: string[];
}

export interface HabitLogRequest {
  habitId: string;
  date?: DateKey;
  notes?: string;
}

export interface RangeQuery {
  start: DateKey;
  end: DateKey;
}

export interface SuggestHabitsRequest {
  goals?: string;
  productiveTime?: string;
  struggles?: string;
}

export interface RecoveryPlanRequest {
  habitId: string;
}

export interface ChatRequest {
  question: string;
}

export interface ContentResponse {
  content: string;
}

export interface SuggestionsResponse {
  suggestions: HabitSuggestion[];
}

export interface ApiMessage {
  message: string;
}
