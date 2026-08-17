import React from 'react';
import { useApp } from '../../context/AppContext';
import { isHabitScheduledForDate, calculateHabitStreaks } from '../../utils/analytics';
import { getTodayDateStr } from '../../utils/helpers';
import { Flame, Trophy, CheckCircle2, Clock } from '../common/Icon';

export const ProgressRing: React.FC = () => {
  const { habits, completions, selectedDate } = useApp();
  const dateStr = selectedDate || getTodayDateStr();

  // Scheduled habits for this date
  const scheduledHabits = habits.filter(h => isHabitScheduledForDate(h, dateStr));
  
  let completedCount = 0;
  scheduledHabits.forEach(h => {
    const c = completions.find(comp => comp.habitId === h.id && comp.date === dateStr);
    if (c && c.completed && c.value >= h.targetValue) {
      completedCount++;
    }
  });

  const totalCount = scheduledHabits.length;
  const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const remainingCount = Math.max(0, totalCount - completedCount);

  // Overall streak metrics across all habits
  let maxCurrentStreak = 0;
  let maxLongestStreak = 0;
  habits.forEach(h => {
    const stats = calculateHabitStreaks(h, completions);
    if (stats.currentStreak > maxCurrentStreak) maxCurrentStreak = stats.currentStreak;
    if (stats.longestStreak > maxLongestStreak) maxLongestStreak = stats.longestStreak;
  });

  // SVG Progress Ring calculations
  const size = 180;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="bg-surface border border-border rounded-2xl p-6 shadow-card hover:shadow-card-hover transition-all duration-300">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-bold text-text">Daily Progress</h3>
          <p className="text-xs text-text-muted mt-0.5">
            {completedCount === totalCount && totalCount > 0
              ? '🎉 Perfect Day! All habits completed'
              : `${completedCount} of ${totalCount} habits completed`}
          </p>
        </div>
        <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-primary/10 text-primary border border-primary/20">
          {percentage}% Done
        </span>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-6 justify-around py-2">
        {/* Apple Health-inspired Animated Progress Ring */}
        <div className="relative flex items-center justify-center shrink-0">
          <svg width={size} height={size} className="transform -rotate-90">
            {/* Background track */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke="currentColor"
              strokeWidth={strokeWidth}
              className="text-border-subtle"
              fill="transparent"
            />
            {/* Gradient definition */}
            <defs>
              <linearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#6366F1" />
                <stop offset="50%" stopColor="#8B5CF6" />
                <stop offset="100%" stopColor="#EC4899" />
              </linearGradient>
            </defs>
            {/* Progress circle */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke="url(#ringGradient)"
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
              className="transition-all duration-1000 ease-out"
            />
          </svg>

          {/* Centered content */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-3xl font-display font-extrabold text-text tracking-tight">
              {percentage}%
            </span>
            <span className="text-[11px] font-semibold text-text-muted mt-0.5">
              {completedCount} / {totalCount} Done
            </span>
          </div>
        </div>

        {/* Quick Metrics Breakdown */}
        <div className="grid grid-cols-2 gap-3 w-full sm:w-auto sm:min-w-[200px]">
          <div className="p-3 rounded-xl bg-surface-subtle/70 border border-border/80 flex flex-col">
            <div className="flex items-center gap-1.5 text-text-muted mb-1">
              <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span className="text-[11px] font-semibold">Active Streak</span>
            </div>
            <span className="text-lg font-bold text-text">{maxCurrentStreak} days</span>
            <span className="text-[10px] text-text-muted">Personal peak</span>
          </div>

          <div className="p-3 rounded-xl bg-surface-subtle/70 border border-border/80 flex flex-col">
            <div className="flex items-center gap-1.5 text-text-muted mb-1">
              <Trophy className="w-4 h-4 text-emerald-500" />
              <span className="text-[11px] font-semibold">Best Streak</span>
            </div>
            <span className="text-lg font-bold text-text">{maxLongestStreak} days</span>
            <span className="text-[10px] text-text-muted">All-time record</span>
          </div>

          <div className="p-3 rounded-xl bg-surface-subtle/70 border border-border/80 flex flex-col">
            <div className="flex items-center gap-1.5 text-text-muted mb-1">
              <CheckCircle2 className="w-4 h-4 text-primary" />
              <span className="text-[11px] font-semibold">Completed</span>
            </div>
            <span className="text-lg font-bold text-text">{completedCount}</span>
            <span className="text-[10px] text-text-muted">Today's target</span>
          </div>

          <div className="p-3 rounded-xl bg-surface-subtle/70 border border-border/80 flex flex-col">
            <div className="flex items-center gap-1.5 text-text-muted mb-1">
              <Clock className="w-4 h-4 text-rose-500" />
              <span className="text-[11px] font-semibold">Remaining</span>
            </div>
            <span className="text-lg font-bold text-text">{remainingCount}</span>
            <span className="text-[10px] text-text-muted">Tasks left</span>
          </div>
        </div>
      </div>
    </div>
  );
};
