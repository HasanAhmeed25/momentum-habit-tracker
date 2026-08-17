import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { GoalModal } from './GoalModal';
import { 
  Target, 
  Plus, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  Trash2, 
  Sparkles, 
  Link as LinkIcon 
} from '../common/Icon';
import { parseDateStr, getTodayDateStr } from '../../utils/helpers';

export const GoalsView: React.FC = () => {
  const { 
    goals, 
    habits, 
    updateGoal, 
    deleteGoal, 
    isNewGoalModalOpen, 
    setIsNewGoalModalOpen 
  } = useApp();

  const todayStr = getTodayDateStr();

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-text">Long-Term Goals</h2>
          <p className="text-xs text-text-muted mt-0.5">
            Set macro milestones automatically fueled by your micro habit completions
          </p>
        </div>

        <button
          onClick={() => setIsNewGoalModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary-hover text-white rounded-xl text-xs font-bold shadow-card transition-all"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>New Goal</span>
        </button>
      </div>

      {/* Goals Grid */}
      {goals.length === 0 ? (
        <div className="bg-surface border border-border rounded-2xl p-12 text-center shadow-card">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto mb-3">
            <Target className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-text">No active goals</h3>
          <p className="text-xs text-text-muted mt-1 max-w-sm mx-auto">
            Set ambitious targets like "Read 20 books" or "Complete 150 workouts" to visualize macro progress.
          </p>
          <button
            onClick={() => setIsNewGoalModalOpen(true)}
            className="mt-4 px-4 py-2 bg-primary hover:bg-primary-hover text-white rounded-xl text-xs font-bold shadow-card inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Create First Goal</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {goals.map(goal => {
            const linkedHabit = habits.find(h => h.id === goal.linkedHabitId);
            const percentage = Math.min(100, Math.round((goal.currentNumber / goal.targetNumber) * 100));
            const remaining = Math.max(0, goal.targetNumber - goal.currentNumber);
            const isCompleted = goal.completed || goal.currentNumber >= goal.targetNumber;

            // Days remaining until deadline
            const deadlineDate = parseDateStr(goal.deadline);
            const todayDate = parseDateStr(todayStr);
            const diffDays = Math.ceil((deadlineDate.getTime() - todayDate.getTime()) / 86400000);

            return (
              <div
                key={goal.id}
                className={`p-5 rounded-2xl border bg-surface shadow-card hover:shadow-card-hover transition-all flex flex-col justify-between ${
                  isCompleted ? 'border-emerald-500/40 bg-emerald-500/[0.02]' : 'border-border'
                }`}
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
                      <Target className="w-5 h-5" />
                    </div>

                    <div className="flex items-center gap-1.5">
                      {isCompleted ? (
                        <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                          ✓ Achieved
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-surface-subtle text-text-muted border border-border">
                          {diffDays > 0 ? `${diffDays} days left` : 'Overdue'}
                        </span>
                      )}

                      <button
                        onClick={() => deleteGoal(goal.id)}
                        className="p-1 text-text-muted hover:text-danger rounded-md transition-colors"
                        title="Delete Goal"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <h3 className="text-base font-bold text-text">{goal.title}</h3>
                  {goal.description && (
                    <p className="text-xs text-text-muted mt-1 leading-relaxed">{goal.description}</p>
                  )}

                  {/* Linked Habit Indicator */}
                  {linkedHabit && (
                    <div className="flex items-center gap-1.5 mt-2.5 text-[11px] font-medium text-primary bg-primary/5 border border-primary/20 px-2 py-1 rounded-lg">
                      <LinkIcon className="w-3 h-3" />
                      <span>Linked: {linkedHabit.name}</span>
                    </div>
                  )}
                </div>

                {/* Progress Bar & Details */}
                <div className="mt-5 pt-4 border-t border-border/60 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-text-muted">Progress</span>
                    <span className="font-mono text-text">
                      {goal.currentNumber} / {goal.targetNumber} {goal.unit} ({percentage}%)
                    </span>
                  </div>

                  <div className="w-full bg-surface-subtle rounded-full h-2.5 overflow-hidden border border-border/40">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        isCompleted ? 'bg-emerald-500' : 'bg-gradient-to-r from-amber-500 to-rose-500'
                      }`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-text-muted pt-1">
                    <span>Deadline: {goal.deadline}</span>
                    <span>{remaining > 0 ? `${remaining} ${goal.unit} remaining` : 'Complete!'}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <GoalModal
        isOpen={isNewGoalModalOpen}
        onClose={() => setIsNewGoalModalOpen(false)}
      />
    </div>
  );
};
