import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { fireConfetti } from '../utils/confetti';
import { 
  Habit, 
  HabitCompletion, 
  Category, 
  JournalEntry, 
  Goal, 
  Achievement, 
  AppNotification, 
  UserProfile, 
  UserSettings, 
  ActiveTab, 
  SmartInsight, 
  WeeklyReviewReport,
  GoalType
} from '../types';
import { 
  loadFromStorage, 
  saveToStorage, 
  STORAGE_KEYS 
} from '../utils/storage';
import { generateSeedData } from '../utils/seedData';
import { 
  getTodayDateStr, 
  calculateXpForHabit, 
  getXpForNextLevel, 
  DEFAULT_CATEGORIES, 
  INITIAL_ACHIEVEMENTS 
} from '../utils/helpers';
import { 
  calculateHabitStreaks, 
  isHabitScheduledForDate, 
  generateSmartInsights, 
  generateWeeklyReview 
} from '../utils/analytics';
import { sound } from '../utils/sound';

export interface ToastItem {
  id: string;
  title: string;
  message?: string;
  type: 'success' | 'info' | 'warning' | 'error';
}

interface AppContextType {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  
  user: UserProfile | null;
  settings: UserSettings;
  habits: Habit[];
  completions: HabitCompletion[];
  categories: Category[];
  journal: JournalEntry[];
  goals: Goal[];
  achievements: Achievement[];
  notifications: AppNotification[];
  toasts: ToastItem[];
  insights: SmartInsight[];
  weeklyReview: WeeklyReviewReport;
  
  // UI Modal States
  isCommandPaletteOpen: boolean;
  setIsCommandPaletteOpen: (open: boolean) => void;
  isNewHabitModalOpen: boolean;
  setIsNewHabitModalOpen: (open: boolean) => void;
  isNewJournalModalOpen: boolean;
  setIsNewJournalModalOpen: (open: boolean) => void;
  isNewGoalModalOpen: boolean;
  setIsNewGoalModalOpen: (open: boolean) => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  isOnboardingOpen: boolean;
  setIsOnboardingOpen: (open: boolean) => void;
  isShortcutsOpen: boolean;
  setIsShortcutsOpen: (open: boolean) => void;
  isPerfectDayModalOpen: boolean;
  setIsPerfectDayModalOpen: (open: boolean) => void;
  editingHabit: Habit | null;
  setEditingHabit: (habit: Habit | null) => void;
  selectedHabitForDetail: Habit | null;
  setSelectedHabitForDetail: (habit: Habit | null) => void;
  selectedHabitForTimer: Habit | null;
  setSelectedHabitForTimer: (habit: Habit | null) => void;

  // Actions
  toggleHabitCompletion: (habitId: string, dateStr?: string, customValue?: number) => void;
  addHabit: (habitData: Omit<Habit, 'id' | 'createdAt' | 'orderIndex'>) => void;
  updateHabit: (habitId: string, updates: Partial<Habit>) => void;
  deleteHabit: (habitId: string) => void;
  archiveHabit: (habitId: string) => void;
  unarchiveHabit: (habitId: string) => void;
  pauseHabit: (habitId: string) => void;
  resumeHabit: (habitId: string) => void;
  duplicateHabit: (habitId: string) => void;
  reorderHabits: (reorderedHabits: Habit[]) => void;
  
  addCategory: (category: Omit<Category, 'id'>) => void;
  addJournalEntry: (entry: Omit<JournalEntry, 'id' | 'createdAt'>) => void;
  
  addGoal: (goal: Omit<Goal, 'id' | 'createdAt' | 'currentNumber' | 'completed'>) => void;
  updateGoal: (goalId: string, updates: Partial<Goal>) => void;
  deleteGoal: (goalId: string) => void;
  
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  clearAllNotifications: () => void;
  
