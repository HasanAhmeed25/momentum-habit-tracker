import { 
  Habit, 
  HabitCompletion, 
  JournalEntry, 
  SmartInsight, 
  WeeklyReviewReport,
  Category 
} from '../types';
import { 
  getTodayDateStr, 
  parseDateStr, 
  formatDateStr, 
  getLastNDays, 
  getDaysInRange 
} from './helpers';

export interface HabitStreakStats {
  currentStreak: number;
  longestStreak: number;
  weeklyStreak: number;
  monthlyStreak: number;
  completionRate7d: number;
  completionRate30d: number;
  completionRateAllTime: number;
  totalCompletions: number;
  missedDaysCount: number;
}

export function isHabitScheduledForDate(habit: Habit, dateStr: string): boolean {
  if (habit.isPaused || habit.isArchived) return false;
  if (dateStr < habit.startDate) return false;
  if (habit.endDate && dateStr > habit.endDate) return false;

  const date = parseDateStr(dateStr);
  const dayOfWeek = date.getDay(); // 0=Sun, 1=Mon, ..., 6=Sat

  switch (habit.frequencyType) {
    case 'daily':
      return true;
    case 'weekdays':
      return dayOfWeek >= 1 && dayOfWeek <= 5;
    case 'custom':
      return habit.frequencyDays ? habit.frequencyDays.includes(dayOfWeek) : true;
    case 'times_per_week':
    case 'times_per_month':
      return true; // Scheduled generally, validated by count
    default:
      return true;
  }
}

export function calculateHabitStreaks(habit: Habit, completions: HabitCompletion[]): HabitStreakStats {
  const compMap = new Map<string, HabitCompletion>();
  completions
    .filter(c => c.habitId === habit.id)
    .forEach(c => compMap.set(c.date, c));

  const todayStr = getTodayDateStr();
  const today = parseDateStr(todayStr);

  // Collect scheduled days from habit start date (or max 365 days ago) to today
  const habitStart = parseDateStr(habit.startDate);
  const maxLookback = new Date(today);
  maxLookback.setDate(maxLookback.getDate() - 365);
  const effectiveStart = habitStart > maxLookback ? habitStart : maxLookback;

  const scheduledDates: string[] = [];
  const curr = new Date(effectiveStart);
  while (curr <= today) {
    const dStr = formatDateStr(curr);
    if (isHabitScheduledForDate(habit, dStr)) {
      scheduledDates.push(dStr);
    }
    curr.setDate(curr.getDate() + 1);
  }

  // Total completions
  let totalCompletions = 0;
  let completedLast7 = 0;
  let completedLast30 = 0;
  let scheduledLast7 = 0;
  let scheduledLast30 = 0;

  const last7Days = new Set(getLastNDays(7, todayStr));
  const last30Days = new Set(getLastNDays(30, todayStr));

  scheduledDates.forEach(dateStr => {
    const c = compMap.get(dateStr);
    const isDone = c ? c.completed && c.value >= habit.targetValue : false;
    if (isDone) totalCompletions++;

    if (last7Days.has(dateStr)) {
      scheduledLast7++;
      if (isDone) completedLast7++;
    }
    if (last30Days.has(dateStr)) {
      scheduledLast30++;
      if (isDone) completedLast30++;
    }
  });

  // Calculate current and longest streaks
  let currentStreak = 0;
  let longestStreak = 0;
  let runningStreak = 0;
  let graceUsed = 0;
  const graceAllowed = habit.gracePeriodDays || 0;

  // Iterate backwards from today to find current streak
  let checkedToday = false;
  for (let i = scheduledDates.length - 1; i >= 0; i--) {
    const dStr = scheduledDates[i];
    const c = compMap.get(dStr);
    const isDone = c ? c.completed && c.value >= habit.targetValue : false;

    if (dStr === todayStr && !isDone) {
      // If not done yet today, don't break streak yet (give user until end of day)
      checkedToday = true;
      continue;
    }

    if (isDone) {
      currentStreak++;
      graceUsed = 0; // Reset grace on success
    } else {
      if (graceUsed < graceAllowed) {
        graceUsed++;
        // Grace period preserves streak
      } else {
        break;
      }
    }
  }

  // Iterate forward to calculate longest streak
  runningStreak = 0;
  graceUsed = 0;
  for (let i = 0; i < scheduledDates.length; i++) {
    const dStr = scheduledDates[i];
    const c = compMap.get(dStr);
    const isDone = c ? c.completed && c.value >= habit.targetValue : false;

    if (isDone) {
      runningStreak++;
      graceUsed = 0;
      if (runningStreak > longestStreak) {
        longestStreak = runningStreak;
      }
    } else {
      if (graceUsed < graceAllowed) {
        graceUsed++;
      } else {
        runningStreak = 0;
        graceUsed = 0;
      }
    }
  }

  const completionRate7d = scheduledLast7 > 0 ? Math.round((completedLast7 / scheduledLast7) * 100) : 0;
  const completionRate30d = scheduledLast30 > 0 ? Math.round((completedLast30 / scheduledLast30) * 100) : 0;
  const completionRateAllTime = scheduledDates.length > 0 ? Math.round((totalCompletions / scheduledDates.length) * 100) : 0;
  const missedDaysCount = Math.max(0, scheduledDates.length - totalCompletions);

  return {
    currentStreak,
    longestStreak: Math.max(longestStreak, currentStreak),
    weeklyStreak: Math.floor(currentStreak / 7),
    monthlyStreak: Math.floor(currentStreak / 30),
    completionRate7d,
    completionRate30d,
    completionRateAllTime,
    totalCompletions,
    missedDaysCount,
  };
}

