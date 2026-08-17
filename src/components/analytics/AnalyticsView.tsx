import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { getLastNDays, parseDateStr, getTodayDateStr } from '../../utils/helpers';
import { isHabitScheduledForDate, calculateHabitStreaks } from '../../utils/analytics';
import { InsightCards } from './InsightCards';
import { 
  BarChart3, 
  TrendingUp, 
  Flame, 
  Trophy, 
  CheckCircle2, 
  XCircle, 
  Calendar, 
  Sparkles
} from '../common/Icon';

export const AnalyticsView: React.FC = () => {
  const { habits, completions, categories } = useApp();
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '365d'>('30d');
  const [hoveredPoint, setHoveredPoint] = useState<{ date: string; label: string; rate: number; completed: number; scheduled: number; x: number; y: number } | null>(null);

  const todayStr = getTodayDateStr();

  const daysCount = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : timeRange === '90d' ? 90 : 365;
  const dateRange = useMemo(() => getLastNDays(daysCount, todayStr), [daysCount, todayStr]);

  // 1. Daily Completion Trend Data
  const trendData = useMemo(() => {
    return dateRange.map(dStr => {
      const d = parseDateStr(dStr);
      let scheduled = 0;
      let completed = 0;

      habits.forEach(h => {
        if (isHabitScheduledForDate(h, dStr)) {
          scheduled++;
          const c = completions.find(comp => comp.habitId === h.id && comp.date === dStr);
          if (c && c.completed && c.value >= h.targetValue) {
            completed++;
          }
        }
      });

      const rate = scheduled > 0 ? Math.round((completed / scheduled) * 100) : 0;

      return {
        date: dStr,
        label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        completed,
        scheduled,
        rate,
      };
    });
  }, [dateRange, habits, completions]);

  // 2. Day-of-Week Consistency Data (Mon-Sun)
  const dayOfWeekData = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const counts = days.map(name => ({ name, completed: 0, scheduled: 0 }));

    dateRange.forEach(dStr => {
      const d = parseDateStr(dStr);
      const dayIndex = d.getDay();

      habits.forEach(h => {
        if (isHabitScheduledForDate(h, dStr)) {
          counts[dayIndex].scheduled++;
          const c = completions.find(comp => comp.habitId === h.id && comp.date === dStr);
          if (c && c.completed && c.value >= h.targetValue) {
            counts[dayIndex].completed++;
          }
        }
      });
    });

    // Reorder Mon to Sun
    const ordered = [counts[1], counts[2], counts[3], counts[4], counts[5], counts[6], counts[0]];
    return ordered.map(item => ({
      day: item.name,
      rate: item.scheduled > 0 ? Math.round((item.completed / item.scheduled) * 100) : 0,
      completed: item.completed,
      scheduled: item.scheduled,
    }));
  }, [dateRange, habits, completions]);

  // 3. Category Breakdown Data
  const categoryData = useMemo(() => {
    return categories.map(cat => {
      const catHabits = habits.filter(h => h.categoryId === cat.id);
      let catCompleted = 0;
      let catScheduled = 0;

      dateRange.forEach(dStr => {
        catHabits.forEach(h => {
          if (isHabitScheduledForDate(h, dStr)) {
            catScheduled++;
            const c = completions.find(comp => comp.habitId === h.id && comp.date === dStr);
            if (c && c.completed && c.value >= h.targetValue) {
              catCompleted++;
            }
          }
        });
      });

      return {
        name: cat.name,
        color: cat.color,
        completed: catCompleted,
        scheduled: catScheduled,
        rate: catScheduled > 0 ? Math.round((catCompleted / catScheduled) * 100) : 0,
      };
    }).filter(c => c.scheduled > 0);
  }, [categories, habits, completions, dateRange]);

  // 4. Overall Summary Metrics
  const summaryMetrics = useMemo(() => {
    let totalScheduled = 0;
    let totalCompleted = 0;
    let maxCurrentStreak = 0;
    let maxLongestStreak = 0;

    dateRange.forEach(dStr => {
      habits.forEach(h => {
        if (isHabitScheduledForDate(h, dStr)) {
          totalScheduled++;
          const c = completions.find(comp => comp.habitId === h.id && comp.date === dStr);
          if (c && c.completed && c.value >= h.targetValue) {
            totalCompleted++;
          }
        }
      });
    });

    habits.forEach(h => {
      const stats = calculateHabitStreaks(h, completions);
      if (stats.currentStreak > maxCurrentStreak) maxCurrentStreak = stats.currentStreak;
      if (stats.longestStreak > maxLongestStreak) maxLongestStreak = stats.longestStreak;
    });

    const consistencyRate = totalScheduled > 0 ? Math.round((totalCompleted / totalScheduled) * 100) : 0;
    const totalMissed = Math.max(0, totalScheduled - totalCompleted);

    return {
      consistencyRate,
      totalCompleted,
      totalMissed,
      maxCurrentStreak,
      maxLongestStreak,
      totalDays: dateRange.length,
    };
  }, [dateRange, habits, completions]);

  // 5. Best vs Most Missed Habits
  const habitRankings = useMemo(() => {
    return habits.map(h => {
      const stats = calculateHabitStreaks(h, completions);
      return {
        habit: h,
        stats,
      };
    }).sort((a, b) => b.stats.completionRate30d - a.stats.completionRate30d);
  }, [habits, completions]);

  // SVG Trend Chart Coordinates Generator
  const svgWidth = 800;
  const svgHeight = 220;
  const paddingX = 40;
  const paddingY = 20;

  const points = useMemo(() => {
    if (trendData.length === 0) return [];
    const stepX = (svgWidth - paddingX * 2) / Math.max(1, trendData.length - 1);
    return trendData.map((d, i) => {
      const x = paddingX + i * stepX;
      const y = svgHeight - paddingY - (d.rate / 100) * (svgHeight - paddingY * 2);
      return { ...d, x, y };
    });
  }, [trendData]);

  const svgPath = useMemo(() => {
    if (points.length === 0) return '';
    return points.reduce((acc, p, i) => {
      if (i === 0) return `M ${p.x} ${p.y}`;
      // Smooth cubic bezier
      const prev = points[i - 1];
      const cx1 = prev.x + (p.x - prev.x) / 2;
      const cy1 = prev.y;
      const cx2 = prev.x + (p.x - prev.x) / 2;
      const cy2 = p.y;
      return `${acc} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${p.x} ${p.y}`;
    }, '');
  }, [points]);

  const svgAreaPath = useMemo(() => {
    if (points.length === 0) return '';
    const last = points[points.length - 1];
    const first = points[0];
    return `${svgPath} L ${last.x} ${svgHeight - paddingY} L ${first.x} ${svgHeight - paddingY} Z`;
  }, [svgPath, points]);

  return (
    <div className="space-y-6">
      {/* Top Header & Range Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-text">Analytics & Intelligence</h2>
          <p className="text-xs text-text-muted mt-0.5">
            Interactive metrics, completion trends, and consistency rankings
          </p>
        </div>

        {/* Time Range Selector */}
        <div className="flex items-center bg-surface-subtle border border-border p-1 rounded-xl">
          {[
            { id: '7d', label: '7 Days' },
            { id: '30d', label: '30 Days' },
            { id: '90d', label: '90 Days' },
            { id: '365d', label: '1 Year' },
          ].map(r => (
            <button
              key={r.id}
              onClick={() => setTimeRange(r.id as typeof timeRange)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                timeRange === r.id
                  ? 'bg-surface text-text shadow-sm'
                  : 'text-text-muted hover:text-text'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* 6 Top Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="p-3.5 bg-surface border border-border rounded-xl shadow-subtle">
          <span className="text-[10px] font-bold uppercase text-text-muted flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5 text-primary" />
            <span>Consistency</span>
          </span>
          <p className="text-xl font-display font-extrabold text-text mt-1">{summaryMetrics.consistencyRate}%</p>
          <span className="text-[10px] text-text-muted">{timeRange} average</span>
        </div>

        <div className="p-3.5 bg-surface border border-border rounded-xl shadow-subtle">
          <span className="text-[10px] font-bold uppercase text-text-muted flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-amber-500" />
            <span>Current Streak</span>
          </span>
          <p className="text-xl font-display font-extrabold text-text mt-1">{summaryMetrics.maxCurrentStreak}d</p>
          <span className="text-[10px] text-text-muted">Top active</span>
        </div>

        <div className="p-3.5 bg-surface border border-border rounded-xl shadow-subtle">
          <span className="text-[10px] font-bold uppercase text-text-muted flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5 text-emerald-500" />
            <span>Best Streak</span>
          </span>
          <p className="text-xl font-display font-extrabold text-text mt-1">{summaryMetrics.maxLongestStreak}d</p>
          <span className="text-[10px] text-text-muted">Record unbroken</span>
        </div>

        <div className="p-3.5 bg-surface border border-border rounded-xl shadow-subtle">
          <span className="text-[10px] font-bold uppercase text-text-muted flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            <span>Completions</span>
          </span>
          <p className="text-xl font-display font-extrabold text-emerald-500 mt-1">{summaryMetrics.totalCompleted}</p>
          <span className="text-[10px] text-text-muted">Habits logged</span>
        </div>

        <div className="p-3.5 bg-surface border border-border rounded-xl shadow-subtle">
          <span className="text-[10px] font-bold uppercase text-text-muted flex items-center gap-1">
            <XCircle className="w-3.5 h-3.5 text-rose-500" />
            <span>Missed</span>
          </span>
          <p className="text-xl font-display font-extrabold text-rose-500 mt-1">{summaryMetrics.totalMissed}</p>
          <span className="text-[10px] text-text-muted">Skipped routines</span>
        </div>

        <div className="p-3.5 bg-surface border border-border rounded-xl shadow-subtle">
          <span className="text-[10px] font-bold uppercase text-text-muted flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-cyan-500" />
            <span>Tracked</span>
          </span>
          <p className="text-xl font-display font-extrabold text-text mt-1">{summaryMetrics.totalDays}d</p>
          <span className="text-[10px] text-text-muted">Active span</span>
        </div>
      </div>

      {/* Chart 1: Daily Completion Trend Line (Pure Animated SVG) */}
      <div className="bg-surface border border-border rounded-2xl p-5 shadow-card relative">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-text">Daily Completion Trend</h3>
            <p className="text-xs text-text-muted mt-0.5">Overall daily completion percentage over time</p>
          </div>
          <span className="text-xs font-mono font-bold px-2 py-1 rounded bg-surface-subtle border border-border text-primary">
            {timeRange} Trend
          </span>
        </div>

        <div className="w-full overflow-hidden relative">
          <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-56 sm:h-64 overflow-visible">
            <defs>
              <linearGradient id="svgTrendGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366F1" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#6366F1" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Grid lines */}
            {[0, 25, 50, 75, 100].map(val => {
              const y = svgHeight - paddingY - (val / 100) * (svgHeight - paddingY * 2);
              return (
                <g key={val}>
                  <line x1={paddingX} y1={y} x2={svgWidth - paddingX} y2={y} stroke="currentColor" className="text-border/60" strokeDasharray="3 3" />
                  <text x={paddingX - 10} y={y + 3} fontSize="10" fill="var(--text-muted)" textAnchor="end">{val}%</text>
                </g>
              );
            })}

            {/* Area Fill */}
            {svgAreaPath && (
              <path d={svgAreaPath} fill="url(#svgTrendGrad)" />
            )}

            {/* Stroke Line */}
            {svgPath && (
              <path d={svgPath} fill="none" stroke="#6366F1" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            )}

            {/* Hover Points */}
            {points.map((p, idx) => (
              <circle
                key={idx}
                cx={p.x}
                cy={p.y}
                r={hoveredPoint?.date === p.date ? 6 : 3.5}
                className="fill-surface stroke-primary cursor-pointer transition-all duration-150"
                strokeWidth="2.5"
                onMouseEnter={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  setHoveredPoint({ ...p, x: rect.left + rect.width / 2, y: rect.top });
                }}
                onMouseLeave={() => setHoveredPoint(null)}
              />
            ))}
          </svg>

          {/* Hover Tooltip Popup */}
          {hoveredPoint && (
            <div 
              className="fixed z-50 pointer-events-none transform -translate-x-1/2 -translate-y-full mb-2 bg-text text-background text-xs rounded-xl p-2.5 shadow-xl border border-border"
              style={{ left: hoveredPoint.x, top: hoveredPoint.y - 10 }}
            >
              <p className="font-bold text-[11px]">{hoveredPoint.label} ({hoveredPoint.date})</p>
              <p className="text-[11px] font-mono text-primary font-bold">{hoveredPoint.rate}% Completed</p>
              <p className="text-[10px] opacity-75">{hoveredPoint.completed} of {hoveredPoint.scheduled} habits</p>
            </div>
          )}
        </div>
      </div>

      {/* Grid: Day-of-Week Matrix + Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Day of Week Consistency SVG Bar Chart */}
        <div className="bg-surface border border-border rounded-2xl p-5 shadow-card">
          <h3 className="text-base font-bold text-text">Day-of-Week Consistency</h3>
          <p className="text-xs text-text-muted mt-0.5 mb-4">Monday through Sunday performance averages</p>

          <div className="h-56 flex items-end justify-between gap-2 px-2 pt-4">
            {dayOfWeekData.map((d, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                <span className="text-[10px] font-mono font-bold text-text opacity-0 group-hover:opacity-100 transition-opacity">
                  {d.rate}%
                </span>
                <div className="w-full bg-surface-subtle rounded-t-xl h-36 flex items-end overflow-hidden border border-border/40">
                  <div
                    className="w-full bg-gradient-to-t from-primary to-secondary rounded-t-lg transition-all duration-700 ease-out group-hover:brightness-110"
                    style={{ height: `${Math.max(4, d.rate)}%` }}
                  />
                </div>
                <span className="text-xs font-bold text-text-muted">{d.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Category Performance Breakdown */}
        <div className="bg-surface border border-border rounded-2xl p-5 shadow-card flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-text">Category Consistency</h3>
            <p className="text-xs text-text-muted mt-0.5 mb-4">Completion rates partitioned by domain</p>
          </div>

          <div className="space-y-3">
            {categoryData.map(c => (
              <div key={c.name} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                    <span className="text-text">{c.name}</span>
                  </div>
                  <span className="font-mono text-text">{c.rate}% ({c.completed}/{c.scheduled})</span>
                </div>
                <div className="w-full bg-surface-subtle rounded-full h-2 overflow-hidden border border-border/40">
                  <div 
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${c.rate}%`, backgroundColor: c.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Best Performing vs Most Missed Habits */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-surface border border-border rounded-2xl p-5 shadow-card">
          <div className="flex items-center gap-2 mb-3">
            <Trophy className="w-4 h-4 text-emerald-500" />
            <h3 className="text-sm font-bold text-text">Best Performing Habits</h3>
          </div>
          <div className="space-y-2.5">
            {habitRankings.slice(0, 4).map(({ habit, stats }) => (
              <div key={habit.id} className="flex items-center justify-between p-2.5 rounded-xl bg-surface-subtle border border-border/60">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: habit.color }} />
                  <span className="text-xs font-semibold text-text truncate">{habit.name}</span>
                </div>
                <div className="flex items-center gap-2 font-mono text-xs">
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">{stats.completionRate30d}%</span>
                  <span className="text-[10px] text-text-muted">🔥 {stats.currentStreak}d</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-surface border border-border rounded-2xl p-5 shadow-card">
          <div className="flex items-center gap-2 mb-3">
            <XCircle className="w-4 h-4 text-rose-500" />
            <h3 className="text-sm font-bold text-text">Habits Requiring Attention</h3>
          </div>
          <div className="space-y-2.5">
            {habitRankings.slice(-4).reverse().map(({ habit, stats }) => (
              <div key={habit.id} className="flex items-center justify-between p-2.5 rounded-xl bg-surface-subtle border border-border/60">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: habit.color }} />
                  <span className="text-xs font-semibold text-text truncate">{habit.name}</span>
                </div>
                <div className="flex items-center gap-2 font-mono text-xs">
                  <span className="text-rose-500 font-bold">{stats.completionRate30d}%</span>
                  <span className="text-[10px] text-text-muted">{stats.missedDaysCount} missed</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Smart Insight Section */}
      <InsightCards />
    </div>
  );
};
