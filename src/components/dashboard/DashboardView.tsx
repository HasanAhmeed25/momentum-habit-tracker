import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ProgressRing } from './ProgressRing';
import { StreakOverview } from './StreakOverview';
import { HabitCard } from './HabitCard';
import { QuickActions } from './QuickActions';
import { CalendarHeatmap } from '../heatmap/CalendarHeatmap';
import { PerfectDayModal } from './PerfectDayModal';
import { DashboardCustomizer } from './DashboardCustomizer';
import { isHabitScheduledForDate } from '../../utils/analytics';
import { getTodayDateStr } from '../../utils/helpers';
import { 
  Sparkles, 
  SlidersHorizontal, 
  Plus, 
  CheckCircle2, 
  Flame, 
  Target, 
  BookOpen, 
  ArrowRight,
  TrendingUp 
} from '../common/Icon';

export const DashboardView: React.FC = () => {
  const { 
    habits, 
    completions, 
    goals, 
    journal, 
    insights, 
    settings, 
    setIsNewHabitModalOpen, 
    setActiveTab 
  } = useApp();

  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);
  const [filterMode, setFilterMode] = useState<'all' | 'remaining' | 'completed'>('all');

  const todayStr = getTodayDateStr();
  const scheduledToday = habits
    .filter(h => isHabitScheduledForDate(h, todayStr))
    .sort((a, b) => (a.isPinned === b.isPinned ? a.orderIndex - b.orderIndex : a.isPinned ? -1 : 1));

  const completedTodayHabits = scheduledToday.filter(h => {
    const c = completions.find(comp => comp.habitId === h.id && comp.date === todayStr);
    return c && c.completed && c.value >= h.targetValue;
  });

  const remainingTodayHabits = scheduledToday.filter(h => !completedTodayHabits.some(ch => ch.id === h.id));

  const displayedHabits = filterMode === 'remaining' 
    ? remainingTodayHabits 
    : filterMode === 'completed' 
    ? completedTodayHabits 
    : scheduledToday;

  const activeWidgets = settings.activeWidgets || ['ring', 'habits', 'streaks', 'weekly-chart', 'heatmap', 'goals', 'mood', 'insights'];

  return (
    <div className="space-y-6">
      {/* Top Banner / Customizer Action */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-display font-bold text-text tracking-tight">Today's Focus</h2>
          <p className="text-xs text-text-muted mt-0.5">
            {completedTodayHabits.length} of {scheduledToday.length} routines completed for today
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsCustomizerOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface border border-border text-text-muted hover:text-text text-xs font-semibold shadow-subtle hover:bg-surface-subtle transition-all"
            title="Configure Dashboard Widgets"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Customize</span>
          </button>

          <button
            onClick={() => setIsNewHabitModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold shadow-card transition-all"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Add Habit</span>
          </button>
        </div>
      </div>

      {/* Quick Action Buttons */}
      <QuickActions />

      {/* Progress Ring & Streak Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {activeWidgets.includes('ring') && (
          <div className="lg:col-span-2">
            <ProgressRing />
          </div>
        )}

        {/* Mini Smart Insight / Mood Quick Widget */}
        <div className="space-y-4 flex flex-col justify-between">
          {insights[0] && activeWidgets.includes('insights') && (
            <div className="p-5 rounded-2xl bg-surface border border-primary/20 shadow-card flex flex-col justify-between flex-1">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-primary flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    <span>Neural Insight</span>
                  </span>
                  <span className="text-[10px] text-text-muted">{insights[0].category}</span>
                </div>
                <h4 className="text-sm font-bold text-text">{insights[0].title}</h4>
                <p className="text-xs text-text-muted mt-1.5 leading-relaxed line-clamp-3">
                  {insights[0].description}
                </p>
              </div>

              <button
                onClick={() => setActiveTab('insights')}
                className="text-xs font-bold text-primary hover:text-primary-hover flex items-center gap-1 mt-3 pt-2 border-t border-border/40"
              >
                <span>Explore all insights</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Streak Milestones Overview */}
      {activeWidgets.includes('streaks') && <StreakOverview />}

      {/* Today's Habits Section */}
      {activeWidgets.includes('habits') && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-text">Today's Habits Feed</h3>
              <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded-full bg-surface-subtle border border-border text-text-muted">
                {displayedHabits.length}
              </span>
            </div>

            {/* Filter tabs: All, Remaining, Completed */}
            <div className="flex items-center bg-surface-subtle border border-border p-1 rounded-xl">
              {[
                { id: 'all', label: 'All', count: scheduledToday.length },
                { id: 'remaining', label: 'To Do', count: remainingTodayHabits.length },
                { id: 'completed', label: 'Done', count: completedTodayHabits.length },
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setFilterMode(f.id as typeof filterMode)}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    filterMode === f.id
                      ? 'bg-surface text-text shadow-sm'
                      : 'text-text-muted hover:text-text'
                  }`}
                >
                  <span>{f.label}</span>
                  <span className="text-[10px] font-mono opacity-70">({f.count})</span>
                </button>
              ))}
            </div>
          </div>

          {displayedHabits.length === 0 ? (
            <div className="bg-surface border border-border rounded-2xl p-10 text-center shadow-card">
              {filterMode === 'remaining' ? (
                <div className="space-y-2">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-bold text-text">All caught up for today!</h4>
                  <p className="text-xs text-text-muted">You've completed all scheduled routines.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-xs text-text-muted">No habits scheduled for this filter.</p>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {displayedHabits.map(habit => (
                <HabitCard key={habit.id} habit={habit} dateStr={todayStr} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* 52-Week Year Heatmap Widget */}
      {activeWidgets.includes('heatmap') && (
        <div>
          <CalendarHeatmap weeksCount={52} />
        </div>
      )}

      {/* Active Goals Preview */}
      {activeWidgets.includes('goals') && goals.length > 0 && (
        <div className="bg-surface border border-border rounded-2xl p-5 shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-amber-500" />
              <h3 className="text-sm font-bold text-text">Active Long-Term Milestones</h3>
            </div>
            <button
              onClick={() => setActiveTab('goals')}
              className="text-xs font-bold text-primary hover:text-primary-hover flex items-center gap-1"
            >
              <span>View all goals</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {goals.slice(0, 3).map(g => {
              const pct = Math.min(100, Math.round((g.currentNumber / g.targetNumber) * 100));
              return (
                <div key={g.id} className="p-3 rounded-xl bg-surface-subtle border border-border space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-text truncate">{g.title}</span>
                    <span className="font-mono text-primary">{pct}%</span>
                  </div>
                  <div className="w-full bg-border rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-amber-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-text-muted font-mono block">
                    {g.currentNumber} / {g.targetNumber} {g.unit}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Dashboard Customizer Modal */}
      <DashboardCustomizer
        isOpen={isCustomizerOpen}
        onClose={() => setIsCustomizerOpen(false)}
      />

      {/* Perfect Day Celebration Modal */}
      <PerfectDayModal />
    </div>
  );
};
