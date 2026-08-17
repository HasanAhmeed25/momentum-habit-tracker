import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { useTheme } from '../../context/ThemeContext';
import { Icon } from '../common/Icon';
import { 
  Search, 
  Plus, 
  CheckSquare, 
  BookOpen, 
  Target, 
  BarChart3, 
  Calendar, 
  Sun, 
  Moon, 
  Download, 
  RotateCcw, 
  Keyboard, 
  ArrowRight,
  Sparkles,
  Trophy
} from '../common/Icon';
import { exportBackupJson, exportCompletionsCsv } from '../../utils/storage';

export const CommandPalette: React.FC = () => {
  const { 
    isCommandPaletteOpen, 
    setIsCommandPaletteOpen, 
    habits, 
    goals, 
    journal, 
    categories, 
    setActiveTab, 
    setIsNewHabitModalOpen, 
    setIsNewJournalModalOpen, 
    setIsNewGoalModalOpen, 
    setIsShortcutsOpen,
    setSelectedHabitForDetail,
    loadSeedData,
    user,
    settings,
    completions,
    achievements
  } = useApp();

  const { theme, toggleTheme } = useTheme();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isCommandPaletteOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isCommandPaletteOpen]);

  if (!isCommandPaletteOpen) return null;

  // Filter items based on query
  const q = query.toLowerCase().trim();

  // Habit results
  const habitResults = habits
    .filter(h => h.name.toLowerCase().includes(q) || (h.description && h.description.toLowerCase().includes(q)))
    .map(h => ({
      id: `h-${h.id}`,
      type: 'Habit',
      title: h.name,
      subtitle: h.description || `${h.targetValue} ${h.unit || ''} • ${h.frequencyType}`,
      icon: h.icon,
      color: h.color,
      action: () => {
        setSelectedHabitForDetail(h);
        setIsCommandPaletteOpen(false);
      }
    }));

  // Goal results
  const goalResults = goals
    .filter(g => g.title.toLowerCase().includes(q))
    .map(g => ({
      id: `g-${g.id}`,
      type: 'Goal',
      title: g.title,
      subtitle: `Target: ${g.targetNumber} ${g.unit} • Due ${g.deadline}`,
      icon: 'Target',
      color: '#6366F1',
      action: () => {
        setActiveTab('goals');
        setIsCommandPaletteOpen(false);
      }
    }));

  // System actions
  const actionResults = [
    {
      id: 'act-new-habit',
      type: 'Action',
      title: 'Create New Habit',
      subtitle: 'Set up a custom frequency, goal type, and reminders',
      icon: 'Plus',
      color: '#6366F1',
      action: () => {
        setIsNewHabitModalOpen(true);
        setIsCommandPaletteOpen(false);
      }
    },
    {
      id: 'act-new-journal',
      type: 'Action',
      title: 'Write Daily Journal Entry',
      subtitle: 'Log mood, energy level, wins & lessons',
      icon: 'BookOpen',
      color: '#EC4899',
      action: () => {
        setIsNewJournalModalOpen(true);
        setIsCommandPaletteOpen(false);
      }
    },
    {
      id: 'act-new-goal',
      type: 'Action',
      title: 'Create New Goal',
      subtitle: 'Set a long term milestone linked to habit completions',
      icon: 'Target',
      color: '#F59E0B',
      action: () => {
        setIsNewGoalModalOpen(true);
        setIsCommandPaletteOpen(false);
      }
    },
    {
      id: 'act-analytics',
      type: 'Navigation',
      title: 'Go to Analytics & Charts',
      subtitle: 'Explore consistency trends and category breakdowns',
      icon: 'BarChart3',
      color: '#3B82F6',
      action: () => {
        setActiveTab('analytics');
        setIsCommandPaletteOpen(false);
      }
    },
    {
      id: 'act-calendar',
      type: 'Navigation',
      title: 'Go to Calendar View',
      subtitle: 'Inspect month, week, and day completion schedules',
      icon: 'Calendar',
      color: '#10B981',
      action: () => {
        setActiveTab('calendar');
        setIsCommandPaletteOpen(false);
      }
    },
    {
      id: 'act-achievements',
      type: 'Navigation',
      title: 'View Achievements & Badges',
      subtitle: 'Track your XP level progression and milestone badges',
      icon: 'Trophy',
      color: '#F59E0B',
      action: () => {
        setActiveTab('achievements');
        setIsCommandPaletteOpen(false);
      }
    },
    {
      id: 'act-insights',
      type: 'Navigation',
      title: 'View Smart AI Insights',
      subtitle: 'Explore automated behavioural pattern discoveries',
      icon: 'Sparkles',
      color: '#8B5CF6',
      action: () => {
        setActiveTab('insights');
        setIsCommandPaletteOpen(false);
      }
    },
    {
      id: 'act-toggle-theme',
      type: 'System',
      title: `Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`,
      subtitle: 'Toggle global color theme tokens',
      icon: theme === 'dark' ? 'Sun' : 'Moon',
      color: '#F59E0B',
      action: () => {
        toggleTheme();
        setIsCommandPaletteOpen(false);
      }
    },
    {
      id: 'act-export-json',
      type: 'Data',
      title: 'Export Full Backup (JSON)',
      subtitle: 'Download complete state backup file',
      icon: 'Download',
      color: '#06B6D4',
      action: () => {
        if (user) {
          exportBackupJson({
            user,
            settings,
            habits,
            completions,
            journal,
            goals,
            achievements,
            categories
          });
        }
        setIsCommandPaletteOpen(false);
      }
    },
    {
      id: 'act-export-csv',
      type: 'Data',
      title: 'Export Habit History (CSV)',
      subtitle: 'Export completion logs for spreadsheet analysis',
      icon: 'Download',
      color: '#10B981',
      action: () => {
        exportCompletionsCsv(habits, completions);
        setIsCommandPaletteOpen(false);
      }
    },
    {
      id: 'act-seed-data',
      type: 'Data',
      title: 'Load 60-Day Demo Data',
      subtitle: 'Populate realistic history, streaks, and charts for testing',
      icon: 'RotateCcw',
      color: '#EC4899',
      action: () => {
        loadSeedData();
        setIsCommandPaletteOpen(false);
      }
    },
    {
      id: 'act-shortcuts',
      type: 'Help',
      title: 'Show Keyboard Shortcuts Guide',
      subtitle: 'View all keyboard navigation shortcuts',
      icon: 'Keyboard',
      color: '#64748B',
      action: () => {
        setIsShortcutsOpen(true);
        setIsCommandPaletteOpen(false);
      }
    }
  ].filter(a => a.title.toLowerCase().includes(q) || a.subtitle.toLowerCase().includes(q));

  const allItems = [...habitResults, ...goalResults, ...actionResults];

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % (allItems.length || 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + allItems.length) % (allItems.length || 1));
    } else if (e.key === 'Enter' && allItems[selectedIndex]) {
      e.preventDefault();
      allItems[selectedIndex].action();
    } else if (e.key === 'Escape') {
      setIsCommandPaletteOpen(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 p-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm animate-fade-in"
        onClick={() => setIsCommandPaletteOpen(false)}
      />

      {/* Palette Container */}
      <div 
        className="relative w-full max-w-xl bg-surface border border-border rounded-2xl shadow-modal overflow-hidden z-10 animate-scale-in"
        onKeyDown={handleKeyDown}
      >
        {/* Search Input Box */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border">
          <Search className="w-5 h-5 text-text-muted shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Type a command, habit, goal, or action..."
            className="flex-1 bg-transparent text-text placeholder-text-muted text-sm font-medium focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="text-xs text-text-muted hover:text-text px-1.5 py-0.5 rounded bg-surface-subtle"
            >
              Clear
            </button>
          )}
          <kbd className="text-[10px] px-1.5 py-0.5">Esc</kbd>
        </div>

        {/* Results List */}
        <div className="max-h-96 overflow-y-auto p-2 divide-y divide-border/40 custom-scrollbar">
          {allItems.length === 0 ? (
            <div className="py-12 text-center">
              <Search className="w-8 h-8 text-text-subtle mx-auto mb-2 opacity-40" />
              <p className="text-sm font-medium text-text-muted">No commands or items found</p>
              <p className="text-xs text-text-subtle mt-1">Try searching for "Habit", "Goal", "Theme", or "Export"</p>
            </div>
          ) : (
            allItems.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={item.id}
                  onClick={item.action}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer transition-colors ${
                    isSelected ? 'bg-primary/10 text-primary' : 'hover:bg-surface-subtle text-text'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div 
                      className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                      style={{ 
                        backgroundColor: `${item.color}1A`, 
                        color: item.color 
                      }}
                    >
                      <Icon name={item.icon} size={16} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold truncate text-text">{item.title}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded font-mono font-medium bg-surface-subtle text-text-muted border border-border">
                          {item.type}
                        </span>
                      </div>
                      <p className="text-xs text-text-muted truncate mt-0.5">{item.subtitle}</p>
                    </div>
                  </div>

                  {isSelected && (
                    <ArrowRight className="w-4 h-4 text-primary shrink-0 ml-2" />
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2 border-t border-border bg-surface-subtle/50 flex items-center justify-between text-[11px] text-text-muted">
          <div className="flex items-center gap-3">
            <span><kbd>↑</kbd> <kbd>↓</kbd> to navigate</span>
            <span><kbd>↵</kbd> to select</span>
          </div>
          <span>Momentum Command Engine</span>
        </div>
      </div>
    </div>
  );
};
