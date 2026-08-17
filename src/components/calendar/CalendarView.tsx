import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatDateStr, parseDateStr, getTodayDateStr } from '../../utils/helpers';
import { isHabitScheduledForDate } from '../../utils/analytics';
import { DayDetailModal } from './DayDetailModal';
import { HabitCard } from '../dashboard/HabitCard';
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar as CalendarIcon, 
  Check, 
  Smile, 
  Flame, 
  CheckCircle2 
} from '../common/Icon';
import { Habit } from '../../types';

export const CalendarView: React.FC = () => {
  const { habits, completions, journal } = useApp();

  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day'>('month');
  const [selectedDayModalDate, setSelectedDayModalDate] = useState<string | null>(null);

  const todayStr = getTodayDateStr();

  // Navigation handlers
  const prevPeriod = () => {
    const next = new Date(currentDate);
    if (viewMode === 'month') next.setMonth(next.getMonth() - 1);
    else if (viewMode === 'week') next.setDate(next.getDate() - 7);
    else next.setDate(next.getDate() - 1);
    setCurrentDate(next);
  };

  const nextPeriod = () => {
    const next = new Date(currentDate);
    if (viewMode === 'month') next.setMonth(next.getMonth() + 1);
    else if (viewMode === 'week') next.setDate(next.getDate() + 7);
    else next.setDate(next.getDate() + 1);
    setCurrentDate(next);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  // Month calculations
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);
  const startDayOfWeek = (firstDayOfMonth.getDay() + 6) % 7; // Adjust to Monday=0
  const daysInMonth = lastDayOfMonth.getDate();

  // Calendar cells matrix
  const calendarCells: {
    dateStr: string;
    dayNum: number;
    isCurrentMonth: boolean;
    isToday: boolean;
  }[] = [];

  // Previous month overflow days
  const prevMonthLastDay = new Date(year, month, 0).getDate();
  for (let i = startDayOfWeek - 1; i >= 0; i--) {
    const d = new Date(year, month - 1, prevMonthLastDay - i);
    calendarCells.push({
      dateStr: formatDateStr(d),
      dayNum: d.getDate(),
      isCurrentMonth: false,
      isToday: formatDateStr(d) === todayStr,
    });
  }

  // Current month days
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month, d);
    const dStr = formatDateStr(date);
    calendarCells.push({
      dateStr: dStr,
      dayNum: d,
      isCurrentMonth: true,
      isToday: dStr === todayStr,
    });
  }

  // Next month overflow days (fill to complete 35 or 42 cells)
  const remainingCells = (7 - (calendarCells.length % 7)) % 7;
  for (let d = 1; d <= remainingCells; d++) {
    const date = new Date(year, month + 1, d);
    calendarCells.push({
      dateStr: formatDateStr(date),
      dayNum: d,
      isCurrentMonth: false,
      isToday: formatDateStr(date) === todayStr,
    });
  }

  // Mood emoji mapping
  const moodEmojiMap: Record<number, string> = {
    1: '😞',
    2: '😕',
    3: '😐',
    4: '🙂',
    5: '😄',
  };

  return (
    <div className="space-y-6">
      {/* Calendar Header */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-text">Calendar & Timeline</h2>
          <p className="text-xs text-text-muted mt-0.5">
            View historical streaks, completed routines, and mood logs
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-surface-subtle border border-border p-1 rounded-xl">
            {(['month', 'week', 'day'] as const).map(mode => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-all ${
                  viewMode === mode
                    ? 'bg-surface text-text shadow-sm'
                    : 'text-text-muted hover:text-text'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          {/* Navigation */}
          <div className="flex items-center gap-1">
            <button
              onClick={goToToday}
              className="px-3 py-1.5 rounded-xl bg-surface border border-border text-text hover:bg-surface-subtle text-xs font-semibold transition-colors"
            >
              Today
            </button>
            <button
              onClick={prevPeriod}
              className="p-1.5 rounded-xl bg-surface border border-border text-text-muted hover:text-text hover:bg-surface-subtle transition-colors"
              aria-label="Previous period"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={nextPeriod}
              className="p-1.5 rounded-xl bg-surface border border-border text-text-muted hover:text-text hover:bg-surface-subtle transition-colors"
              aria-label="Next period"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Month Title */}
      <div className="text-center sm:text-left">
        <h3 className="text-lg font-bold font-display text-text">
          {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </h3>
      </div>

      {/* View: Month Grid */}
      {viewMode === 'month' && (
        <div className="bg-surface border border-border rounded-2xl shadow-card overflow-hidden">
          {/* Day of Week Headers */}
          <div className="grid grid-cols-7 border-b border-border bg-surface-subtle/60 text-center py-2.5 text-xs font-bold text-text-muted">
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
            <span>Sun</span>
          </div>

          {/* Grid Cells */}
          <div className="grid grid-cols-7 divide-x divide-y divide-border/60">
            {calendarCells.map((cell, idx) => {
              const scheduled = habits.filter(h => isHabitScheduledForDate(h, cell.dateStr));
              let completed = 0;
              const completedHabits: Habit[] = [];

              scheduled.forEach(h => {
                const c = completions.find(comp => comp.habitId === h.id && comp.date === cell.dateStr);
                if (c && c.completed && c.value >= h.targetValue) {
                  completed++;
                  completedHabits.push(h);
                }
              });

              const dayJournal = journal.find(j => j.date === cell.dateStr);
              const isPerfect = scheduled.length > 0 && completed === scheduled.length;

              return (
                <div
                  key={idx}
                  onClick={() => setSelectedDayModalDate(cell.dateStr)}
                  className={`min-h-[90px] sm:min-h-[110px] p-2 flex flex-col justify-between cursor-pointer transition-colors ${
                    cell.isCurrentMonth
                      ? 'bg-surface hover:bg-surface-subtle/50'
                      : 'bg-surface-subtle/20 text-text-subtle opacity-50'
                  } ${cell.isToday ? 'ring-2 ring-inset ring-primary' : ''}`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-bold font-mono px-1.5 py-0.5 rounded-md ${
                        cell.isToday
                          ? 'bg-primary text-white'
                          : cell.isCurrentMonth ? 'text-text' : 'text-text-subtle'
                      }`}
                    >
                      {cell.dayNum}
                    </span>

                    {/* Mood badge */}
                    {dayJournal && (
                      <span className="text-xs" title={`Mood: ${dayJournal.mood}/5`}>
                        {moodEmojiMap[dayJournal.mood] || '🙂'}
                      </span>
                    )}
                  </div>

                  {/* Habit Completion Dots/Badges */}
                  <div className="my-1 flex-1 flex flex-col justify-end space-y-1">
                    {scheduled.length > 0 ? (
                      <div>
                        {/* Dot indicator row */}
                        <div className="flex items-center gap-1 flex-wrap">
                          {completedHabits.slice(0, 5).map(h => (
                            <div
                              key={h.id}
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: h.color }}
                              title={h.name}
                            />
                          ))}
                          {completedHabits.length > 5 && (
                            <span className="text-[9px] font-mono text-text-muted">
                              +{completedHabits.length - 5}
                            </span>
                          )}
                        </div>

                        {/* Completion fraction tag */}
                        <div className="mt-1 flex items-center justify-between">
                          <span className={`text-[10px] font-mono font-semibold ${
                            isPerfect ? 'text-emerald-500 font-bold' : 'text-text-muted'
                          }`}>
                            {completed}/{scheduled.length}
                          </span>
                          {isPerfect && (
                            <span className="text-[9px] px-1 rounded bg-emerald-500/10 text-emerald-500 font-bold">
                              100%
                            </span>
                          )}
                        </div>
                      </div>
                    ) : (
                      <span className="text-[10px] text-text-subtle italic">No tasks</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* View: Week Grid */}
      {viewMode === 'week' && (
        <div className="bg-surface border border-border rounded-2xl p-5 shadow-card space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
            {[0, 1, 2, 3, 4, 5, 6].map(offset => {
              const d = new Date(currentDate);
              const dayOfWeek = (d.getDay() + 6) % 7;
              d.setDate(d.getDate() - dayOfWeek + offset);
              const dStr = formatDateStr(d);
              const isToday = dStr === todayStr;

              const scheduled = habits.filter(h => isHabitScheduledForDate(h, dStr));

              return (
                <div 
                  key={offset}
                  onClick={() => setSelectedDayModalDate(dStr)}
                  className={`p-3 rounded-xl border flex flex-col cursor-pointer transition-all hover:shadow-subtle ${
                    isToday ? 'border-primary bg-primary/[0.03]' : 'border-border bg-surface-subtle/40'
                  }`}
                >
                  <div className="flex items-center justify-between border-b border-border/60 pb-2 mb-2">
                    <span className="text-xs font-bold text-text">
                      {d.toLocaleDateString('en-US', { weekday: 'short' })}
                    </span>
                    <span className={`text-xs font-mono font-bold px-1.5 py-0.5 rounded ${
                      isToday ? 'bg-primary text-white' : 'text-text-muted'
                    }`}>
                      {d.getDate()}
                    </span>
                  </div>

                  <div className="space-y-1.5 flex-1">
                    {scheduled.map(h => {
                      const c = completions.find(comp => comp.habitId === h.id && comp.date === dStr);
                      const isDone = c && c.completed && c.value >= h.targetValue;
                      return (
                        <div
                          key={h.id}
                          className={`flex items-center gap-1.5 p-1.5 rounded-lg text-xs font-medium ${
                            isDone ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-text-muted'
                          }`}
                        >
                          <div
                            className={`w-3.5 h-3.5 rounded flex items-center justify-center text-[10px] ${
                              isDone ? 'bg-emerald-500 text-white' : 'border border-border'
                            }`}
                          >
                            {isDone && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                          </div>
                          <span className="truncate flex-1">{h.name}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* View: Single Day View */}
      {viewMode === 'day' && (
        <div className="bg-surface border border-border rounded-2xl p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <div>
              <h3 className="text-base font-bold text-text">
                {currentDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
              </h3>
              <p className="text-xs text-text-muted">Direct routine inspection</p>
            </div>
            <button
              onClick={() => setSelectedDayModalDate(formatDateStr(currentDate))}
              className="px-3 py-1.5 rounded-xl bg-primary text-white text-xs font-semibold shadow-card"
            >
              Open Day Drill-Down
            </button>
          </div>

          <div className="space-y-3">
            {habits
              .filter(h => isHabitScheduledForDate(h, formatDateStr(currentDate)))
              .map(h => (
                <HabitCard key={h.id} habit={h} dateStr={formatDateStr(currentDate)} />
              ))}
          </div>
        </div>
      )}

      {/* Drill-down Modal */}
      <DayDetailModal
        dateStr={selectedDayModalDate}
        onClose={() => setSelectedDayModalDate(null)}
      />
    </div>
  );
};