export function generateSmartInsights(
  habits: Habit[], 
  completions: HabitCompletion[], 
  journal: JournalEntry[], 
  categories: Category[]
): SmartInsight[] {
  const insights: SmartInsight[] = [];
  const todayStr = getTodayDateStr();
  const last30Days = getLastNDays(30, todayStr);

  if (habits.length === 0) {
    return [
      {
        id: 'welcome-insight',
        title: 'Ready for Momentum',
        description: 'Create your first 3 anchor habits to start generating automated behavioral insights and neural pattern tracking.',
        type: 'trend',
        category: 'Getting Started',
        actionPrompt: 'Add your first habit'
      }
    ];
  }

  // 1. Weekday vs Weekend analysis
  let weekdayTotal = 0;
  let weekdayDone = 0;
  let weekendTotal = 0;
  let weekendDone = 0;

  last30Days.forEach(dStr => {
    const d = parseDateStr(dStr);
    const dayOfWeek = d.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    habits.forEach(h => {
      if (isHabitScheduledForDate(h, dStr)) {
        const c = completions.find(comp => comp.habitId === h.id && comp.date === dStr);
        const done = c && c.completed && c.value >= h.targetValue;
        if (isWeekend) {
          weekendTotal++;
          if (done) weekendDone++;
        } else {
          weekdayTotal++;
          if (done) weekdayDone++;
        }
      }
    });
  });

  const weekdayRate = weekdayTotal > 0 ? Math.round((weekdayDone / weekdayTotal) * 100) : 0;
  const weekendRate = weekendTotal > 0 ? Math.round((weekendDone / weekendTotal) * 100) : 0;

  if (Math.abs(weekdayRate - weekendRate) >= 10 && weekdayTotal > 0 && weekendTotal > 0) {
    if (weekdayRate > weekendRate) {
      insights.push({
        id: 'weekday-stronger',
        title: 'Weekday Momentum Advantage',
        description: `Your consistency is ${weekdayRate - weekendRate}% higher on weekdays (${weekdayRate}%) compared to weekends (${weekendRate}%). Consider scheduling lighter weekend routines.`,
        type: 'trend',
        category: 'Rhythm & Routine',
        metric: `+${weekdayRate - weekendRate}% weekdays`
      });
    } else {
      insights.push({
        id: 'weekend-stronger',
        title: 'Weekend Energy Surge',
        description: `You thrive during weekends with a ${weekendRate}% completion rate vs ${weekdayRate}% on weekdays. Try applying weekend flexibility to your weekdays.`,
        type: 'positive',
        category: 'Rhythm & Routine',
        metric: `+${weekendRate - weekdayRate}% weekends`
      });
    }
  }

  // 2. Best performing habit & longest streak
  let bestHabit: Habit | null = null;
  let bestStreakVal = 0;
  habits.forEach(h => {
    const stats = calculateHabitStreaks(h, completions);
    if (stats.currentStreak > bestStreakVal) {
      bestStreakVal = stats.currentStreak;
      bestHabit = h;
    }
  });

  if (bestHabit && bestStreakVal >= 7) {
    insights.push({
      id: 'best-streak',
      title: 'Neural Habit Permanence',
      description: `Your habit "${(bestHabit as Habit).name}" is on an unbroken ${bestStreakVal}-day streak! It is rapidly becoming an automatic subconscious routine.`,
      type: 'positive',
      category: 'Streak Power',
      metric: `${bestStreakVal} days`
    });
  }

  // 3. Habit-Mood Correlation
  if (journal.length >= 7) {
    let highMoodCompletions = 0;
    let highMoodDays = 0;
    let lowMoodCompletions = 0;
    let lowMoodDays = 0;

    journal.forEach(j => {
      const dayCompletions = completions.filter(c => c.date === j.date && c.completed).length;
      if (j.mood >= 4) {
        highMoodDays++;
        highMoodCompletions += dayCompletions;
      } else if (j.mood <= 2) {
        lowMoodDays++;
        lowMoodCompletions += dayCompletions;
      }
    });

    if (highMoodDays > 0 && lowMoodDays > 0) {
      const avgHigh = (highMoodCompletions / highMoodDays).toFixed(1);
      const avgLow = (lowMoodCompletions / lowMoodDays).toFixed(1);
      if (parseFloat(avgHigh) > parseFloat(avgLow)) {
        insights.push({
          id: 'mood-synergy',
          title: 'Mood & Habit Synergy',
          description: `On high-energy days (Mood 4-5), you complete an average of ${avgHigh} habits versus ${avgLow} habits on low-energy days. Completing habits directly reinforces your positive state.`,
          type: 'synergy',
          category: 'Wellness & Mindset',
          metric: `${avgHigh} vs ${avgLow} habits`
        });
      }
    }
  }

  // 4. Stacking recommendation or at-risk habit
  const atRiskHabit = habits.find(h => {
    const stats = calculateHabitStreaks(h, completions);
    return stats.completionRate7d < 45 && !h.isPaused;
  });

  if (atRiskHabit) {
    insights.push({
      id: `at-risk-${atRiskHabit.id}`,
      title: `Momentum Alert: "${atRiskHabit.name}"`,
      description: `Completion rate has dipped below 45% this week. Consider reducing difficulty or attaching it to an existing anchor habit with Habit Stacking.`,
      type: 'warning',
      category: 'Optimization',
      actionPrompt: 'Review habit settings'
    });
  }

  // Always ensure at least 3 high-quality insights
  if (insights.length < 3) {
    insights.push({
      id: 'stacking-insight',
      title: 'Habit Stacking Principle',
      description: 'Pair new micro-habits immediately after established morning routines to boost neural retention by up to 64%.',
      type: 'positive',
      category: 'Productivity Science'
    });
  }

  return insights;
}

