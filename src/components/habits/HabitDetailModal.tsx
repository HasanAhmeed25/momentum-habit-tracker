import React from 'react';
import { Modal } from '../common/Modal';
import { useApp } from '../../context/AppContext';
import { Icon } from '../common/Icon';
import { calculateHabitStreaks } from '../../utils/analytics';
import { CalendarHeatmap } from '../heatmap/CalendarHeatmap';
import { getTodayDateStr } from '../../utils/helpers';
import { 
  Flame, 
  Trophy, 
  CheckCircle2, 
  Calendar, 
  Clock, 
  Edit3, 
  TrendingUp, 
  Check, 
  ShieldCheck 
} from '../common/Icon';

export const HabitDetailModal: React.FC = () => {
  const { 
    selectedHabitForDetail, 
    setSelectedHabitForDetail, 
    completions, 
    toggleHabitCompletion, 
    categories, 
    setEditingHabit, 
    setIsNewHabitModalOpen 
  } = useApp();

  if (!selectedHabitForDetail) return null;

  const habit = selectedHabitForDetail;
  const category = categories.find(c => c.id === habit.categoryId);
  const stats = calculateHabitStreaks(habit, completions);
  const todayStr = getTodayDateStr();
  
  const todayComp = completions.find(c => c.habitId === habit.id && c.date === todayStr);
  const isDoneToday = todayComp ? todayComp.completed && todayComp.value >= habit.targetValue : false;

  return (
    <Modal
      isOpen={!!selectedHabitForDetail}
      onClose={() => setSelectedHabitForDetail(null)}
      maxWidth="3xl"
      showCloseButton={true}
    >
      <div className="space-y-6">
        {/* Header Profile */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-border/80 pb-5">
          <div className="flex items-center gap-4">
            <div 
              className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-sm"
              style={{ backgroundColor: `${habit.color}20`, color: habit.color }}
            >
              <Icon name={habit.icon} size={28} />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-bold font-display text-text">{habit.name}</h3>
                {category && (
                  <span 
                    className="text-xs font-semibold px-2 py-0.5 rounded-md"
                    style={{ backgroundColor: `${category.color}18`, color: category.color }}
                  >
                    {category.name}
                  </span>
                )}
              </div>

              <p className="text-xs text-text-muted mt-1">
                {habit.description || `Target: ${habit.targetValue} ${habit.unit || ''} • ${habit.frequencyType}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={() => {
                setEditingHabit(habit);
                setSelectedHabitForDetail(null);
                setIsNewHabitModalOpen(true);
              }}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-surface-subtle hover:bg-border text-text text-xs font-semibold transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>

            <button
              onClick={() => toggleHabitCompletion(habit.id, todayStr)}
              className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm ${
                isDoneToday
                  ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
                  : 'bg-primary hover:bg-primary-hover text-white shadow-glow'
              }`}
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>{isDoneToday ? 'Done Today ✓' : 'Mark Today Complete'}</span>
            </button>
          </div>
        </div>

        {/* 4 Stat Highlight Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 bg-surface-subtle border border-border rounded-xl">
            <div className="flex items-center gap-1.5 text-text-muted text-[11px] font-semibold mb-1">
              <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span>Current Streak</span>
            </div>
            <p className="text-xl font-bold font-display text-text">{stats.currentStreak} Days</p>
            <p className="text-[10px] text-text-muted mt-0.5">Active continuous</p>
          </div>

          <div className="p-3.5 bg-surface-subtle border border-border rounded-xl">
            <div className="flex items-center gap-1.5 text-text-muted text-[11px] font-semibold mb-1">
              <Trophy className="w-4 h-4 text-emerald-500" />
              <span>Longest Streak</span>
            </div>
            <p className="text-xl font-bold font-display text-text">{stats.longestStreak} Days</p>
            <p className="text-[10px] text-text-muted mt-0.5">All-time record</p>
          </div>

          <div className="p-3.5 bg-surface-subtle border border-border rounded-xl">
            <div className="flex items-center gap-1.5 text-text-muted text-[11px] font-semibold mb-1">
              <TrendingUp className="w-4 h-4 text-primary" />
              <span>30-Day Rate</span>
            </div>
            <p className="text-xl font-bold font-display text-text">{stats.completionRate30d}%</p>
            <p className="text-[10px] text-text-muted mt-0.5">Past month score</p>
          </div>

          <div className="p-3.5 bg-surface-subtle border border-border rounded-xl">
            <div className="flex items-center gap-1.5 text-text-muted text-[11px] font-semibold mb-1">
              <CheckCircle2 className="w-4 h-4 text-pink-500" />
              <span>Total Completions</span>
            </div>
            <p className="text-xl font-bold font-display text-text">{stats.totalCompletions}</p>
            <p className="text-[10px] text-text-muted mt-0.5">{stats.missedDaysCount} missed days</p>
          </div>
        </div>

        {/* 52-Week Contribution Heatmap for this Habit */}
        <div>
          <CalendarHeatmap habitId={habit.id} weeksCount={52} />
        </div>

        {/* Metadata Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-surface-subtle/50 border border-border rounded-xl text-xs">
          <div>
            <span className="font-semibold text-text-muted block">Frequency</span>
            <p className="font-bold text-text mt-0.5 capitalize">{habit.frequencyType}</p>
          </div>
          <div>
            <span className="font-semibold text-text-muted block">Difficulty & XP</span>
            <p className="font-bold text-text mt-0.5 capitalize">{habit.difficulty} difficulty</p>
          </div>
          <div>
            <span className="font-semibold text-text-muted block">Grace Period</span>
            <p className="font-bold text-text mt-0.5">{habit.gracePeriodDays} Day Streak Forgiveness</p>
          </div>
        </div>

        {habit.notes && (
          <div className="p-3 bg-surface-subtle border border-border rounded-xl">
            <span className="text-[11px] font-bold text-text-muted uppercase tracking-wider block mb-1">
              Habit Notes
            </span>
            <p className="text-xs text-text leading-relaxed">{habit.notes}</p>
          </div>
        )}
      </div>
    </Modal>
  );
};
