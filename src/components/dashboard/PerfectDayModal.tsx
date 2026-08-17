import React from 'react';
import { Modal } from '../common/Modal';
import { useApp } from '../../context/AppContext';
import { Sparkles, Trophy, Flame, CheckCircle2, ArrowRight } from '../common/Icon';

export const PerfectDayModal: React.FC = () => {
  const { isPerfectDayModalOpen, setIsPerfectDayModalOpen, habits, completions, user, setActiveTab } = useApp();

  const totalCompleted = habits.filter(h => !h.isArchived && !h.isPaused).length;

  return (
    <Modal
      isOpen={isPerfectDayModalOpen}
      onClose={() => setIsPerfectDayModalOpen(false)}
      maxWidth="md"
      showCloseButton={true}
    >
      <div className="text-center py-4 px-2 space-y-4">
        {/* Animated Trophy Banner */}
        <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-tr from-amber-400 to-rose-500 flex items-center justify-center text-white shadow-glow animate-scale-in">
          <Trophy className="w-10 h-10" />
        </div>

        <div>
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-amber-500 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">
            Daily Mastery Achieved
          </span>
          <h2 className="text-2xl font-display font-extrabold text-text mt-3">
            🎉 Perfect Day!
          </h2>
          <p className="text-sm text-text-muted mt-1 max-w-sm mx-auto">
            You completed 100% of all scheduled habits today. Your neural momentum is at an all-time peak.
          </p>
        </div>

        {/* Stats card */}
        <div className="grid grid-cols-3 gap-2 p-3.5 bg-surface-subtle border border-border rounded-xl text-center">
          <div>
            <span className="text-[10px] uppercase font-semibold text-text-muted">Habits</span>
            <p className="text-lg font-bold text-text">{totalCompleted}/{totalCompleted}</p>
          </div>
          <div>
            <span className="text-[10px] uppercase font-semibold text-text-muted">XP Bonus</span>
            <p className="text-lg font-bold text-emerald-500">+50 XP</p>
          </div>
          <div>
            <span className="text-[10px] uppercase font-semibold text-text-muted">Status</span>
            <p className="text-lg font-bold text-primary">Flawless</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center gap-2 pt-2">
          <button
            onClick={() => {
              setIsPerfectDayModalOpen(false);
              setActiveTab('journal');
            }}
            className="w-full py-2.5 px-4 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-semibold shadow-card transition-all flex items-center justify-center gap-2"
          >
            <span>Write Daily Reflection</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => setIsPerfectDayModalOpen(false)}
            className="w-full py-2.5 px-4 rounded-xl bg-surface-subtle hover:bg-border text-text text-xs font-semibold transition-colors"
          >
            Continue Momentum
          </button>
        </div>
      </div>
    </Modal>
  );
};
