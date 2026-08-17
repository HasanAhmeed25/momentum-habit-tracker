import React from 'react';
import { useApp } from '../../context/AppContext';
import { calculateHabitStreaks } from '../../utils/analytics';
import { Flame, Trophy, TrendingUp, Calendar as CalendarCheck } from '../common/Icon';

export const StreakOverview: React.FC = () => {
  const { habits, completions } = useApp();

  let maxCurrentStreak = 0;
  let maxLongestStreak = 0;

  habits.forEach(h => {
    const stats = calculateHabitStreaks(h, completions);
    if (stats.currentStreak > maxCurrentStreak) maxCurrentStreak = stats.currentStreak;
    if (stats.longestStreak > maxLongestStreak) maxLongestStreak = stats.longestStreak;
  });

  const weeklyStreak = Math.floor(maxCurrentStreak / 7);
  const monthlyStreak = Math.floor(maxCurrentStreak / 30);

  const streakMilestones = [
    { label: 'Current Streak', value: `${maxCurrentStreak} Days`, icon: Flame, color: 'text-amber-500', bg: 'bg-amber-500/10' },
    { label: 'Longest Streak', value: `${maxLongestStreak} Days`, icon: Trophy, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    { label: 'Weekly Streak', value: `${weeklyStreak} Weeks`, icon: TrendingUp, color: 'text-indigo-500', bg: 'bg-indigo-500/10' },
    { label: 'Monthly Streak', value: `${monthlyStreak} Months`, icon: CalendarCheck, color: 'text-pink-500', bg: 'bg-pink-500/10' },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {streakMilestones.map((item, idx) => {
        const IconComp = item.icon;
        return (
          <div 
            key={idx}
            className="bg-surface border border-border rounded-2xl p-4 shadow-card hover:shadow-card-hover transition-all flex items-center gap-3.5"
          >
            <div className={`w-10 h-10 rounded-xl ${item.bg} ${item.color} flex items-center justify-center shrink-0`}>
              <IconComp className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] font-semibold text-text-muted uppercase tracking-wider block truncate">
                {item.label}
              </span>
              <span className="text-base sm:text-lg font-bold font-display text-text truncate block">
                {item.value}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
