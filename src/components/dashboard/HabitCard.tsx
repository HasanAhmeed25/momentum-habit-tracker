import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Habit } from '../../types';
import { Icon } from '../common/Icon';
import { calculateHabitStreaks } from '../../utils/analytics';
import { getTodayDateStr } from '../../utils/helpers';
import { 
  Check, 
  Plus, 
  Minus, 
  Flame, 
  Play, 
  Clock, 
  MoreVertical, 
  Pin, 
  Edit3, 
  BarChart2, 
  PauseCircle, 
  PlayCircle, 
  Archive, 
  Trash2,
  Bell
} from '../common/Icon';

interface HabitCardProps {
  habit: Habit;
  dateStr?: string;
}

export const HabitCard: React.FC<HabitCardProps> = ({ habit, dateStr = getTodayDateStr() }) => {
  const { 
    completions, 
    toggleHabitCompletion, 
    categories, 
    setSelectedHabitForDetail, 
    setSelectedHabitForTimer,
    setEditingHabit,
    setIsNewHabitModalOpen,
    updateHabit,
    deleteHabit,
    archiveHabit,
    pauseHabit,
    resumeHabit
  } = useApp();

  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const completion = completions.find(c => c.habitId === habit.id && c.date === dateStr);
  const isDone = completion ? completion.completed && completion.value >= habit.targetValue : false;
  const currentValue = completion ? completion.value : 0;

  const category = categories.find(c => c.id === habit.categoryId);
  const streakStats = calculateHabitStreaks(habit, completions);

  // Stepper increment / decrement for numeric habits
  const handleIncrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextVal = Math.min(habit.targetValue * 2, currentValue + 1);
    toggleHabitCompletion(habit.id, dateStr, nextVal);
  };

  const handleDecrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextVal = Math.max(0, currentValue - 1);
    toggleHabitCompletion(habit.id, dateStr, nextVal);
  };

  return (
    <div 
      className={`group relative bg-surface border rounded-2xl p-4 sm:p-5 shadow-card hover:shadow-card-hover transition-all duration-200 ${
        isDone 
          ? 'border-primary/30 bg-primary/[0.02]' 
          : 'border-border hover:border-border/90'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        {/* Left: Icon & Main Info */}
        <div 
          className="flex items-start gap-3.5 flex-1 min-w-0 cursor-pointer"
          onClick={() => setSelectedHabitForDetail(habit)}
        >
          {/* Icon Badge */}
          <div 
            className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 shadow-sm transition-transform duration-200 group-hover:scale-105"
            style={{ 
              backgroundColor: `${habit.color}18`, 
              color: habit.color 
            }}
          >
            <Icon name={habit.icon} size={22} />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className={`text-sm sm:text-base font-bold tracking-tight truncate ${
                isDone ? 'text-text' : 'text-text'
              }`}>
                {habit.name}
              </h4>
              {habit.isPinned && (
                <Pin className="w-3.5 h-3.5 text-primary fill-primary shrink-0" />
              )}
            </div>

            {habit.description && (
              <p className="text-xs text-text-muted mt-0.5 line-clamp-1">
                {habit.description}
              </p>
            )}

            {/* Badges row */}
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              {/* Category */}
              {category && (
                <span 
                  className="text-[11px] font-medium px-2 py-0.5 rounded-md flex items-center gap-1"
                  style={{ 
                    backgroundColor: `${category.color}14`, 
                    color: category.color 
                  }}
                >
                  <Icon name={category.icon} size={11} />
                  <span>{category.name}</span>
                </span>
              )}

              {/* Streak Badge */}
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                <span>{streakStats.currentStreak} day streak</span>
              </span>

              {/* Reminder time */}
              {habit.remindersEnabled && habit.reminders.length > 0 && (
                <span className="text-[10px] font-mono font-medium px-1.5 py-0.5 rounded bg-surface-subtle text-text-muted border border-border flex items-center gap-1">
                  <Bell className="w-3 h-3 text-text-subtle" />
                  <span>{habit.reminders[0]}</span>
                </span>
              )}

              {/* Habit Stacking */}
              {habit.habitStackTrigger && (
                <span className="text-[10px] text-text-subtle italic truncate max-w-[150px]">
                  ↳ {habit.habitStackTrigger}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right: Actions & Completion Control */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Numeric Stepper Controller */}
          {habit.goalType === 'numeric' && (
            <div className="flex items-center gap-1.5 bg-surface-subtle border border-border p-1 rounded-xl">
              <button
                onClick={handleDecrement}
                disabled={currentValue <= 0}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-text-muted hover:text-text hover:bg-surface disabled:opacity-30 transition-colors"
                aria-label="Decrease value"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>

              <div className="px-1.5 text-center min-w-[48px]">
                <span className="text-xs font-bold font-mono text-text">
                  {currentValue}
                </span>
                <span className="text-[10px] text-text-muted font-mono">
                  /{habit.targetValue}
                </span>
              </div>

              <button
                onClick={handleIncrement}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-text-muted hover:text-text hover:bg-surface transition-colors"
                aria-label="Increase value"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Duration Habit Timer Launcher */}
          {habit.goalType === 'duration' && (
            <button
              onClick={() => setSelectedHabitForTimer(habit)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-subtle hover:bg-primary/10 text-text-muted hover:text-primary border border-border text-xs font-semibold transition-all"
              title="Launch duration timer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span className="font-mono">{isDone ? `${habit.targetValue}m` : `${currentValue}/${habit.targetValue}m`}</span>
            </button>
          )}

          {/* Main Completion Checkbox Button */}
          <button
            onClick={() => toggleHabitCompletion(habit.id, dateStr)}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/40 ${
              isDone
                ? 'bg-primary text-white scale-105 shadow-glow'
                : 'bg-surface-subtle hover:bg-border text-text-subtle hover:text-text border border-border'
            }`}
            aria-label={isDone ? `Mark ${habit.name} incomplete` : `Mark ${habit.name} complete`}
          >
            {isDone ? (
              <Check className="w-5 h-5 stroke-[3] animate-scale-in" />
            ) : (
              <div className="w-4 h-4 rounded-md border-2 border-border-subtle group-hover:border-text-muted" />
            )}
          </button>

          {/* Options Dropdown Menu */}
          <div className="relative">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 rounded-xl text-text-muted hover:text-text hover:bg-surface-subtle transition-colors focus:outline-none"
              aria-label="More habit options"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {isMenuOpen && (
              <>
                <div 
                  className="fixed inset-0 z-30"
                  onClick={() => setIsMenuOpen(false)}
                />
                <div className="absolute right-0 mt-1 w-48 bg-surface border border-border rounded-xl shadow-modal z-40 py-1 divide-y divide-border/60 animate-scale-in text-xs font-medium">
                  <div className="py-1">
                    <button
                      onClick={() => {
                        setSelectedHabitForDetail(habit);
                        setIsMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-text hover:bg-surface-subtle transition-colors text-left"
                    >
                      <BarChart2 className="w-4 h-4 text-primary" />
                      <span>View Analytics & Heatmap</span>
                    </button>
                    <button
                      onClick={() => {
                        setEditingHabit(habit);
                        setIsNewHabitModalOpen(true);
                        setIsMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-text hover:bg-surface-subtle transition-colors text-left"
                    >
                      <Edit3 className="w-4 h-4 text-indigo-500" />
                      <span>Edit Habit</span>
                    </button>
                    <button
                      onClick={() => {
                        updateHabit(habit.id, { isPinned: !habit.isPinned });
                        setIsMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-text hover:bg-surface-subtle transition-colors text-left"
                    >
                      <Pin className="w-4 h-4 text-amber-500" />
                      <span>{habit.isPinned ? 'Unpin Habit' : 'Pin to Top'}</span>
                    </button>
                  </div>

                  <div className="py-1">
                    {habit.isPaused ? (
                      <button
                        onClick={() => {
                          resumeHabit(habit.id);
                          setIsMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-emerald-600 dark:text-emerald-400 hover:bg-surface-subtle transition-colors text-left"
                      >
                        <PlayCircle className="w-4 h-4" />
                        <span>Resume Habit</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          pauseHabit(habit.id);
                          setIsMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-amber-600 dark:text-amber-400 hover:bg-surface-subtle transition-colors text-left"
                      >
                        <PauseCircle className="w-4 h-4" />
                        <span>Pause Habit</span>
                      </button>
                    )}

                    <button
                      onClick={() => {
                        archiveHabit(habit.id);
                        setIsMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-text-muted hover:bg-surface-subtle transition-colors text-left"
                    >
                      <Archive className="w-4 h-4" />
                      <span>Archive Habit</span>
                    </button>

                    <button
                      onClick={() => {
                        deleteHabit(habit.id);
                        setIsMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-danger hover:bg-danger-subtle transition-colors text-left"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Delete Habit</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
