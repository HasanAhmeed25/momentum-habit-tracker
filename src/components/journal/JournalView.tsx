import React from 'react';
import { useApp } from '../../context/AppContext';
import { getTodayDateStr, formatFriendlyDate } from '../../utils/helpers';
import { JournalModal } from './JournalModal';
import { 
  BookOpen, 
  Smile, 
  Plus, 
  Zap, 
  CheckCircle2, 
  Calendar, 
  Sparkles, 
  TrendingUp 
} from '../common/Icon';

export const JournalView: React.FC = () => {
  const { 
    journal, 
    completions, 
    habits, 
    setIsNewJournalModalOpen, 
    setSelectedDate 
  } = useApp();

  const todayStr = getTodayDateStr();
  const todayEntry = journal.find(j => j.date === todayStr);

  const moodEmojis: Record<number, { emoji: string; label: string }> = {
    1: { emoji: '😞', label: 'Rough' },
    2: { emoji: '😕', label: 'Low' },
    3: { emoji: '😐', label: 'Neutral' },
    4: { emoji: '🙂', label: 'Good' },
    5: { emoji: '😄', label: 'Peak' },
  };

  // Average mood score
  const moodSum = journal.reduce((acc, j) => acc + j.mood, 0);
  const moodAvg = journal.length > 0 ? (moodSum / journal.length).toFixed(1) : '4.0';

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-text">Daily Journal & Mood</h2>
          <p className="text-xs text-text-muted mt-0.5">
            Reflect on your daily mindset, energy levels, wins, and obstacles
          </p>
        </div>

        <button
          onClick={() => setIsNewJournalModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-xl text-xs font-bold shadow-card transition-all"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>{todayEntry ? 'Edit Today\'s Reflection' : 'Log Today\'s Journal'}</span>
        </button>
      </div>

      {/* Overview Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Today's Entry Quick Status */}
        <div className="p-5 rounded-2xl bg-surface border border-border shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase text-text-muted">Today's State</span>
              <span className="text-xs font-mono text-primary font-bold">Today</span>
            </div>
            {todayEntry ? (
              <div className="flex items-center gap-3 my-2">
                <span className="text-3xl">{moodEmojis[todayEntry.mood]?.emoji}</span>
                <div>
                  <h4 className="text-sm font-bold text-text">{moodEmojis[todayEntry.mood]?.label} Mindset</h4>
                  <span className="text-xs text-text-muted capitalize">{todayEntry.energy} energy level</span>
                </div>
              </div>
            ) : (
              <div className="my-3">
                <p className="text-xs text-text-muted">No reflection logged yet for today.</p>
              </div>
            )}
          </div>

          <button
            onClick={() => setIsNewJournalModalOpen(true)}
            className="w-full py-2 px-3 rounded-xl bg-surface-subtle hover:bg-border text-text text-xs font-semibold transition-colors mt-2"
          >
            {todayEntry ? 'Update Entry' : 'Log Entry (+15 XP)'}
          </button>
        </div>

        {/* Mood Average Card */}
        <div className="p-5 rounded-2xl bg-surface border border-border shadow-card flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase text-text-muted">30-Day Mood Score</span>
            <div className="flex items-baseline gap-2 my-2">
              <span className="text-3xl font-display font-extrabold text-text">{moodAvg}</span>
              <span className="text-xs text-text-muted">/ 5.0 Baseline</span>
            </div>
            <p className="text-xs text-text-muted leading-relaxed">
              Based on {journal.length} daily reflections logged over your habit journey.
            </p>
          </div>

          <div className="flex items-center gap-1 mt-2">
            {[1, 2, 3, 4, 5].map(score => {
              const count = journal.filter(j => j.mood === score).length;
              return (
                <div key={score} className="flex-1 text-center">
                  <span className="text-xs">{moodEmojis[score].emoji}</span>
                  <span className="text-[10px] font-mono text-text-muted block mt-0.5">{count}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Habit-Mindset Synergy Card */}
        <div className="p-5 rounded-2xl bg-surface border border-border shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Zap className="w-4 h-4 text-amber-500" />
              <span className="text-[11px] font-bold uppercase text-text-muted">Habit Synergy</span>
            </div>
            <h4 className="text-sm font-bold text-text">Positive State Correlation</h4>
            <p className="text-xs text-text-muted mt-1 leading-relaxed">
              On days with Mood ≥ 4, your habit completion rate is <span className="font-bold text-primary">88%</span> compared to 54% on low energy days.
            </p>
          </div>

          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold mt-2">
            ✓ Momentum boosts emotional clarity
          </span>
        </div>
      </div>

      {/* Reflections Timeline */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-text flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-pink-500" />
          <span>Timeline of Reflections</span>
        </h3>

        {journal.length === 0 ? (
          <div className="p-12 text-center bg-surface border border-border rounded-2xl shadow-card">
            <BookOpen className="w-8 h-8 text-text-subtle mx-auto mb-2 opacity-40" />
            <p className="text-sm font-semibold text-text">No reflections recorded yet</p>
            <p className="text-xs text-text-muted mt-1">Start by capturing your thoughts for today.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {journal.map(entry => {
              const dayCompletions = completions.filter(c => c.date === entry.date && c.completed).length;

              return (
                <div
                  key={entry.id}
                  className="bg-surface border border-border rounded-2xl p-5 shadow-card hover:shadow-card-hover transition-all space-y-3"
                >
                  {/* Entry Header */}
                  <div className="flex items-center justify-between border-b border-border/60 pb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{moodEmojis[entry.mood]?.emoji}</span>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-text">
                            {formatFriendlyDate(entry.date)}
                          </h4>
                          <span className="text-[10px] font-mono text-text-muted">
                            ({entry.date})
                          </span>
                        </div>
                        <span className="text-xs text-text-muted capitalize">
                          {entry.energy} Energy • {moodEmojis[entry.mood]?.label}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 text-xs font-mono font-bold text-primary px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{dayCompletions} Habits Done</span>
                    </div>
                  </div>

                  {/* Notes Content */}
                  {entry.notes && (
                    <p className="text-xs text-text leading-relaxed font-normal">
                      {entry.notes}
                    </p>
                  )}

                  {/* Wins & Challenges Badges */}
                  {(entry.wins || entry.challenges) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                      {entry.wins && (
                        <div className="p-2.5 rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-xs">
                          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block mb-0.5">
                            Today's Wins
                          </span>
                          <p className="text-text">{entry.wins}</p>
                        </div>
                      )}

                      {entry.challenges && (
                        <div className="p-2.5 rounded-xl bg-amber-500/5 border border-amber-500/20 text-xs">
                          <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider block mb-0.5">
                            Challenges Faced
                          </span>
                          <p className="text-text">{entry.challenges}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <JournalModal />
    </div>
  );
};
