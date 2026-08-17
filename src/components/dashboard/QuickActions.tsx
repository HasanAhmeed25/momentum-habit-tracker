import React from 'react';
import { useApp } from '../../context/AppContext';
import { Plus, BookOpen, Target, BarChart3, Sparkles } from '../common/Icon';

export const QuickActions: React.FC = () => {
  const { 
    setIsNewHabitModalOpen, 
    setIsNewJournalModalOpen, 
    setIsNewGoalModalOpen, 
    setActiveTab 
  } = useApp();

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      <button
        onClick={() => setIsNewHabitModalOpen(true)}
        className="flex items-center gap-3 p-3.5 rounded-xl bg-surface border border-border hover:border-primary/40 hover:bg-primary/[0.03] shadow-subtle transition-all duration-200 text-left group"
      >
        <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center group-hover:scale-105 transition-transform shrink-0">
          <Plus className="w-5 h-5 stroke-[2.5]" />
        </div>
        <div className="min-w-0">
          <h4 className="text-xs font-bold text-text group-hover:text-primary transition-colors">Add Habit</h4>
          <p className="text-[11px] text-text-muted truncate">Create routine</p>
        </div>
      </button>

      <button
        onClick={() => setIsNewJournalModalOpen(true)}
        className="flex items-center gap-3 p-3.5 rounded-xl bg-surface border border-border hover:border-pink-500/40 hover:bg-pink-500/[0.03] shadow-subtle transition-all duration-200 text-left group"
      >
        <div className="w-9 h-9 rounded-lg bg-pink-500/10 text-pink-500 flex items-center justify-center group-hover:scale-105 transition-transform shrink-0">
          <BookOpen className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <h4 className="text-xs font-bold text-text group-hover:text-pink-500 transition-colors">Daily Journal</h4>
          <p className="text-[11px] text-text-muted truncate">Log mood & wins</p>
        </div>
      </button>

      <button
        onClick={() => setIsNewGoalModalOpen(true)}
        className="flex items-center gap-3 p-3.5 rounded-xl bg-surface border border-border hover:border-amber-500/40 hover:bg-amber-500/[0.03] shadow-subtle transition-all duration-200 text-left group"
      >
        <div className="w-9 h-9 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center group-hover:scale-105 transition-transform shrink-0">
          <Target className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <h4 className="text-xs font-bold text-text group-hover:text-amber-500 transition-colors">Set Goal</h4>
          <p className="text-[11px] text-text-muted truncate">Link milestones</p>
        </div>
      </button>

      <button
        onClick={() => setActiveTab('analytics')}
        className="flex items-center gap-3 p-3.5 rounded-xl bg-surface border border-border hover:border-cyan-500/40 hover:bg-cyan-500/[0.03] shadow-subtle transition-all duration-200 text-left group"
      >
        <div className="w-9 h-9 rounded-lg bg-cyan-500/10 text-cyan-500 flex items-center justify-center group-hover:scale-105 transition-transform shrink-0">
          <BarChart3 className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <h4 className="text-xs font-bold text-text group-hover:text-cyan-500 transition-colors">Analytics</h4>
          <p className="text-[11px] text-text-muted truncate">Explore trends</p>
        </div>
      </button>
    </div>
  );
};
