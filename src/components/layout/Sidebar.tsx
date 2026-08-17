import React from 'react';
import { useApp } from '../../context/AppContext';
import { ActiveTab } from '../../types';
import { getLevelTitle } from '../../utils/helpers';
import { 
  LayoutDashboard, 
  CheckSquare, 
  CalendarDays, 
  BarChart3, 
  Target, 
  BookOpen, 
  Trophy, 
  Sparkles, 
  FileText, 
  Settings, 
  Plus, 
  Flame,
  Zap
} from '../common/Icon';

export const Sidebar: React.FC = () => {
  const { 
    activeTab, 
    setActiveTab, 
    user, 
    habits, 
    setIsNewHabitModalOpen, 
    setIsShortcutsOpen 
  } = useApp();

  const activeHabitsCount = habits.filter(h => !h.isArchived && !h.isPaused).length;

  const navItems: { id: ActiveTab; label: string; icon: React.FC<{ className?: string }>; badge?: string | number }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'habits', label: 'My Habits', icon: CheckSquare, badge: activeHabitsCount },
    { id: 'calendar', label: 'Calendar', icon: CalendarDays },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'goals', label: 'Goals', icon: Target },
    { id: 'journal', label: 'Daily Journal', icon: BookOpen },
    { id: 'achievements', label: 'Achievements', icon: Trophy },
    { id: 'insights', label: 'Smart Insights', icon: Sparkles },
    { id: 'weekly-review', label: 'Weekly Review', icon: FileText },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const xpPercent = user && user.xpToNextLevel > 0 
    ? Math.min(100, Math.round((user.xp / user.xpToNextLevel) * 100)) 
    : 0;

  return (
    <aside className="hidden md:flex flex-col w-64 h-screen bg-surface border-r border-border shrink-0 select-none z-20">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-5 h-16 border-b border-border/80">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center shadow-glow text-white font-bold text-lg">
            <Zap className="w-5 h-5 fill-white text-white" />
          </div>
          <div>
            <span className="font-display font-extrabold text-base tracking-tight text-text flex items-center gap-1.5">
              Momentum
              <span className="text-[10px] px-1.5 py-0.5 rounded font-mono font-bold bg-primary/10 text-primary border border-primary/20">
                PRO
              </span>
            </span>
            <p className="text-[11px] text-text-muted font-medium">Personal OS</p>
          </div>
        </div>
      </div>

      {/* Quick Action Button */}
      <div className="px-4 pt-4 pb-2">
        <button
          onClick={() => setIsNewHabitModalOpen(true)}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-primary hover:bg-primary-hover text-white rounded-xl text-sm font-semibold shadow-card hover:shadow-card-hover transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/40 active:scale-[0.98]"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>New Habit</span>
          <kbd className="ml-auto text-[10px] px-1.5 py-0.5 bg-black/20 text-white/90 border-0 rounded">N</kbd>
        </button>
      </div>

      {/* Navigation Items */}
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1 custom-scrollbar">
        <div className="px-3 py-1 text-[11px] font-semibold text-text-subtle uppercase tracking-wider">
          Workspace
        </div>

        {navItems.slice(0, 5).map(item => {
          const IconComp = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-150 text-left ${
                isActive
                  ? 'bg-primary/10 text-primary font-semibold shadow-subtle'
                  : 'text-text-muted hover:text-text hover:bg-surface-subtle'
              }`}
            >
              <IconComp className={`w-4 h-4 ${isActive ? 'text-primary' : 'text-text-muted'}`} />
              <span className="flex-1">{item.label}</span>
              {item.badge !== undefined && (
                <span className={`text-xs px-2 py-0.5 rounded-full font-mono text-[11px] font-semibold ${
                  isActive ? 'bg-primary text-white' : 'bg-surface-subtle text-text-muted border border-border'
                }`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        <div className="px-3 pt-3 pb-1 text-[11px] font-semibold text-text-subtle uppercase tracking-wider">
          Intelligence & Growth
        </div>

        {navItems.slice(5).map(item => {
          const IconComp = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-150 text-left ${
                isActive
                  ? 'bg-primary/10 text-primary font-semibold shadow-subtle'
                  : 'text-text-muted hover:text-text hover:bg-surface-subtle'
              }`}
            >
              <IconComp className={`w-4 h-4 ${isActive ? 'text-primary' : 'text-text-muted'}`} />
              <span className="flex-1">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Gamification Level & XP Mini Widget */}
      {user && (
        <div className="p-3 mx-3 mb-3 bg-surface-subtle/70 border border-border/80 rounded-xl space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-text">
            <div className="flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span>Level {user.level}</span>
            </div>
            <span className="text-[11px] text-text-muted font-mono">{user.xp} / {user.xpToNextLevel} XP</span>
          </div>

          <div className="w-full bg-border rounded-full h-1.5 overflow-hidden">
            <div 
              className="bg-gradient-to-r from-amber-500 to-rose-500 h-full rounded-full transition-all duration-500 ease-out"
              style={{ width: `${xpPercent}%` }}
            />
          </div>

          <p className="text-[10px] text-text-subtle font-medium truncate">
            {getLevelTitle(user.level)}
          </p>
        </div>
      )}

      {/* User Footer Card */}
      {user && (
        <div className="p-3 border-t border-border flex items-center justify-between">
          <button 
            onClick={() => setActiveTab('settings')}
            className="flex items-center gap-3 text-left w-full hover:bg-surface-subtle p-1.5 rounded-lg transition-colors"
          >
            <img
              src={user.avatar}
              alt={user.name}
              className="w-8 h-8 rounded-full object-cover ring-1 ring-border"
            />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-text truncate">{user.name}</p>
              <p className="text-[10px] text-text-muted truncate">{user.email}</p>
            </div>
          </button>

          <button
            onClick={() => setIsShortcutsOpen(true)}
            className="p-1.5 text-text-muted hover:text-text rounded-md hover:bg-surface-subtle transition-colors"
            title="Keyboard shortcuts (?)"
            aria-label="Keyboard shortcuts"
          >
            <kbd className="text-[10px] px-1 py-0.5">?</kbd>
          </button>
        </div>
      )}
    </aside>
  );
};