  addToast: (title: string, message?: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
  removeToast: (id: string) => void;
  
  gainXp: (amount: number, reason?: string) => void;
  updateUser: (updates: Partial<UserProfile>) => void;
  updateSettings: (updates: Partial<UserSettings>) => void;
  
  loginAsDemo: () => void;
  logout: () => void;
  loadSeedData: () => void;
  resetAllData: () => void;
  importDataJson: (jsonData: string) => boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Initialize with seed data if fresh storage
  const initialSeed = useMemo(() => generateSeedData(), []);

  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [selectedDate, setSelectedDate] = useState<string>(getTodayDateStr());

  const [user, setUser] = useState<UserProfile | null>(() => 
    loadFromStorage(STORAGE_KEYS.USER, initialSeed.user)
  );
  
  const [settings, setSettings] = useState<UserSettings>(() => 
    loadFromStorage(STORAGE_KEYS.SETTINGS, initialSeed.settings)
  );

  const [habits, setHabits] = useState<Habit[]>(() => 
    loadFromStorage(STORAGE_KEYS.HABITS, initialSeed.habits)
  );

  const [completions, setCompletions] = useState<HabitCompletion[]>(() => 
    loadFromStorage(STORAGE_KEYS.COMPLETIONS, initialSeed.completions)
  );

  const [categories, setCategories] = useState<Category[]>(() => 
    loadFromStorage(STORAGE_KEYS.CATEGORIES, DEFAULT_CATEGORIES)
  );

  const [journal, setJournal] = useState<JournalEntry[]>(() => 
    loadFromStorage(STORAGE_KEYS.JOURNAL, initialSeed.journal)
  );

  const [goals, setGoals] = useState<Goal[]>(() => 
    loadFromStorage(STORAGE_KEYS.GOALS, initialSeed.goals)
  );

  const [achievements, setAchievements] = useState<Achievement[]>(() => 
    loadFromStorage(STORAGE_KEYS.ACHIEVEMENTS, initialSeed.achievements)
  );

  const [notifications, setNotifications] = useState<AppNotification[]>(() => 
    loadFromStorage(STORAGE_KEYS.NOTIFICATIONS, [
      {
        id: 'notif-1',
        title: '🔥 Streak Protected',
        message: 'Your 14-day streak for "Drink Water" is locked in!',
        type: 'streak_warning',
        read: false,
        timestamp: new Date().toISOString(),
      },
      {
        id: 'notif-2',
        title: '🏆 Achievement Unlocked',
        message: 'You earned "Week Warrior" (+150 XP)',
        type: 'achievement',
        read: false,
        timestamp: new Date(Date.now() - 3600000).toISOString(),
      }
    ])
  );

  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Modal visibility states
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isNewHabitModalOpen, setIsNewHabitModalOpen] = useState(false);
  const [isNewJournalModalOpen, setIsNewJournalModalOpen] = useState(false);
  const [isNewGoalModalOpen, setIsNewGoalModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [isPerfectDayModalOpen, setIsPerfectDayModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [selectedHabitForDetail, setSelectedHabitForDetail] = useState<Habit | null>(null);
  const [selectedHabitForTimer, setSelectedHabitForTimer] = useState<Habit | null>(null);

  // Sync sound setting
  useEffect(() => {
    sound.setEnabled(settings.soundEnabled);
  }, [settings.soundEnabled]);

  // Persist state changes
  useEffect(() => { saveToStorage(STORAGE_KEYS.USER, user); }, [user]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.SETTINGS, settings); }, [settings]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.HABITS, habits); }, [habits]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.COMPLETIONS, completions); }, [completions]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.CATEGORIES, categories); }, [categories]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.JOURNAL, journal); }, [journal]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.GOALS, goals); }, [goals]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.ACHIEVEMENTS, achievements); }, [achievements]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.NOTIFICATIONS, notifications); }, [notifications]);

  // AI Smart Insights and Weekly Review computed states
  const insights = useMemo(() => 
    generateSmartInsights(habits, completions, journal, categories), 
    [habits, completions, journal, categories]
  );

  const weeklyReview = useMemo(() => 
    generateWeeklyReview(habits, completions, journal), 
    [habits, completions, journal]
  );

  // Toast manager
  const addToast = (title: string, message?: string, type: 'success' | 'info' | 'warning' | 'error' = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    setToasts(prev => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // XP and Leveling
  const gainXp = (amount: number, reason?: string) => {
    if (!user || !settings.gamificationEnabled) return;

    setUser(prev => {
      if (!prev) return prev;
      let newXp = prev.xp + amount;
      let newTotalXp = prev.totalXp + amount;
      let newLevel = prev.level;
      let currentThreshold = prev.xpToNextLevel;

      let leveledUp = false;
      while (newXp >= currentThreshold) {
        newXp -= currentThreshold;
        newLevel += 1;
        currentThreshold = getXpForNextLevel(newLevel);
        leveledUp = true;
      }

      if (leveledUp) {
        sound.playLevelUp();
        fireConfetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
        addToast(`🎉 Level Up: Level ${newLevel}!`, `You unlocked the title: "${newLevel >= 10 ? 'Momentum Master' : 'Dedicated Builder'}"`, 'success');
      } else if (reason) {
        // subtle notification
      }

      return {
        ...prev,
        level: newLevel,
        xp: newXp,
        totalXp: newTotalXp,
        xpToNextLevel: currentThreshold,
      };
    });
  };

  // Check achievements after state updates
  const checkAchievements = (updatedCompletions: HabitCompletion[], updatedHabits: Habit[]) => {
    const todayStr = getTodayDateStr();
    let maxStreak = 0;
    
    updatedHabits.forEach(h => {
      const stats = calculateHabitStreaks(h, updatedCompletions);
      if (stats.currentStreak > maxStreak) maxStreak = stats.currentStreak;
    });

    const totalComps = updatedCompletions.filter(c => c.completed).length;

    setAchievements(prev => prev.map(ach => {
      if (ach.unlockedAt) return ach; // already unlocked

      let currentProg = ach.progress;
      let isUnlocked = false;

      if (ach.id.startsWith('streak-')) {
        currentProg = maxStreak;
        if (maxStreak >= ach.threshold) isUnlocked = true;
      } else if (ach.id === 'habits-100-total') {
        currentProg = totalComps;
        if (totalComps >= ach.threshold) isUnlocked = true;
      }

      if (isUnlocked) {
        sound.playMilestone();
        fireConfetti({
          particleCount: 100,
          spread: 80,
          origin: { y: 0.6 }
        });
        gainXp(ach.xpReward, `Achievement: ${ach.title}`);
        addToast(`🏆 Achievement Unlocked: ${ach.title}!`, `+${ach.xpReward} XP awarded.`, 'success');
        
        // Add to notifications
        setNotifications(n => [{
          id: `notif-ach-${Date.now()}`,
          title: `🏆 Achievement Unlocked`,
          message: `You earned "${ach.title}" (+${ach.xpReward} XP)`,
          type: 'achievement',
          read: false,
          timestamp: new Date().toISOString()
        }, ...n]);

        return {
          ...ach,
          progress: ach.threshold,
          unlockedAt: new Date().toISOString()
        };
      }

      return { ...ach, progress: Math.min(currentProg, ach.maxProgress) };
    }));
  };

  // Habit completion toggle
  const toggleHabitCompletion = (habitId: string, dateStr = getTodayDateStr(), customValue?: number) => {
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return;

    const existingIndex = completions.findIndex(c => c.habitId === habitId && c.date === dateStr);
    const existing = completions[existingIndex];

    let newCompleted = false;
    let newValue = 0;

    if (customValue !== undefined) {
      newValue = customValue;
      newCompleted = newValue >= habit.targetValue;
    } else {
      if (habit.goalType === 'boolean') {
        newCompleted = existing ? !existing.completed : true;
        newValue = newCompleted ? 1 : 0;
      } else if (habit.goalType === 'numeric') {
        const currentVal = existing ? existing.value : 0;
        newValue = currentVal >= habit.targetValue ? 0 : currentVal + 1;
        newCompleted = newValue >= habit.targetValue;
      } else if (habit.goalType === 'duration') {
        newCompleted = existing ? !existing.completed : true;
        newValue = newCompleted ? habit.targetValue : 0;
      }
    }

    let updatedCompletions: HabitCompletion[];

    if (existingIndex >= 0) {
      updatedCompletions = [...completions];
      updatedCompletions[existingIndex] = {
        ...existing,
        completed: newCompleted,
        value: newValue,
        durationMinutes: habit.goalType === 'duration' ? newValue : undefined,
        completedAt: new Date().toISOString()
      };
    } else {
      const newCompletion: HabitCompletion = {
        id: `c-${habitId}-${dateStr}-${Date.now()}`,
        habitId,
        date: dateStr,
        completed: newCompleted,
        value: newValue,
        durationMinutes: habit.goalType === 'duration' ? newValue : undefined,
        completedAt: new Date().toISOString()
      };
      updatedCompletions = [newCompletion, ...completions];
    }

    setCompletions(updatedCompletions);

    // Audio & XP triggers
    if (newCompleted) {
      sound.playCheck();
      const xp = calculateXpForHabit(habit.difficulty);
      gainXp(xp, `Completed ${habit.name}`);
      addToast(`✓ Completed "${habit.name}"`, `+${xp} XP earned!`, 'success');
      
      // Auto-increment linked goals if any
      goals.forEach(goal => {
        if (goal.linkedHabitId === habitId && !goal.completed) {
          const nextNum = goal.currentNumber + (habit.goalType === 'duration' ? (newValue / 60) : (habit.goalType === 'numeric' ? 1 : 1));
          const isDone = nextNum >= goal.targetNumber;
          updateGoal(goal.id, {
            currentNumber: Math.round(nextNum * 10) / 10,
            completed: isDone
          });
          if (isDone) {
            addToast(`🎯 Goal Achieved: "${goal.title}"!`, 'Outstanding milestone reached!', 'success');
          }
        }
      });

      // Check if all scheduled habits for today are now completed -> PERFECT DAY!
      const scheduledToday = habits.filter(h => isHabitScheduledForDate(h, dateStr));
      const allDone = scheduledToday.length > 0 && scheduledToday.every(h => {
        if (h.id === habitId) return newCompleted;
        const comp = updatedCompletions.find(c => c.habitId === h.id && c.date === dateStr);
        return comp && comp.completed && comp.value >= h.targetValue;
      });

      if (allDone && dateStr === getTodayDateStr()) {
        setTimeout(() => {
          sound.playMilestone();
          fireConfetti({
            particleCount: 150,
            spread: 90,
            origin: { y: 0.5 }
          });
          gainXp(50, '🎉 Perfect Day completion bonus!');
          setIsPerfectDayModalOpen(true);
        }, 300);
      }
    } else {
      sound.playUncheck();
    }

    // Check achievement progressions
    checkAchievements(updatedCompletions, habits);
  };

  // Habit operations
  const addHabit = (habitData: Omit<Habit, 'id' | 'createdAt' | 'orderIndex'>) => {
    const id = `h-${Date.now()}`;
    const newHabit: Habit = {
      ...habitData,
      id,
      orderIndex: habits.length,
      createdAt: new Date().toISOString(),
    };
    setHabits(prev => [...prev, newHabit]);
    sound.playClick();
    addToast(`Habit "${newHabit.name}" created!`, 'Ready to build new momentum.', 'success');
  };

  const updateHabit = (habitId: string, updates: Partial<Habit>) => {
    setHabits(prev => prev.map(h => h.id === habitId ? { ...h, ...updates } : h));
    addToast('Habit updated successfully', undefined, 'info');
  };

  const deleteHabit = (habitId: string) => {
    setHabits(prev => prev.filter(h => h.id !== habitId));
    setCompletions(prev => prev.filter(c => c.habitId !== habitId));
    addToast('Habit deleted', undefined, 'warning');
  };

  const archiveHabit = (habitId: string) => {
    updateHabit(habitId, { isArchived: true });
    addToast('Habit moved to archive', undefined, 'info');
  };

  const unarchiveHabit = (habitId: string) => {
    updateHabit(habitId, { isArchived: false });
    addToast('Habit unarchived', undefined, 'success');
  };

  const pauseHabit = (habitId: string) => {
    updateHabit(habitId, { isPaused: true });
    addToast('Habit paused (streaks frozen)', undefined, 'info');
  };

  const resumeHabit = (habitId: string) => {
    updateHabit(habitId, { isPaused: false });
    addToast('Habit resumed!', undefined, 'success');
  };

  const duplicateHabit = (habitId: string) => {
    const source = habits.find(h => h.id === habitId);
    if (!source) return;
    const duplicated: Habit = {
      ...source,
      id: `h-${Date.now()}`,
      name: `${source.name} (Copy)`,
      orderIndex: habits.length,
      createdAt: new Date().toISOString()
    };
    setHabits(prev => [...prev, duplicated]);
    addToast(`Duplicated "${source.name}"`, undefined, 'success');
  };

  const reorderHabits = (reordered: Habit[]) => {
    const updated = reordered.map((h, i) => ({ ...h, orderIndex: i }));
    setHabits(updated);
  };

  // Categories
  const addCategory = (cat: Omit<Category, 'id'>) => {
    const id = `cat-${Date.now()}`;
    setCategories(prev => [...prev, { ...cat, id }]);
    addToast(`Category "${cat.name}" added`, undefined, 'success');
  };

  // Journal
  const addJournalEntry = (entry: Omit<JournalEntry, 'id' | 'createdAt'>) => {
    const existingIndex = journal.findIndex(j => j.date === entry.date);
    let updatedJournal: JournalEntry[];

    if (existingIndex >= 0) {
      updatedJournal = [...journal];
      updatedJournal[existingIndex] = {
        ...updatedJournal[existingIndex],
        ...entry,
        createdAt: new Date().toISOString()
      };
    } else {
      const newEntry: JournalEntry = {
        ...entry,
        id: `j-${entry.date}-${Date.now()}`,
        createdAt: new Date().toISOString()
      };
      updatedJournal = [newEntry, ...journal];
    }
    setJournal(updatedJournal);
    sound.playClick();
    gainXp(15, 'Journal Entry Logged');
    addToast('Journal entry recorded!', '+15 XP earned', 'success');
  };

  // Goals
  const addGoal = (goalData: Omit<Goal, 'id' | 'createdAt' | 'currentNumber' | 'completed'>) => {
    const newGoal: Goal = {
      ...goalData,
      id: `g-${Date.now()}`,
      currentNumber: 0,
      completed: false,
      createdAt: new Date().toISOString()
    };
    setGoals(prev => [...prev, newGoal]);
    addToast(`Goal "${newGoal.title}" created`, 'Aim high!', 'success');
  };

  const updateGoal = (goalId: string, updates: Partial<Goal>) => {
    setGoals(prev => prev.map(g => g.id === goalId ? { ...g, ...updates } : g));
  };

  const deleteGoal = (goalId: string) => {
    setGoals(prev => prev.filter(g => g.id !== goalId));
    addToast('Goal deleted', undefined, 'warning');
  };

  // Notifications
  const markNotificationAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  // User & Settings
  const updateUser = (updates: Partial<UserProfile>) => {
    setUser(prev => prev ? { ...prev, ...updates } : null);
    addToast('Profile updated', undefined, 'success');
  };

  const updateSettings = (updates: Partial<UserSettings>) => {
    setSettings(prev => ({ ...prev, ...updates }));
    addToast('Settings saved', undefined, 'info');
  };

  const loginAsDemo = () => {
    const seed = generateSeedData();
    setUser(seed.user);
    setHabits(seed.habits);
    setCompletions(seed.completions);
    setJournal(seed.journal);
    setGoals(seed.goals);
    setAchievements(seed.achievements);
    setSettings(seed.settings);
    setIsAuthModalOpen(false);
    addToast('Logged in as Hasan 👋', 'Full 60-day demo analytics ready!', 'success');
  };

  const logout = () => {
    setUser(null);
    setIsAuthModalOpen(true);
    addToast('Logged out securely', undefined, 'info');
  };

  const loadSeedData = () => {
    const seed = generateSeedData();
    setUser(seed.user);
    setHabits(seed.habits);
    setCompletions(seed.completions);
    setJournal(seed.journal);
    setGoals(seed.goals);
    setAchievements(seed.achievements);
    setSettings(seed.settings);
    sound.playMilestone();
    addToast('60-Day Demo History Loaded!', 'Explore all charts, heatmaps, and streak metrics.', 'success');
  };

  const resetAllData = () => {
    localStorage.clear();
    const fresh = generateSeedData();
    setUser({
      ...fresh.user,
      id: 'user-new',
      name: 'Explorer',
      email: 'user@momentum.app',
      level: 1,
      xp: 0,
      totalXp: 0,
      xpToNextLevel: 100,
      hasCompletedOnboarding: false,
    });
    setHabits([]);
    setCompletions([]);
    setJournal([]);
    setGoals([]);
    setAchievements(INITIAL_ACHIEVEMENTS);
    addToast('Data cleared', 'All records have been reset to blank.', 'warning');
  };

  const importDataJson = (jsonData: string): boolean => {
    try {
      const parsed = JSON.parse(jsonData);
      if (parsed.habits && Array.isArray(parsed.habits)) {
        if (parsed.user) setUser(parsed.user);
        if (parsed.settings) setSettings(parsed.settings);
        if (parsed.habits) setHabits(parsed.habits);
        if (parsed.completions) setCompletions(parsed.completions);
        if (parsed.journal) setJournal(parsed.journal);
        if (parsed.goals) setGoals(parsed.goals);
        if (parsed.achievements) setAchievements(parsed.achievements);
        if (parsed.categories) setCategories(parsed.categories);
        addToast('Backup imported successfully!', 'All your habits and records are restored.', 'success');
        return true;
      }
      throw new Error('Invalid schema');
    } catch (err) {
      console.error(err);
      addToast('Import failed', 'Invalid JSON backup file format.', 'error');
      return false;
    }
  };

  // Keyboard shortcut listener (Cmd+K, etc.)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Toggle Command Palette with Cmd+K or Ctrl+K
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(prev => !prev);
      }
      
      // If typing in input, don't trigger single key shortcuts
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement).tagName)) {
        return;
      }

      if (e.key === '?' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        setIsShortcutsOpen(prev => !prev);
      } else if (e.key.toLowerCase() === 'n' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        setEditingHabit(null);
        setIsNewHabitModalOpen(true);
      } else if (e.key.toLowerCase() === 'j' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        setIsNewJournalModalOpen(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <AppContext.Provider value={{
      activeTab,
      setActiveTab,
      selectedDate,
      setSelectedDate,
      user,
      settings,
      habits,
      completions,
      categories,
      journal,
      goals,
      achievements,
      notifications,
      toasts,
      insights,
      weeklyReview,

      isCommandPaletteOpen,
      setIsCommandPaletteOpen,
      isNewHabitModalOpen,
      setIsNewHabitModalOpen,
      isNewJournalModalOpen,
      setIsNewJournalModalOpen,
      isNewGoalModalOpen,
      setIsNewGoalModalOpen,
      isAuthModalOpen,
      setIsAuthModalOpen,
      isOnboardingOpen,
      setIsOnboardingOpen,
      isShortcutsOpen,
      setIsShortcutsOpen,
      isPerfectDayModalOpen,
      setIsPerfectDayModalOpen,
      editingHabit,
      setEditingHabit,
      selectedHabitForDetail,
      setSelectedHabitForDetail,
      selectedHabitForTimer,
      setSelectedHabitForTimer,

      toggleHabitCompletion,
      addHabit,
      updateHabit,
      deleteHabit,
      archiveHabit,
      unarchiveHabit,
      pauseHabit,
      resumeHabit,
      duplicateHabit,
      reorderHabits,
      addCategory,
      addJournalEntry,
      addGoal,
      updateGoal,
      deleteGoal,
      markNotificationAsRead,
      markAllNotificationsAsRead,
      clearAllNotifications,
      addToast,
      removeToast,
      gainXp,
      updateUser,
      updateSettings,
      loginAsDemo,
      logout,
      loadSeedData,
      resetAllData,
      importDataJson,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