export function generateWeeklyReview(
  habits: Habit[], 
  completions: HabitCompletion[], 
  journal: JournalEntry[]
): WeeklyReviewReport {
  const todayStr = getTodayDateStr();
  const last7Days = getLastNDays(7, todayStr);
  const startDate = last7Days[0];
  const endDate = last7Days[6];

  let totalScheduled = 0;
  let totalCompletions = 0;
  let bestStreak = 0;

  const habitStatsList = habits.map(h => {
    let doneInWeek = 0;
    let schedInWeek = 0;
    last7Days.forEach(dStr => {
      if (isHabitScheduledForDate(h, dStr)) {
        schedInWeek++;
        totalScheduled++;
        const c = completions.find(comp => comp.habitId === h.id && comp.date === dStr);
        if (c && c.completed && c.value >= h.targetValue) {
          doneInWeek++;
          totalCompletions++;
        }
      }
    });

    const streakStats = calculateHabitStreaks(h, completions);
    if (streakStats.currentStreak > bestStreak) {
      bestStreak = streakStats.currentStreak;
    }

    return {
      habit: h,
      done: doneInWeek,
      scheduled: schedInWeek,
      rate: schedInWeek > 0 ? (doneInWeek / schedInWeek) * 100 : 0
    };
  });

  const completionRate = totalScheduled > 0 ? Math.round((totalCompletions / totalScheduled) * 100) : 0;
  const missedCount = Math.max(0, totalScheduled - totalCompletions);

  // Mood average
  const weekJournal = journal.filter(j => last7Days.includes(j.date));
  const moodSum = weekJournal.reduce((acc, j) => acc + j.mood, 0);
  const moodAverage = weekJournal.length > 0 ? Number((moodSum / weekJournal.length).toFixed(1)) : 4.0;

  // Best and weakest habits
  const sortedByRate = [...habitStatsList].sort((a, b) => b.rate - a.rate);
  const mostConsistentHabitName = sortedByRate[0]?.habit.name || 'Daily Focus';
  const weakestHabitName = sortedByRate[sortedByRate.length - 1]?.habit.name || 'Deep Work';

  let letterGrade: 'A+' | 'A' | 'B' | 'C' | 'D' = 'B';
  if (completionRate >= 95) letterGrade = 'A+';
  else if (completionRate >= 80) letterGrade = 'A';
  else if (completionRate >= 65) letterGrade = 'B';
  else if (completionRate >= 50) letterGrade = 'C';
  else letterGrade = 'D';

  const d = parseDateStr(todayStr);
  const weekNumber = Math.ceil((((d.getTime() - new Date(d.getFullYear(), 0, 1).getTime()) / 86400000) + 1) / 7);

  return {
    weekNumber,
    year: d.getFullYear(),
    startDate,
    endDate,
    totalCompletions,
    completionRate,
    bestStreak,
    missedCount,
    moodAverage,
    mostConsistentHabitName,
    weakestHabitName,
    letterGrade,
    aiSummary: `You achieved a solid ${completionRate}% overall completion rate across ${habits.length} active habits with a ${letterGrade} performance rating. Your consistency in "${mostConsistentHabitName}" served as an exceptional daily anchor.`,
    aiRecommendations: [
      `Anchor "${weakestHabitName}" immediately after "${mostConsistentHabitName}" to eliminate friction.`,
      `Your mood averaged ${moodAverage}/5.0—keeping daily hydration and sleep in harmony directly fuels this baseline.`,
      `Set a personal goal to maintain your current ${bestStreak}-day peak streak through next Sunday.`
    ]
  };
}
