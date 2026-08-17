import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Habit, HabitCompletion } from '../../types';
import { formatDateStr, parseDateStr, getTodayDateStr } from '../../utils/helpers';
import { isHabitScheduledForDate } from '../../utils/analytics';

interface CalendarHeatmapProps {
  habitId?: string; // If provided, shows heatmap for this specific habit. Otherwise, shows all habits.
  weeksCount?: number;
}

export const CalendarHeatmap: React.FC<CalendarHeatmapProps> = ({ habitId, weeksCount = 52 }) => {
  const { habits, completions, setSelectedDate } = useApp();
  const [hoveredCell, setHoveredCell] = useState<{
    dateStr: string;
    completed: number;
    total: number;
    percent: number;
    x: number;
    y: number;
  } | null>(null);

  const todayStr = getTodayDateStr();
  const today = parseDateStr(todayStr);

  // Generate matrix of days for the past `weeksCount` weeks
  // Start from Sunday of weeksCount weeks ago
  const totalDays = weeksCount * 7;
  const days: {
    dateStr: string;
    dayOfWeek: number;
    isScheduled: boolean;
    completedCount: number;
    totalScheduled: number;
    intensity: number; // 0 to 4
  }[] = [];

  const startDate = new Date(today);
  startDate.setDate(startDate.getDate() - totalDays + (6 - today.getDay()));

  const targetHabits = habitId 
    ? habits.filter(h => h.id === habitId) 
    : habits.filter(h => !h.isArchived && !h.isPaused);

  for (let i = 0; i < totalDays; i++) {
    const d = new Date(startDate);
    d.setDate(d.getDate() + i);
    const dStr = formatDateStr(d);
    const dayOfWeek = d.getDay(); // 0=Sun, 1=Mon, ..., 6=Sat

    let completed = 0;
    let scheduled = 0;

    targetHabits.forEach(h => {
      if (isHabitScheduledForDate(h, dStr)) {
        scheduled++;
        const c = completions.find(comp => comp.habitId === h.id && comp.date === dStr);
        if (c && c.completed && c.value >= h.targetValue) {
          completed++;
        }
      }
    });

    const rate = scheduled > 0 ? (completed / scheduled) : 0;
    let intensity = 0;
    if (scheduled > 0) {
      if (rate === 0) intensity = 0;
      else if (rate <= 0.35) intensity = 1;
      else if (rate <= 0.70) intensity = 2;
      else if (rate < 1.0) intensity = 3;
      else intensity = 4;
    }

    days.push({
      dateStr: dStr,
      dayOfWeek,
      isScheduled: scheduled > 0,
      completedCount: completed,
      totalScheduled: scheduled,
      intensity,
    });
  }

  // Split into columns (weeks) of 7 days
  const weeks: typeof days[] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  // Color mappings for intensity
  const getIntensityColor = (intensity: number, isScheduled: boolean) => {
    if (!isScheduled) return 'bg-border-subtle/40';
    switch (intensity) {
      case 0: return 'bg-surface-subtle border border-border/80';
      case 1: return 'bg-indigo-300 dark:bg-indigo-950/80 border border-indigo-500/20';
      case 2: return 'bg-indigo-400 dark:bg-indigo-800/80 border border-indigo-500/40';
      case 3: return 'bg-indigo-600 dark:bg-indigo-600 border border-indigo-400/50';
      case 4: return 'bg-indigo-500 dark:bg-indigo-500 border border-indigo-300 shadow-sm';
      default: return 'bg-surface-subtle';
    }
  };

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  return (
    <div className="bg-surface border border-border rounded-2xl p-5 shadow-card overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h4 className="text-sm font-bold text-text">Consistency Heatmap</h4>
          <p className="text-xs text-text-muted mt-0.5">52-week activity distribution</p>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-1.5 text-[10px] text-text-muted font-medium">
          <span>Less</span>
          <div className="w-2.5 h-2.5 rounded-sm bg-surface-subtle border border-border" />
          <div className="w-2.5 h-2.5 rounded-sm bg-indigo-300 dark:bg-indigo-950" />
          <div className="w-2.5 h-2.5 rounded-sm bg-indigo-400 dark:bg-indigo-800" />
          <div className="w-2.5 h-2.5 rounded-sm bg-indigo-600 dark:bg-indigo-600" />
          <div className="w-2.5 h-2.5 rounded-sm bg-indigo-500 dark:bg-indigo-500" />
          <span>More</span>
        </div>
      </div>

      {/* Heatmap Grid Container with horizontal scroll */}
      <div className="overflow-x-auto pb-2 custom-scrollbar relative">
        <div className="inline-flex flex-col gap-1 min-w-[700px]">
          {/* Day rows (0=Sun to 6=Sat) */}
          {[0, 1, 2, 3, 4, 5, 6].map(dayIndex => {
            const dayLabel = dayIndex === 1 ? 'Mon' : dayIndex === 3 ? 'Wed' : dayIndex === 5 ? 'Fri' : '';
            return (
              <div key={dayIndex} className="flex items-center gap-1">
                {/* Day label */}
                <span className="w-6 text-[9px] font-mono font-medium text-text-subtle select-none">
                  {dayLabel}
                </span>

                {/* Week Cells */}
                {weeks.map((week, wIdx) => {
                  const day = week[dayIndex];
                  if (!day) return <div key={wIdx} className="w-3 h-3" />;
                  
                  const isToday = day.dateStr === todayStr;

                  return (
                    <div
                      key={wIdx}
                      onClick={() => setSelectedDate(day.dateStr)}
                      onMouseEnter={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        setHoveredCell({
                          dateStr: day.dateStr,
                          completed: day.completedCount,
                          total: day.totalScheduled,
                          percent: day.totalScheduled > 0 ? Math.round((day.completedCount / day.totalScheduled) * 100) : 0,
                          x: rect.left + rect.width / 2,
                          y: rect.top,
                        });
                      }}
                      onMouseLeave={() => setHoveredCell(null)}
                      className={`w-3 h-3 rounded-[3px] cursor-pointer transition-all duration-150 hover:scale-125 hover:z-20 ${getIntensityColor(
                        day.intensity,
                        day.isScheduled
                      )} ${isToday ? 'ring-1 ring-primary ring-offset-1' : ''}`}
                    />
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* Hover Tooltip Popup */}
      {hoveredCell && (
        <div 
          className="fixed z-50 pointer-events-none transform -translate-x-1/2 -translate-y-full mb-2 bg-text text-background text-xs rounded-lg px-2.5 py-1.5 shadow-lg border border-border"
          style={{ left: hoveredCell.x, top: hoveredCell.y - 8 }}
        >
          <div className="font-bold text-[11px] whitespace-nowrap">
            {hoveredCell.dateStr}
          </div>
          <div className="text-[10px] opacity-80 whitespace-nowrap">
            {hoveredCell.total > 0
              ? `${hoveredCell.completed} / ${hoveredCell.total} habits completed (${hoveredCell.percent}%)`
              : 'No scheduled habits'}
          </div>
        </div>
      )}
    </div>
  );
};
