export type FrequencyType = 'daily' | 'weekdays' | 'times_per_week' | 'times_per_month' | 'custom';
export type GoalType = 'boolean' | 'numeric' | 'duration';
export type DifficultyLevel = 'easy' | 'medium' | 'hard' | 'legendary';
export type PriorityLevel = 'low' | 'medium' | 'high';
export type MoodScore = 1 | 2 | 3 | 4 | 5; // 1: 😞, 2: 😕, 3: 😐, 4: 🙂, 5: 😄
export type EnergyLevel = 'low' | 'medium' | 'high';
export type ThemeMode = 'light' | 'dark' | 'system';
export type ActiveTab = 'dashboard' | 'habits' | 'calendar' | 'analytics' | 'goals' | 'journal' | 'achievements' | 'insights' | 'weekly-review' | 'settings';

export interface Habit {
  id: string;
  name: string;
  description?: string;
  icon: string;
  color: string;
  categoryId: string;
  frequencyType: FrequencyType;
  frequencyDays?: number[]; // 0=Sun, 1=Mon, ..., 6=Sat
  frequencyTimes?: number;  // e.g. 3 times per week
  goalType: GoalType;
  targetValue: number;      // e.g. 1 for boolean, 8 for glasses, 30 for minutes
  unit?: string;            // 'glasses', 'minutes', 'pages', 'reps', 'km'
  reminders: string[];      // ['07:30', '20:00']
  remindersEnabled: boolean;
  difficulty: DifficultyLevel;
  priority: PriorityLevel;
  habitStackTrigger?: string; // e.g. "After morning coffee"
  skipDaysAllowed: number;
  gracePeriodDays: number;   // Streak forgiveness days (e.g. 1 day)
  notes?: string;
  startDate: string;        // YYYY-MM-DD
  endDate?: string;          // YYYY-MM-DD
  isArchived: boolean;
  isPaused: boolean;
  isPinned: boolean;
  orderIndex: number;
  createdAt: string;
}

export interface HabitCompletion {
  id: string;
  habitId: string;
  date: string;              // YYYY-MM-DD
  completed: boolean;
  value: number;             // e.g. 8 glasses or 1 for boolean
  durationMinutes?: number;  // For duration habits
  completedAt: string;       // ISO timestamp
  notes?: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  isDefault?: boolean;
}

export interface JournalEntry {
  id: string;
  date: string;              // YYYY-MM-DD
  mood: MoodScore;
  energy: EnergyLevel;
  notes: string;
  wins?: string;
  challenges?: string;
  createdAt: string;
}

export interface Goal {
  id: string;
  title: string;
  description?: string;
  targetNumber: number;
  currentNumber: number;
  unit: string;
  deadline: string;          // YYYY-MM-DD
  linkedHabitId?: string;
  categoryId?: string;
  completed: boolean;
  createdAt: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'streak' | 'perfection' | 'total' | 'mastery';
  threshold: number;
  unlockedAt: string | null;
  progress: number;
  maxProgress: number;
  xpReward: number;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'streak_warning' | 'achievement' | 'reminder' | 'weekly_review' | 'goal' | 'system';
  read: boolean;
  timestamp: string;
  actionUrl?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  bio: string;
  timezone: string;
  level: number;
  xp: number;
  xpToNextLevel: number;
  totalXp: number;
  joinedDate: string;
  hasCompletedOnboarding: boolean;
}

export interface UserSettings {
  theme: ThemeMode;
  weekStartsOn: 'monday' | 'sunday';
  dateFormat: 'YYYY-MM-DD' | 'MM/DD/YYYY' | 'DD/MM/YYYY';
  soundEnabled: boolean;
  notificationsEnabled: boolean;
  gamificationEnabled: boolean;
  activeWidgets: string[];
  widgetOrder: string[];
}

export interface SmartInsight {
  id: string;
  title: string;
  description: string;
  type: 'positive' | 'warning' | 'trend' | 'synergy';
  category: string;
  metric?: string;
  actionPrompt?: string;
}

export interface WeeklyReviewReport {
  weekNumber: number;
  year: number;
  startDate: string;
  endDate: string;
  totalCompletions: number;
  completionRate: number;
  bestStreak: number;
  missedCount: number;
  moodAverage: number;
  mostConsistentHabitName: string;
  weakestHabitName: string;
  letterGrade: 'A+' | 'A' | 'B' | 'C' | 'D';
  aiSummary: string;
  aiRecommendations: string[];
}
