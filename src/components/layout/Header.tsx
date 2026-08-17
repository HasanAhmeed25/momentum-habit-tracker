import React from 'react';
import { useApp } from '../../context/AppContext';
import { useTheme } from '../../context/ThemeContext';
import { getGreeting } from '../../utils/helpers';
import { NotificationCenter } from '../notifications/NotificationCenter';
import { Search, Sun, Moon, Plus, Sparkles, User as UserIcon } from '../common/Icon';

export const Header: React.FC = () => {
  const { 
    user, 
    setIsCommandPaletteOpen, 
    setIsNewHabitModalOpen, 
    setIsAuthModalOpen,
    setActiveTab 
  } = useApp();

  const { theme, toggleTheme } = useTheme();
  const { greeting, subtitle } = getGreeting();

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  return (
    <header className="h-16 px-4 sm:px-8 border-b border-border/80 bg-surface/80 backdrop-blur-md flex items-center justify-between sticky top-0 z-10">
      {/* Left: Greeting & Current Date */}
      <div className="flex flex-col justify-center min-w-0">
        <div className="flex items-center gap-2">
          <h1 className="text-base sm:text-lg font-bold text-text truncate">
            {greeting}, {user ? user.name : 'Guest'}
          </h1>
          <span className="hidden sm:inline-block text-xs px-2 py-0.5 rounded-full bg-surface-subtle border border-border text-text-muted font-medium">
            {todayFormatted}
          </span>
        </div>
        <p className="text-xs text-text-muted truncate hidden sm:block">
          {subtitle}
        </p>
      </div>

      {/* Right: Actions, Search, Theme, Notifications, Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Command Search Trigger */}
        <button
          onClick={() => setIsCommandPaletteOpen(true)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-surface-subtle hover:bg-border/60 text-text-muted hover:text-text border border-border text-xs font-medium transition-all shadow-subtle"
          aria-label="Search and command palette"
        >
          <Search className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Search habits, goals...</span>
          <kbd className="hidden md:inline-block ml-1">⌘K</kbd>
        </button>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl text-text-muted hover:text-text hover:bg-surface-subtle transition-colors focus:outline-none focus:ring-2 focus:ring-primary/40"
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? (
            <Sun className="w-5 h-5 text-amber-400" />
          ) : (
            <Moon className="w-5 h-5 text-slate-600" />
          )}
        </button>

        {/* Notification Center Drawer */}
        <NotificationCenter />

        {/* Quick Add Habit Button */}
        <button
          onClick={() => setIsNewHabitModalOpen(true)}
          className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-semibold shadow-card hover:shadow-card-hover transition-all focus:outline-none focus:ring-2 focus:ring-primary/40"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Add Habit</span>
        </button>

        {/* Profile Avatar / Auth trigger */}
        {user ? (
          <button
            onClick={() => setActiveTab('settings')}
            className="flex items-center gap-2 pl-1 group focus:outline-none"
            title="Account & Settings"
          >
            <img
              src={user.avatar}
              alt={user.name}
              className="w-8 h-8 rounded-full object-cover ring-2 ring-transparent group-hover:ring-primary transition-all"
            />
          </button>
        ) : (
          <button
            onClick={() => setIsAuthModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-subtle hover:bg-border text-text text-xs font-semibold transition-colors"
          >
            <UserIcon className="w-4 h-4" />
            <span>Sign In</span>
          </button>
        )}
      </div>
    </header>
  );
};
