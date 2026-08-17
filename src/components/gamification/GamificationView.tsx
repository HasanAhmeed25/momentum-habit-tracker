import React from 'react';
import { useApp } from '../../context/AppContext';
import { getLevelTitle } from '../../utils/helpers';
import { Icon } from '../common/Icon';
import { 
  Trophy, 
  Flame, 
  Sparkles, 
  Award, 
  Zap, 
  CheckCircle2, 
  Lock, 
  Check, 
  Star 
} from '../common/Icon';

export const GamificationView: React.FC = () => {
  const { user, achievements } = useApp();

  if (!user) return null;

  const xpPercent = user.xpToNextLevel > 0 
    ? Math.min(100, Math.round((user.xp / user.xpToNextLevel) * 100)) 
    : 0;

  const unlockedCount = achievements.filter(a => a.unlockedAt !== null).length;

  return (
    <div className="space-y-6">
      {/* Gamification Header */}
      <div>
        <h2 className="text-xl font-display font-bold text-text">Discipline & Mastery</h2>
        <p className="text-xs text-text-muted mt-0.5">
          Level up your neural discipline, earn XP, and collect milestone badges
        </p>
      </div>

      {/* Main Hero Card: Level & XP Progression */}
      <div className="relative overflow-hidden bg-gradient-to-tr from-surface via-surface to-primary/[0.08] border border-border rounded-3xl p-6 sm:p-8 shadow-card">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-gradient-to-tr from-amber-500 via-rose-500 to-primary flex items-center justify-center text-white font-extrabold text-2xl sm:text-3xl shadow-glow shrink-0">
              <Flame className="w-8 h-8 sm:w-10 sm:h-10 fill-white" />
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold font-mono px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                  Level {user.level}
                </span>
                <span className="text-xs text-text-muted font-medium">
                  {user.totalXp} Lifetime XP
                </span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-display font-extrabold text-text tracking-tight mt-1">
                {getLevelTitle(user.level)}
              </h3>
              <p className="text-xs text-text-muted mt-0.5">
                Earn XP by completing habits, maintaining streaks, and logging reflections.
              </p>
            </div>
          </div>

          <div className="w-full sm:w-64 space-y-2 bg-surface-subtle/80 border border-border/80 p-4 rounded-2xl">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-text">XP to Level {user.level + 1}</span>
              <span className="font-mono text-primary">{user.xp} / {user.xpToNextLevel}</span>
            </div>
            <div className="w-full bg-border rounded-full h-2.5 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-primary to-secondary h-full rounded-full transition-all duration-700 ease-out"
                style={{ width: `${xpPercent}%` }}
              />
            </div>
            <p className="text-[10px] text-text-muted text-right font-mono">
              {user.xpToNextLevel - user.xp} XP remaining
            </p>
          </div>
        </div>

        {/* XP Rules Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-border/60">
          <div className="p-2.5 rounded-xl bg-surface/60 border border-border/40 text-center">
            <span className="text-[10px] text-text-muted font-semibold block">Habit Completion</span>
            <span className="text-sm font-bold text-emerald-500 mt-0.5 block">+10 to +50 XP</span>
          </div>
          <div className="p-2.5 rounded-xl bg-surface/60 border border-border/40 text-center">
            <span className="text-[10px] text-text-muted font-semibold block">Perfect Day Bonus</span>
            <span className="text-sm font-bold text-amber-500 mt-0.5 block">+50 XP</span>
          </div>
          <div className="p-2.5 rounded-xl bg-surface/60 border border-border/40 text-center">
            <span className="text-[10px] text-text-muted font-semibold block">Daily Journal</span>
            <span className="text-sm font-bold text-pink-500 mt-0.5 block">+15 XP</span>
          </div>
          <div className="p-2.5 rounded-xl bg-surface/60 border border-border/40 text-center">
            <span className="text-[10px] text-text-muted font-semibold block">Streak Milestones</span>
            <span className="text-sm font-bold text-primary mt-0.5 block">Up to +10,000 XP</span>
          </div>
        </div>
      </div>

      {/* Milestone Badges & Achievements Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-text flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-500" />
              <span>Milestone Achievements</span>
            </h3>
            <p className="text-xs text-text-muted mt-0.5">
              {unlockedCount} of {achievements.length} achievements unlocked
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {achievements.map(ach => {
            const isUnlocked = ach.unlockedAt !== null;
            const progPercent = Math.min(100, Math.round((ach.progress / ach.maxProgress) * 100));

            return (
              <div
                key={ach.id}
                className={`p-5 rounded-2xl border transition-all duration-200 flex flex-col justify-between ${
                  isUnlocked
                    ? 'bg-surface border-amber-500/30 shadow-card hover:shadow-card-hover'
                    : 'bg-surface-subtle/40 border-border/70 opacity-70 hover:opacity-100'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                        isUnlocked
                          ? 'bg-gradient-to-tr from-amber-500 to-rose-500 text-white shadow-glow'
                          : 'bg-surface border border-border text-text-subtle'
                      }`}
                    >
                      {isUnlocked ? (
                        <Icon name={ach.icon} size={22} />
                      ) : (
                        <Lock className="w-5 h-5 text-text-subtle" />
                      )}
                    </div>

                    <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded-full ${
                      isUnlocked
                        ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                        : 'bg-surface text-text-muted border border-border'
                    }`}>
                      +{ach.xpReward} XP
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-text">{ach.title}</h4>
                  <p className="text-xs text-text-muted mt-1 leading-relaxed">{ach.description}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-border/50 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className="text-text-muted">
                      {isUnlocked ? 'Unlocked' : 'Progress'}
                    </span>
                    <span className="font-mono text-text">
                      {isUnlocked ? '✓ Completed' : `${ach.progress} / ${ach.maxProgress}`}
                    </span>
                  </div>

                  <div className="w-full bg-border rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isUnlocked ? 'bg-amber-500' : 'bg-primary'
                      }`}
                      style={{ width: `${progPercent}%` }}
                    />
                  </div>

                  {isUnlocked && ach.unlockedAt && (
                    <p className="text-[10px] text-text-subtle font-mono text-right mt-1">
                      Earned on {new Date(ach.unlockedAt).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
