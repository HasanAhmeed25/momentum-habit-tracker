import React from 'react';
import { useApp } from '../../context/AppContext';
import { 
  FileText, 
  Trophy, 
  TrendingUp, 
  Smile, 
  AlertTriangle, 
  Sparkles, 
  CheckCircle2, 
  ArrowRight,
  ShieldCheck
} from '../common/Icon';

export const WeeklyReviewView: React.FC = () => {
  const { weeklyReview, setActiveTab, setIsNewHabitModalOpen } = useApp();

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case 'A+':
      case 'A': return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/30';
      case 'B': return 'text-indigo-500 bg-indigo-500/10 border-indigo-500/30';
      case 'C': return 'text-amber-500 bg-amber-500/10 border-amber-500/30';
      default: return 'text-rose-500 bg-rose-500/10 border-rose-500/30';
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div>
        <h2 className="text-xl font-display font-bold text-text">Weekly Performance Review</h2>
        <p className="text-xs text-text-muted mt-0.5">
          Week {weeklyReview.weekNumber}, {weeklyReview.year} ({weeklyReview.startDate} to {weeklyReview.endDate})
        </p>
      </div>

      {/* Hero Scorecard Card */}
      <div className="relative overflow-hidden bg-gradient-to-tr from-surface via-surface to-primary/[0.08] border border-border rounded-3xl p-6 sm:p-8 shadow-card">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            {/* Grade Badge */}
            <div className={`w-20 h-20 rounded-3xl border-2 flex items-center justify-center font-display font-extrabold text-3xl sm:text-4xl shadow-glow shrink-0 ${getGradeColor(
              weeklyReview.letterGrade
            )}`}>
              {weeklyReview.letterGrade}
            </div>

            <div>
              <span className="text-xs font-bold font-mono uppercase tracking-wider text-primary">
                Weekly Efficiency Score
              </span>
              <h3 className="text-2xl sm:text-3xl font-display font-extrabold text-text tracking-tight mt-1">
                {weeklyReview.completionRate}% Consistency Rate
              </h3>
              <p className="text-xs text-text-muted mt-0.5 max-w-md">
                {weeklyReview.aiSummary}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 w-full sm:w-auto min-w-[220px]">
            <div className="p-3 rounded-xl bg-surface-subtle border border-border/80 text-center">
              <span className="text-[10px] uppercase font-bold text-text-muted">Total Done</span>
              <p className="text-lg font-bold text-emerald-500">{weeklyReview.totalCompletions}</p>
            </div>
            <div className="p-3 rounded-xl bg-surface-subtle border border-border/80 text-center">
              <span className="text-[10px] uppercase font-bold text-text-muted">Best Streak</span>
              <p className="text-lg font-bold text-amber-500">🔥 {weeklyReview.bestStreak}d</p>
            </div>
            <div className="p-3 rounded-xl bg-surface-subtle border border-border/80 text-center">
              <span className="text-[10px] uppercase font-bold text-text-muted">Missed</span>
              <p className="text-lg font-bold text-rose-500">{weeklyReview.missedCount}</p>
            </div>
            <div className="p-3 rounded-xl bg-surface-subtle border border-border/80 text-center">
              <span className="text-[10px] uppercase font-bold text-text-muted">Mood Avg</span>
              <p className="text-lg font-bold text-primary">{weeklyReview.moodAverage} / 5</p>
            </div>
          </div>
        </div>
      </div>

      {/* Routine Highlights: Anchor vs Focus */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 rounded-2xl bg-surface border border-border shadow-card flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Most Consistent Anchor
            </span>
            <h4 className="text-base font-bold text-text mt-0.5">
              {weeklyReview.mostConsistentHabitName}
            </h4>
            <p className="text-xs text-text-muted mt-1 leading-relaxed">
              This routine had your highest adherence rate. Keep using it as the primary trigger in your habit stacking routines.
            </p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-surface border border-border shadow-card flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Opportunity for Growth
            </span>
            <h4 className="text-base font-bold text-text mt-0.5">
              {weeklyReview.weakestHabitName}
            </h4>
            <p className="text-xs text-text-muted mt-1 leading-relaxed">
              Experienced the most friction this week. Consider reducing difficulty target or anchoring right after your morning anchor.
            </p>
          </div>
        </div>
      </div>

      {/* Personalized AI Recommendations */}
      <div className="p-6 rounded-2xl bg-surface border border-border shadow-card space-y-4">
        <h3 className="text-base font-bold text-text flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-primary" />
          <span>Strategic Recommendations for Next Week</span>
        </h3>

        <div className="space-y-3">
          {weeklyReview.aiRecommendations.map((rec, idx) => (
            <div key={idx} className="flex items-start gap-3 p-3.5 rounded-xl bg-surface-subtle border border-border/60">
              <div className="w-6 h-6 rounded-full bg-primary/10 text-primary font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                {idx + 1}
              </div>
              <p className="text-xs text-text leading-relaxed font-medium">
                {rec}
              </p>
            </div>
          ))}
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={() => setActiveTab('habits')}
            className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary-hover text-white rounded-xl text-xs font-bold shadow-card transition-all"
          >
            <span>Apply to My Habits</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
