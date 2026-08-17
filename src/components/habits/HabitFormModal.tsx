import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { useApp } from '../../context/AppContext';
import { Habit, FrequencyType, GoalType, DifficultyLevel, PriorityLevel } from '../../types';
import { HABIT_ICONS, HABIT_COLORS, getTodayDateStr } from '../../utils/helpers';
import { Icon } from '../common/Icon';
import { 
  Sparkles, 
  Clock, 
  Calendar, 
  Layers, 
  ShieldCheck, 
  Plus, 
  Trash2, 
  Flame,
  Check
} from '../common/Icon';

export const HabitFormModal: React.FC = () => {
  const { 
    isNewHabitModalOpen, 
    setIsNewHabitModalOpen, 
    editingHabit, 
    setEditingHabit, 
    categories, 
    addHabit, 
    updateHabit 
  } = useApp();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState('CheckCircle2');
  const [color, setColor] = useState('#6366F1');
  const [categoryId, setCategoryId] = useState('health');
  
  const [frequencyType, setFrequencyType] = useState<FrequencyType>('daily');
  const [frequencyDays, setFrequencyDays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [frequencyTimes, setFrequencyTimes] = useState<number>(3);
  
  const [goalType, setGoalType] = useState<GoalType>('boolean');
  const [targetValue, setTargetValue] = useState<number>(1);
  const [unit, setUnit] = useState('times');
  
  const [remindersEnabled, setRemindersEnabled] = useState(true);
  const [reminders, setReminders] = useState<string[]>(['08:00']);
  
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('medium');
  const [priority, setPriority] = useState<PriorityLevel>('medium');
  const [habitStackTrigger, setHabitStackTrigger] = useState('');
  const [gracePeriodDays, setGracePeriodDays] = useState<number>(1);
  const [notes, setNotes] = useState('');
  const [startDate, setStartDate] = useState(getTodayDateStr());

  // Populate fields if editing
  useEffect(() => {
    if (editingHabit) {
      setName(editingHabit.name);
      setDescription(editingHabit.description || '');
      setIcon(editingHabit.icon);
      setColor(editingHabit.color);
      setCategoryId(editingHabit.categoryId);
      setFrequencyType(editingHabit.frequencyType);
      setFrequencyDays(editingHabit.frequencyDays || [1, 2, 3, 4, 5]);
      setFrequencyTimes(editingHabit.frequencyTimes || 3);
      setGoalType(editingHabit.goalType);
      setTargetValue(editingHabit.targetValue);
      setUnit(editingHabit.unit || 'times');
      setRemindersEnabled(editingHabit.remindersEnabled);
      setReminders(editingHabit.reminders.length > 0 ? editingHabit.reminders : ['08:00']);
      setDifficulty(editingHabit.difficulty);
      setPriority(editingHabit.priority);
      setHabitStackTrigger(editingHabit.habitStackTrigger || '');
      setGracePeriodDays(editingHabit.gracePeriodDays ?? 1);
      setNotes(editingHabit.notes || '');
      setStartDate(editingHabit.startDate);
    } else {
      // Reset defaults
      setName('');
      setDescription('');
      setIcon('CheckCircle2');
      setColor('#6366F1');
      setCategoryId(categories[0]?.id || 'health');
      setFrequencyType('daily');
      setFrequencyDays([1, 2, 3, 4, 5]);
      setFrequencyTimes(3);
      setGoalType('boolean');
      setTargetValue(1);
      setUnit('times');
      setRemindersEnabled(true);
      setReminders(['08:00']);
      setDifficulty('medium');
      setPriority('medium');
      setHabitStackTrigger('');
      setGracePeriodDays(1);
      setNotes('');
      setStartDate(getTodayDateStr());
    }
  }, [editingHabit, categories, isNewHabitModalOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const habitData = {
      name: name.trim(),
      description: description.trim() || undefined,
      icon,
      color,
      categoryId,
      frequencyType,
      frequencyDays: frequencyType === 'custom' || frequencyType === 'weekdays' ? frequencyDays : undefined,
      frequencyTimes: frequencyType === 'times_per_week' || frequencyType === 'times_per_month' ? frequencyTimes : undefined,
      goalType,
      targetValue: goalType === 'boolean' ? 1 : Math.max(1, targetValue),
      unit: goalType === 'boolean' ? 'check' : unit,
      reminders: remindersEnabled ? reminders : [],
      remindersEnabled,
      difficulty,
      priority,
      habitStackTrigger: habitStackTrigger.trim() || undefined,
      skipDaysAllowed: 0,
      gracePeriodDays,
      notes: notes.trim() || undefined,
      startDate,
      isArchived: editingHabit ? editingHabit.isArchived : false,
      isPaused: editingHabit ? editingHabit.isPaused : false,
      isPinned: editingHabit ? editingHabit.isPinned : false,
    };

    if (editingHabit) {
      updateHabit(editingHabit.id, habitData);
    } else {
      addHabit(habitData);
    }

    setIsNewHabitModalOpen(false);
    setEditingHabit(null);
  };

  const toggleDayOfWeek = (day: number) => {
    setFrequencyDays(prev => 
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day].sort()
    );
  };

  const addReminderTime = () => {
    setReminders(prev => [...prev, '12:00']);
  };

  const updateReminderTime = (index: number, val: string) => {
    setReminders(prev => {
      const next = [...prev];
      next[index] = val;
      return next;
    });
  };

  const removeReminderTime = (index: number) => {
    setReminders(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <Modal
      isOpen={isNewHabitModalOpen}
      onClose={() => {
        setIsNewHabitModalOpen(false);
        setEditingHabit(null);
      }}
      title={editingHabit ? 'Edit Habit' : 'Create New Habit'}
      description="Define routines, tracking frequency, targets, and stacking cues"
      maxWidth="2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Basic Information */}
        <div className="space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-text-muted flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <span>Habit Details</span>
          </h4>

          {/* Name & Description */}
          <div>
            <label className="block text-xs font-semibold text-text mb-1">
              Habit Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g., Read Non-Fiction, 8 Glasses of Water, Morning Run..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-subtle border border-border text-sm text-text placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-text mb-1">
              Description / Motivation
            </label>
            <input
              type="text"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="e.g., Build neural knowledge and cognitive endurance"
              className="w-full px-3.5 py-2 rounded-xl bg-surface-subtle border border-border text-xs text-text placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          {/* Category selection */}
          <div>
            <label className="block text-xs font-semibold text-text mb-1.5">
              Category
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {categories.map(cat => (
                <button
                  type="button"
                  key={cat.id}
                  onClick={() => setCategoryId(cat.id)}
                  className={`flex items-center gap-2 p-2 rounded-xl border text-xs font-medium transition-all text-left ${
                    categoryId === cat.id
                      ? 'border-primary bg-primary/10 text-primary font-semibold'
                      : 'border-border bg-surface-subtle/50 text-text-muted hover:text-text hover:bg-surface-subtle'
                  }`}
                >
                  <div 
                    className="w-5 h-5 rounded-md flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${cat.color}20`, color: cat.color }}
                  >
                    <Icon name={cat.icon} size={12} />
                  </div>
                  <span className="truncate">{cat.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Color & Icon Picker */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-text mb-1.5">
                Accent Color
              </label>
              <div className="flex items-center gap-2 flex-wrap">
                {HABIT_COLORS.map(c => (
                  <button
                    type="button"
                    key={c}
                    onClick={() => setColor(c)}
                    className={`w-7 h-7 rounded-lg transition-transform flex items-center justify-center ${
                      color === c ? 'scale-110 ring-2 ring-offset-2 ring-primary' : 'hover:scale-105'
                    }`}
                    style={{ backgroundColor: c }}
                  >
                    {color === c && <Check className="w-4 h-4 text-white stroke-[3]" />}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-text mb-1.5">
                Habit Icon
              </label>
              <div className="flex items-center gap-1.5 flex-wrap max-h-24 overflow-y-auto p-1 bg-surface-subtle/60 border border-border rounded-xl custom-scrollbar">
                {HABIT_ICONS.map(ic => (
                  <button
                    type="button"
                    key={ic}
                    onClick={() => setIcon(ic)}
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
                      icon === ic
                        ? 'bg-primary text-white shadow-sm'
                        : 'text-text-muted hover:text-text hover:bg-surface'
                    }`}
                  >
                    <Icon name={ic} size={16} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Frequency & Schedule */}
        <div className="space-y-4 border-t border-border pt-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-text-muted flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-primary" />
            <span>Frequency & Schedule</span>
          </h4>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { id: 'daily', label: 'Every Day' },
              { id: 'weekdays', label: 'Weekdays' },
              { id: 'custom', label: 'Custom Days' },
              { id: 'times_per_week', label: 'Times / Week' },
            ].map(freq => (
              <button
                type="button"
                key={freq.id}
                onClick={() => setFrequencyType(freq.id as FrequencyType)}
                className={`py-2 px-3 rounded-xl border text-xs font-medium transition-all ${
                  frequencyType === freq.id
                    ? 'border-primary bg-primary/10 text-primary font-semibold'
                    : 'border-border bg-surface-subtle/50 text-text-muted hover:text-text'
                }`}
              >
                {freq.label}
              </button>
            ))}
          </div>

          {/* Weekday Selector if custom */}
          {frequencyType === 'custom' && (
            <div className="p-3 bg-surface-subtle/50 border border-border rounded-xl">
              <label className="block text-xs font-semibold text-text mb-2">
                Select Active Days
              </label>
              <div className="flex items-center gap-2 justify-between">
                {[
                  { d: 0, l: 'Sun' },
                  { d: 1, l: 'Mon' },
                  { d: 2, l: 'Tue' },
                  { d: 3, l: 'Wed' },
                  { d: 4, l: 'Thu' },
                  { d: 5, l: 'Fri' },
                  { d: 6, l: 'Sat' },
                ].map(item => (
                  <button
                    type="button"
                    key={item.d}
                    onClick={() => toggleDayOfWeek(item.d)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      frequencyDays.includes(item.d)
                        ? 'bg-primary text-white'
                        : 'bg-surface text-text-muted border border-border'
                    }`}
                  >
                    {item.l}
                  </button>
                ))}
              </div>
            </div>
          )}

          {frequencyType === 'times_per_week' && (
            <div className="flex items-center gap-3 p-3 bg-surface-subtle/50 border border-border rounded-xl">
              <span className="text-xs text-text font-medium">Target frequency:</span>
              <input
                type="number"
                min="1"
                max="7"
                value={frequencyTimes}
                onChange={e => setFrequencyTimes(parseInt(e.target.value) || 1)}
                className="w-16 px-2.5 py-1 rounded-lg bg-surface border border-border text-xs font-bold text-center"
              />
              <span className="text-xs text-text-muted">times per week</span>
            </div>
          )}
        </div>

        {/* Section 3: Goal Type & Targets */}
        <div className="space-y-4 border-t border-border pt-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-text-muted flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-primary" />
            <span>Goal Target Type</span>
          </h4>

          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'boolean', label: 'Yes / No', desc: 'Simple check-off' },
              { id: 'numeric', label: 'Quantity', desc: 'e.g. 8 glasses' },
              { id: 'duration', label: 'Duration', desc: 'e.g. 30 minutes' },
            ].map(t => (
              <button
                type="button"
                key={t.id}
                onClick={() => {
                  setGoalType(t.id as GoalType);
                  if (t.id === 'duration') {
                    setTargetValue(30);
                    setUnit('mins');
                  } else if (t.id === 'numeric') {
                    setTargetValue(8);
                    setUnit('glasses');
                  } else {
                    setTargetValue(1);
                    setUnit('check');
                  }
                }}
                className={`p-3 rounded-xl border text-left transition-all ${
                  goalType === t.id
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-surface-subtle/50 text-text-muted hover:text-text'
                }`}
              >
                <div className="text-xs font-bold">{t.label}</div>
                <div className="text-[10px] text-text-muted mt-0.5">{t.desc}</div>
              </button>
            ))}
          </div>

          {goalType !== 'boolean' && (
            <div className="grid grid-cols-2 gap-3 p-3 bg-surface-subtle/50 border border-border rounded-xl">
              <div>
                <label className="block text-xs font-semibold text-text mb-1">
                  Target Value
                </label>
                <input
                  type="number"
                  min="1"
                  value={targetValue}
                  onChange={e => setTargetValue(parseInt(e.target.value) || 1)}
                  className="w-full px-3 py-2 rounded-xl bg-surface border border-border text-xs font-bold text-text focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-text mb-1">
                  Unit Name
                </label>
                <input
                  type="text"
                  value={unit}
                  onChange={e => setUnit(e.target.value)}
                  placeholder={goalType === 'duration' ? 'minutes' : 'glasses, pages, reps'}
                  className="w-full px-3 py-2 rounded-xl bg-surface border border-border text-xs text-text focus:outline-none"
                />
              </div>
            </div>
          )}
        </div>

        {/* Section 4: Reminders & Habit Stacking */}
        <div className="space-y-4 border-t border-border pt-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-text-muted flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-primary" />
            <span>Reminders & Habit Stacking</span>
          </h4>

          {/* Habit Stacking */}
          <div>
            <label className="block text-xs font-semibold text-text mb-1">
              Habit Stacking Cue (Optional)
            </label>
            <input
              type="text"
              value={habitStackTrigger}
              onChange={e => setHabitStackTrigger(e.target.value)}
              placeholder="e.g. 'After morning coffee', 'Right before opening laptop'..."
              className="w-full px-3.5 py-2 rounded-xl bg-surface-subtle border border-border text-xs text-text placeholder-text-muted focus:outline-none"
            />
          </div>

          {/* Reminders list */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-text">Daily Reminders</label>
              <button
                type="button"
                onClick={addReminderTime}
                className="text-xs text-primary hover:text-primary-hover flex items-center gap-1 font-medium"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Time</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {reminders.map((r, idx) => (
                <div key={idx} className="flex items-center gap-1 bg-surface-subtle border border-border px-2.5 py-1.5 rounded-xl">
                  <input
                    type="time"
                    value={r}
                    onChange={e => updateReminderTime(idx, e.target.value)}
                    className="bg-transparent text-xs font-mono font-semibold text-text focus:outline-none"
                  />
                  {reminders.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeReminderTime(idx)}
                      className="text-text-muted hover:text-danger p-0.5 rounded"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Section 5: Advanced (Difficulty, Grace Period) */}
        <div className="space-y-4 border-t border-border pt-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-text-muted flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-primary" />
            <span>Difficulty & Grace Period</span>
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-text mb-1">
                Difficulty Level (XP Multiplier)
              </label>
              <select
                value={difficulty}
                onChange={e => setDifficulty(e.target.value as DifficultyLevel)}
                className="w-full px-3 py-2 rounded-xl bg-surface-subtle border border-border text-xs font-medium text-text focus:outline-none"
              >
                <option value="easy">Easy (+10 XP)</option>
                <option value="medium">Medium (+15 XP)</option>
                <option value="hard">Hard (+25 XP)</option>
                <option value="legendary">Legendary (+50 XP)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-text mb-1">
                Grace Period (Streak Forgiveness)
              </label>
              <select
                value={gracePeriodDays}
                onChange={e => setGracePeriodDays(parseInt(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-xl bg-surface-subtle border border-border text-xs font-medium text-text focus:outline-none"
              >
                <option value="0">Strict (0 missed days)</option>
                <option value="1">1 Day Forgiveness (Recommended)</option>
                <option value="2">2 Days Forgiveness</option>
              </select>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
          <button
            type="button"
            onClick={() => {
              setIsNewHabitModalOpen(false);
              setEditingHabit(null);
            }}
            className="px-4 py-2.5 rounded-xl bg-surface-subtle hover:bg-border text-text text-xs font-semibold transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold shadow-card hover:shadow-card-hover transition-all"
          >
            {editingHabit ? 'Save Changes' : 'Create Habit'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
