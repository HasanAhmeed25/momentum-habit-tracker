import { 
  Habit, 
  HabitCompletion, 
  JournalEntry, 
  Goal, 
  UserProfile, 
  UserSettings, 
  Category, 
  Achievement, 
  AppNotification 
} from '../types';

const STORAGE_KEYS = {
  USER: 'momentum_user_v1',
  SETTINGS: 'momentum_settings_v1',
  HABITS: 'momentum_habits_v1',
  COMPLETIONS: 'momentum_completions_v1',
  JOURNAL: 'momentum_journal_v1',
  GOALS: 'momentum_goals_v1',
  ACHIEVEMENTS: 'momentum_achievements_v1',
  NOTIFICATIONS: 'momentum_notifications_v1',
  CATEGORIES: 'momentum_categories_v1',
};

export function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch (err) {
    console.error(`Failed to load key "${key}" from localStorage:`, err);
    return fallback;
  }
}

export function saveToStorage<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.error(`Failed to save key "${key}" to localStorage:`, err);
  }
}

export function exportBackupJson(state: {
  user: UserProfile;
  settings: UserSettings;
  habits: Habit[];
  completions: HabitCompletion[];
  journal: JournalEntry[];
  goals: Goal[];
  achievements: Achievement[];
  categories: Category[];
}): void {
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", `momentum_backup_${new Date().toISOString().split('T')[0]}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

export function exportCompletionsCsv(habits: Habit[], completions: HabitCompletion[]): void {
  const habitMap = new Map<string, string>();
  habits.forEach(h => habitMap.set(h.id, h.name));

  const headers = ['Date', 'Habit ID', 'Habit Name', 'Completed', 'Value', 'Duration (Mins)', 'Completed At', 'Notes'];
  const rows = completions.map(c => [
    c.date,
    c.habitId,
    `"${(habitMap.get(c.habitId) || 'Unknown').replace(/"/g, '""')}"`,
    c.completed ? 'YES' : 'NO',
    c.value,
    c.durationMinutes ?? 0,
    c.completedAt,
    `"${(c.notes || '').replace(/"/g, '""')}"`
  ]);

  const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", encodeURI(csvContent));
  downloadAnchor.setAttribute("download", `momentum_habit_history_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

export { STORAGE_KEYS };
