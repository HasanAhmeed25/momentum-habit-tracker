import { 
  Habit, 
  HabitCompletion, 
  JournalEntry, 
  Goal, 
  UserProfile, 
  UserSettings,
  Achievement
} from '../types';
import { 
  getTodayDateStr, 
  parseDateStr, 
  formatDateStr, 
  INITIAL_ACHIEVEMENTS, 
  DEFAULT_CATEGORIES 
} from './helpers';

export function generateSeedData(): {
  user: UserProfile;
  settings: UserSettings;
  habits: Habit[];
  completions: HabitCompletion[];
  journal: JournalEntry[];
  goals: Goal[];
  achievements: Achievement[];
} {
  const todayStr = getTodayDateStr();
  const today = parseDateStr(todayStr);

  const user: UserProfile = {
    id: 'user-hasan',
    name: 'Hasan',
    email: 'hasan@momentum.app',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    bio: 'Building consistency through micro-habits & intentional routines.',
    timezone: 'America/New_York',
    level: 8,
    xp: 2450,
    xpToNextLevel: 3100,
    totalXp: 2450,
    joinedDate: formatDateStr(new Date(today.getTime() - 60 * 86400000)),
    hasCompletedOnboarding: true,
  };

  const settings: UserSettings = {
    theme: 'dark',
    weekStartsOn: 'monday',
    dateFormat: 'YYYY-MM-DD',
    soundEnabled: true,
    notificationsEnabled: true,
    gamificationEnabled: true,
    activeWidgets: ['ring', 'habits', 'streaks', 'weekly-chart', 'heatmap', 'goals', 'mood', 'insights'],
    widgetOrder: ['ring', 'habits', 'streaks', 'weekly-chart', 'heatmap', 'goals', 'mood', 'insights'],
  };

  const habits: Habit[] = [
    {
      id: 'h-water',
      name: 'Drink 8 Glasses of Water',
      description: 'Optimal hydration for cognitive performance and cell renewal',
      icon: 'Droplets',
      color: '#06B6D4',
      categoryId: 'health',
      frequencyType: 'daily',
      goalType: 'numeric',
      targetValue: 8,
      unit: 'glasses',
      reminders: ['08:30', '14:00', '19:00'],
      remindersEnabled: true,
      difficulty: 'easy',
      priority: 'high',
      habitStackTrigger: 'After waking up & each meal',
      skipDaysAllowed: 0,
      gracePeriodDays: 1,
      notes: 'Keep a 1L water flask at the desk.',
      startDate: formatDateStr(new Date(today.getTime() - 55 * 86400000)),
      isArchived: false,
      isPaused: false,
      isPinned: true,
      orderIndex: 0,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'h-workout',
      name: 'Morning Workout & Strength',
      description: 'Functional fitness, mobility, and progressive overload',
      icon: 'Dumbbell',
      color: '#F43F5E',
      categoryId: 'fitness',
      frequencyType: 'weekdays',
      goalType: 'duration',
      targetValue: 45,
      unit: 'mins',
      reminders: ['07:00'],
      remindersEnabled: true,
      difficulty: 'hard',
      priority: 'high',
      habitStackTrigger: 'Right after morning water',
      skipDaysAllowed: 1,
      gracePeriodDays: 1,
      notes: 'Push / Pull / Legs split with dynamic warmup.',
      startDate: formatDateStr(new Date(today.getTime() - 50 * 86400000)),
      isArchived: false,
      isPaused: false,
      isPinned: true,
      orderIndex: 1,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'h-read',
      name: 'Read Non-Fiction & Books',
      description: 'Broaden perspectives through mental models and science',
      icon: 'BookOpen',
      color: '#8B5CF6',
      categoryId: 'study',
      frequencyType: 'daily',
      goalType: 'duration',
      targetValue: 30,
      unit: 'mins',
      reminders: ['21:00'],
      remindersEnabled: true,
      difficulty: 'medium',
      priority: 'medium',
      habitStackTrigger: 'After evening dinner',
      skipDaysAllowed: 0,
      gracePeriodDays: 1,
      notes: 'Currently reading: "Atomic Habits" and "Thinking Fast & Slow".',
      startDate: formatDateStr(new Date(today.getTime() - 48 * 86400000)),
      isArchived: false,
      isPaused: false,
      isPinned: true,
      orderIndex: 2,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'h-deepwork',
      name: 'Deep Work Sprint',
      description: 'Uninterrupted creative problem solving and coding focus',
      icon: 'Zap',
      color: '#6366F1',
      categoryId: 'productivity',
      frequencyType: 'weekdays',
      goalType: 'duration',
      targetValue: 90,
      unit: 'mins',
      reminders: ['09:30'],
      remindersEnabled: true,
      difficulty: 'legendary',
      priority: 'high',
      habitStackTrigger: 'After daily standup / morning coffee',
      skipDaysAllowed: 0,
      gracePeriodDays: 1,
      notes: 'Phone on Do Not Disturb, noise-canceling headphones on.',
      startDate: formatDateStr(new Date(today.getTime() - 45 * 86400000)),
      isArchived: false,
      isPaused: false,
      isPinned: false,
      orderIndex: 3,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'h-meditation',
      name: 'Mindfulness & Breathwork',
      description: 'Calm the nervous system and build emotional resilience',
      icon: 'Smile',
      color: '#10B981',
      categoryId: 'mindfulness',
      frequencyType: 'daily',
      goalType: 'duration',
      targetValue: 15,
      unit: 'mins',
      reminders: ['12:30'],
      remindersEnabled: true,
      difficulty: 'easy',
      priority: 'medium',
      habitStackTrigger: 'Midday reset before lunch',
      skipDaysAllowed: 1,
      gracePeriodDays: 1,
      notes: 'Box breathing (4s in, 4s hold, 4s out, 4s hold) or guided Vipassana.',
      startDate: formatDateStr(new Date(today.getTime() - 40 * 86400000)),
      isArchived: false,
      isPaused: false,
      isPinned: false,
      orderIndex: 4,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'h-expenses',
      name: 'Track Daily Expenses',
      description: 'Maintain financial intentionality and budget tracking',
      icon: 'DollarSign',
      color: '#F59E0B',
      categoryId: 'finance',
      frequencyType: 'daily',
      goalType: 'boolean',
      targetValue: 1,
      unit: 'check',
      reminders: ['20:30'],
      remindersEnabled: false,
      difficulty: 'easy',
      priority: 'low',
      habitStackTrigger: 'During evening wind-down',
      skipDaysAllowed: 0,
      gracePeriodDays: 1,
      notes: 'Review card transactions and categorize.',
      startDate: formatDateStr(new Date(today.getTime() - 35 * 86400000)),
      isArchived: false,
      isPaused: false,
      isPinned: false,
      orderIndex: 5,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'h-sleep',
      name: 'Sleep by 11:00 PM',
      description: 'Consistent sleep timing for 8 hours of restorative REM sleep',
      icon: 'Moon',
      color: '#0EA5E9',
      categoryId: 'sleep',
      frequencyType: 'daily',
      goalType: 'boolean',
      targetValue: 1,
      unit: 'check',
      reminders: ['22:15'],
      remindersEnabled: true,
      difficulty: 'medium',
      priority: 'high',
      habitStackTrigger: 'Screens off at 10:30 PM',
      skipDaysAllowed: 0,
      gracePeriodDays: 1,
      notes: 'Room temperature cool (68°F), pitch dark.',
      startDate: formatDateStr(new Date(today.getTime() - 50 * 86400000)),
      isArchived: false,
      isPaused: false,
      isPinned: false,
      orderIndex: 6,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'h-journal',
      name: 'Evening Journal & Review',
      description: 'Reflect on wins, insights, and plan tomorrow top 3 priorities',
      icon: 'PenTool',
      color: '#EC4899',
      categoryId: 'personal',
      frequencyType: 'daily',
      goalType: 'boolean',
      targetValue: 1,
      unit: 'check',
      reminders: ['21:30'],
      remindersEnabled: true,
      difficulty: 'easy',
      priority: 'medium',
      habitStackTrigger: 'After reading',
      skipDaysAllowed: 0,
      gracePeriodDays: 1,
      notes: '3 wins of the day + 1 lesson learned.',
      startDate: formatDateStr(new Date(today.getTime() - 45 * 86400000)),
      isArchived: false,
      isPaused: false,
      isPinned: false,
      orderIndex: 7,
      createdAt: new Date().toISOString(),
    }
  ];

  // Generate 60 days of realistic completions
  const completions: HabitCompletion[] = [];
  const daysBack = 60;

  for (let i = daysBack; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 86400000);
    const dateStr = formatDateStr(d);
    const dayOfWeek = d.getDay(); // 0=Sun, 1=Mon, ..., 6=Sat

    habits.forEach(habit => {
      if (dateStr < habit.startDate) return;

      // Deterministic pseudo-random pattern based on date and habit id
      const seed = (i * 31 + habit.name.length * 17 + dayOfWeek * 7) % 100;
      
      let isCompleted = false;
      let val = 0;

      // Realistic high completion rate (~85%)
      if (habit.id === 'h-water') {
        isCompleted = seed < 92;
        val = isCompleted ? 8 : (seed > 50 ? 5 : 3);
      } else if (habit.id === 'h-workout') {
        if (dayOfWeek >= 1 && dayOfWeek <= 5) {
          isCompleted = seed < 86;
          val = isCompleted ? 45 : (seed > 60 ? 30 : 0);
        }
      } else if (habit.id === 'h-read') {
        isCompleted = seed < 88;
        val = isCompleted ? 30 : (seed > 70 ? 15 : 0);
      } else if (habit.id === 'h-deepwork') {
        if (dayOfWeek >= 1 && dayOfWeek <= 5) {
          isCompleted = seed < 84;
          val = isCompleted ? 90 : (seed > 60 ? 60 : 0);
        }
      } else if (habit.id === 'h-meditation') {
        isCompleted = seed < 82;
        val = isCompleted ? 15 : 0;
      } else if (habit.id === 'h-expenses') {
        isCompleted = seed < 90;
        val = isCompleted ? 1 : 0;
      } else if (habit.id === 'h-sleep') {
        isCompleted = seed < 80;
        val = isCompleted ? 1 : 0;
      } else if (habit.id === 'h-journal') {
        isCompleted = seed < 88;
        val = isCompleted ? 1 : 0;
      }

      // If it's today, keep 5 out of 8 completed so user can test live checkoff!
      if (i === 0) {
        if (habit.id === 'h-water') { isCompleted = true; val = 6; } // In-progress (6/8 glasses)
        else if (habit.id === 'h-workout') { isCompleted = true; val = 45; }
        else if (habit.id === 'h-meditation') { isCompleted = true; val = 15; }
        else if (habit.id === 'h-expenses') { isCompleted = true; val = 1; }
        else if (habit.id === 'h-deepwork') { isCompleted = true; val = 90; }
        else { isCompleted = false; val = 0; } // Read, Sleep, Journal ready to be completed
      }

      completions.push({
        id: `c-${habit.id}-${dateStr}`,
        habitId: habit.id,
        date: dateStr,
        completed: isCompleted,
        value: val,
        durationMinutes: habit.goalType === 'duration' ? val : undefined,
        completedAt: `${dateStr}T14:30:00Z`,
        notes: isCompleted && seed % 4 === 0 ? 'Felt deeply energized during this session.' : undefined,
      });
    });
  }

  // Generate 30 days of rich journal entries
  const journal: JournalEntry[] = [];
  const journalPrompts = [
    { mood: 5 as const, energy: 'high' as const, note: 'Hit deep flow state early. Knocked out major roadmap features without context switching.', wins: 'Finished architecture refactor + 10k steps.', challenges: 'Slight eye strain in afternoon.' },
    { mood: 4 as const, energy: 'high' as const, note: 'Solid recovery day. Morning workout gave me incredible mental clarity throughout the afternoon.', wins: 'Kept hydration on point all day.', challenges: 'Resisted sugar cravings after lunch.' },
    { mood: 4 as const, energy: 'medium' as const, note: 'Consistent day. Prioritized quiet reading time in the evening.', wins: 'Read 2 chapters on behavioral economics.', challenges: 'Went to bed 15 minutes late.' },
    { mood: 5 as const, energy: 'high' as const, note: 'One of the best productive days this month. Habit stacking feels totally effortless now.', wins: 'All 8 habits checked off with zero friction.', challenges: 'None! Momentum is flying high.' },
    { mood: 3 as const, energy: 'medium' as const, note: 'A bit fatigued from travel yesterday, but kept the core micro-habits intact.', wins: 'Did not skip meditation.', challenges: 'Felt sluggish in early afternoon.' },
  ];

  for (let i = 25; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 86400000);
    const dateStr = formatDateStr(d);
    const p = journalPrompts[i % journalPrompts.length];

    journal.push({
      id: `j-${dateStr}`,
      date: dateStr,
      mood: p.mood,
      energy: p.energy,
      notes: p.note,
      wins: p.wins,
      challenges: p.challenges,
      createdAt: `${dateStr}T21:45:00Z`,
    });
  }

  // Long term goals linked with habits
  const goals: Goal[] = [
    {
      id: 'g-books',
      title: 'Read 20 Books in 2026',
      description: 'Expand knowledge across history, technology, and psychology',
      targetNumber: 20,
      currentNumber: 12,
      unit: 'books',
      deadline: '2026-12-31',
      linkedHabitId: 'h-read',
      categoryId: 'study',
      completed: false,
      createdAt: '2026-01-01T00:00:00Z',
    },
    {
      id: 'g-workouts',
      title: 'Complete 150 Workouts',
      description: 'Build peak cardiovascular fitness & lean muscular strength',
      targetNumber: 150,
      currentNumber: 42,
      unit: 'sessions',
      deadline: '2026-12-31',
      linkedHabitId: 'h-workout',
      categoryId: 'fitness',
      completed: false,
      createdAt: '2026-01-01T00:00:00Z',
    },
    {
      id: 'g-deepwork',
      title: '500 Hours of Deep Focus Sprint',
      description: 'Dedicated high-leverage software craftsmanship',
      targetNumber: 500,
      currentNumber: 168,
      unit: 'hours',
      deadline: '2026-12-31',
      linkedHabitId: 'h-deepwork',
      categoryId: 'productivity',
      completed: false,
      createdAt: '2026-01-01T00:00:00Z',
    }
  ];

  // Initialize achievements with realistic unlocks
  const achievements: Achievement[] = INITIAL_ACHIEVEMENTS.map(ach => {
    if (ach.id === 'streak-3') {
      return { ...ach, unlockedAt: '2026-07-04T12:00:00Z', progress: 3 };
    }
    if (ach.id === 'streak-7') {
      return { ...ach, unlockedAt: '2026-07-08T12:00:00Z', progress: 7 };
    }
    if (ach.id === 'streak-14') {
      return { ...ach, unlockedAt: '2026-07-15T12:00:00Z', progress: 14 };
    }
    if (ach.id === 'perfect-day-1') {
      return { ...ach, unlockedAt: '2026-07-10T22:00:00Z', progress: 1 };
    }
    if (ach.id === 'streak-30') {
      return { ...ach, progress: 21, unlockedAt: null }; // 21/30 days progress
    }
    if (ach.id === 'habits-100-total') {
      return { ...ach, unlockedAt: '2026-07-28T18:00:00Z', progress: 100 };
    }
    return ach;
  });

  return {
    user,
    settings,
    habits,
    completions,
    journal,
    goals,
    achievements,
  };
}
