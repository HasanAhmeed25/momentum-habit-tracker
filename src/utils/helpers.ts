import { Category, Achievement, DifficultyLevel } from '../types';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'health', name: 'Health', icon: 'Heart', color: '#10B981', isDefault: true },
  { id: 'fitness', name: 'Fitness', icon: 'Activity', color: '#F43F5E', isDefault: true },
  { id: 'study', name: 'Study & Learning', icon: 'BookOpen', color: '#8B5CF6', isDefault: true },
  { id: 'productivity', name: 'Productivity', icon: 'Zap', color: '#6366F1', isDefault: true },
  { id: 'sleep', name: 'Sleep & Recovery', icon: 'Moon', color: '#0EA5E9', isDefault: true },
  { id: 'mindfulness', name: 'Mindfulness', icon: 'Smile', color: '#EC4899', isDefault: true },
  { id: 'finance', name: 'Finance', icon: 'DollarSign', color: '#F59E0B', isDefault: true },
  { id: 'social', name: 'Social & Family', icon: 'Users', color: '#14B8A6', isDefault: true },
  { id: 'personal', name: 'Personal Growth', icon: 'Compass', color: '#3B82F6', isDefault: true },
];

export const HABIT_COLORS = [
  '#6366F1', // Indigo
  '#8B5CF6', // Violet
  '#EC4899', // Pink
  '#F43F5E', // Rose
  '#F59E0B', // Amber
  '#10B981', // Emerald
  '#06B6D4', // Cyan
  '#0EA5E9', // Sky
  '#3B82F6', // Blue
  '#14B8A6', // Teal
  '#84CC16', // Lime
  '#A855F7', // Purple
];

export const HABIT_ICONS = [
  'CheckCircle2', 'Flame', 'Droplets', 'BookOpen', 'Dumbbell', 
  'Moon', 'Coffee', 'Sunrise', 'Laptop', 'Apple', 
  'HeartPulse', 'Bike', 'Brain', 'Smile', 'DollarSign', 
  'Music', 'PenTool', 'Compass', 'Target', 'Sparkles',
  'Shield', 'Trophy', 'BatteryCharging', 'Footprints', 'Feather'
];

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'streak-3',
    title: 'Spark of Habit',
    description: 'Maintain a 3-day completion streak on any habit',
    icon: 'Flame',
    category: 'streak',
    threshold: 3,
    unlockedAt: null,
    progress: 0,
    maxProgress: 3,
    xpReward: 50,
  },
  {
    id: 'streak-7',
    title: 'Week Warrior',
    description: 'Reach an unbroken 7-day streak',
    icon: 'Zap',
    category: 'streak',
    threshold: 7,
    unlockedAt: null,
    progress: 0,
    maxProgress: 7,
    xpReward: 150,
  },
  {
    id: 'streak-14',
    title: 'Fortnight Champion',
    description: 'Maintain consistency for 14 straight days',
    icon: 'Shield',
    category: 'streak',
    threshold: 14,
    unlockedAt: null,
    progress: 0,
    maxProgress: 14,
    xpReward: 300,
  },
  {
    id: 'streak-30',
    title: 'Consistency Master',
    description: 'Hit the mythical 30-day streak milestone',
    icon: 'Trophy',
    category: 'streak',
    threshold: 30,
    unlockedAt: null,
    progress: 0,
    maxProgress: 30,
    xpReward: 750,
  },
  {
    id: 'streak-60',
    title: 'Habit Architect',
    description: 'Build neural permanence with a 60-day streak',
    icon: 'Crown',
    category: 'streak',
    threshold: 60,
    unlockedAt: null,
    progress: 0,
    maxProgress: 60,
    xpReward: 1500,
  },
  {
    id: 'streak-100',
    title: 'Centurion of Focus',
    description: 'Enter the elite 100-day tracking league',
    icon: 'Award',
    category: 'streak',
    threshold: 100,
    unlockedAt: null,
    progress: 0,
    maxProgress: 100,
    xpReward: 3000,
  },
  {
    id: 'streak-365',
    title: 'Immortal Discipline',
    description: '1 full year of uninterrupted devotion',
    icon: 'Sparkles',
    category: 'streak',
    threshold: 365,
    unlockedAt: null,
    progress: 0,
    maxProgress: 365,
    xpReward: 10000,
  },
  {
    id: 'perfect-day-1',
    title: 'Flawless Execution',
    description: 'Complete 100% of all scheduled habits in a single day',
    icon: 'Star',
    category: 'perfection',
    threshold: 1,
    unlockedAt: null,
    progress: 0,
    maxProgress: 1,
    xpReward: 100,
  },
  {
    id: 'habits-100-total',
    title: 'Century Club',
    description: 'Log 100 total habit completions over all time',
    icon: 'CheckCheck',
    category: 'total',
    threshold: 100,
    unlockedAt: null,
    progress: 0,
    maxProgress: 100,
    xpReward: 500,
  },
];

export function getTodayDateStr(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDateStr(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateStr(str: string): Date {
  const [year, month, day] = str.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function formatFriendlyDate(dateStr: string): string {
  const date = parseDateStr(dateStr);
  const today = getTodayDateStr();
  if (dateStr === today) return 'Today';
  
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (dateStr === formatDateStr(yesterday)) return 'Yesterday';
  
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (dateStr === formatDateStr(tomorrow)) return 'Tomorrow';

  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function getDaysInRange(startDateStr: string, endDateStr: string): string[] {
  const start = parseDateStr(startDateStr);
  const end = parseDateStr(endDateStr);
  const dates: string[] = [];
  const current = new Date(start);

  while (current <= end) {
    dates.push(formatDateStr(current));
    current.setDate(current.getDate() + 1);
  }
  return dates;
}

export function getLastNDays(days: number, fromDateStr?: string): string[] {
  const end = fromDateStr ? parseDateStr(fromDateStr) : new Date();
  const dates: string[] = [];
  
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(end);
    d.setDate(d.getDate() - i);
    dates.push(formatDateStr(d));
  }
  return dates;
}

export function calculateXpForHabit(difficulty: DifficultyLevel): number {
  switch (difficulty) {
    case 'easy': return 10;
    case 'medium': return 15;
    case 'hard': return 25;
    case 'legendary': return 50;
    default: return 10;
  }
}

export function getXpForNextLevel(level: number): number {
  return Math.round(100 * Math.pow(1.3, level - 1));
}

export function getLevelTitle(level: number): string {
  if (level >= 30) return 'Grandmaster of Momentum';
  if (level >= 25) return 'Habit Virtuoso';
  if (level >= 20) return 'Master Practitioner';
  if (level >= 15) return 'Discipline Pioneer';
  if (level >= 10) return 'Momentum Architect';
  if (level >= 5) return 'Dedicated Builder';
  return 'Habit Initiate';
}

export function getGreeting(): { greeting: string; subtitle: string } {
  const hour = new Date().getHours();
  let greeting = 'Good morning';
  let subtitle = 'Start strong and build your momentum today.';

  if (hour >= 12 && hour < 17) {
    greeting = 'Good afternoon';
    subtitle = 'Keep your daily rhythm in sync.';
  } else if (hour >= 17 && hour < 22) {
    greeting = 'Good evening';
    subtitle = 'Let\'s wrap up today\'s achievements and reflect.';
  } else if (hour >= 22 || hour < 5) {
    greeting = 'Quiet hours';
    subtitle = 'Prioritize deep rest and rejuvenation.';
  }

  return { greeting, subtitle };
}
