import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { useApp } from '../../context/AppContext';
import { formatFriendlyDate, getTodayDateStr } from '../../utils/helpers';
import { isHabitScheduledForDate } from '../../utils/analytics';
import { Icon } from '../common/Icon';
import { HabitCard } from '../dashboard/HabitCard';
import { 
  Calendar, 
  Smile, 
  BookOpen, 
  CheckCircle2, 
  Plus, 
  Save 
} from '../common/Icon';
import { MoodScore, EnergyLevel } from '../../types';

interface DayDetailModalProps {
  dateStr: string | null;
  onClose: () => void;
}

export const DayDetailModal: React.FC<DayDetailModalProps> = ({ dateStr, onClose }) => {
  const { 
    habits, 
    completions, 
    journal, 
    addJournalEntry, 
    categories 
  } = useApp();

  const [mood, setMood] = useState<MoodScore>(4);
  const [energy, setEnergy] = useState<EnergyLevel>('high');
  const [notes, setNotes] = useState('');
  const [wins, setWins] = useState('');
  const [challenges, setChallenges] = useState('');

  const targetDate = dateStr || getTodayDateStr();
  const dayJournal = journal.find(j => j.date === targetDate);

  useEffect(() => {
    if (dayJournal) {
      setMood(dayJournal.mood);
      setEnergy(dayJournal.energy);
      setNotes(dayJournal.notes);
      setWins(dayJournal.wins || '');
      setChallenges(dayJournal.challenges || '');
    } else {
      setMood(4);
      setEnergy('high');
      setNotes('');
      setWins('');
      setChallenges('');
    }
  }, [dayJournal, targetDate]);

  if (!dateStr) return null;

  const scheduledHabits = habits.filter(h => isHabitScheduledForDate(h, targetDate));
  let completedCount = 0;
  scheduledHabits.forEach(h => {
    const c = completions.find(comp => comp.habitId === h.id && comp.date === targetDate);
    if (c && c.completed && c.value >= h.targetValue) completedCount++;
  });

  const handleSaveJournal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notes.trim() && !wins.trim()) return;
    addJournalEntry({
      date: targetDate,
      mood,
      energy,
      notes: notes.trim(),
      wins: wins.trim() || undefined,
      challenges: challenges.trim() || undefined,
    });
  };

  const moodEmojis: { score: MoodScore; emoji: string; label: string }[] = [
    { score: 1, emoji: '😞', label: 'Rough' },
    { score: 2, emoji: '😕', label: 'Low' },
    { score: 3, emoji: '😐', label: 'Neutral' },
    { score: 4, emoji: '🙂', label: 'Good' },
    { score: 5, emoji: '😄', label: 'Peak' },
  ];

  return (
    <Modal
      isOpen={!!dateStr}
      onClose={onClose}
      title={`Day Breakdown: ${formatFriendlyDate(targetDate)}`}
      description={`${targetDate} • ${completedCount}/${scheduledHabits.length} habits completed`}
      maxWidth="2xl"
      showCloseButton={true}
    >
      <div className="space-y-6">
        {/* Habits Scheduled on this Day */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-text-muted flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
              <span>Habits on {targetDate}</span>
            </h4>
            <span className="text-xs font-mono font-bold text-primary">
              {completedCount} / {scheduledHabits.length} Done
            </span>
          </div>

          {scheduledHabits.length === 0 ? (
            <div className="p-6 text-center bg-surface-subtle/50 rounded-xl border border-border">
              <p className="text-xs text-text-muted">No habits were scheduled for this date.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {scheduledHabits.map(habit => (
                <HabitCard key={habit.id} habit={habit} dateStr={targetDate} />
              ))}
            </div>
          )}
        </div>

        {/* Daily Journal & Mood Section */}
        <div className="border-t border-border pt-4 space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-text-muted flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-pink-500" />
            <span>Daily Journal & Mood Entry</span>
          </h4>

          <form onSubmit={handleSaveJournal} className="space-y-4">
            {/* Mood selector */}
            <div>
              <label className="block text-xs font-semibold text-text mb-2">How did you feel?</label>
              <div className="flex items-center justify-between gap-2 p-2 bg-surface-subtle border border-border rounded-xl">
                {moodEmojis.map(m => (
                  <button
                    key={m.score}
                    type="button"
                    onClick={() => setMood(m.score)}
                    className={`flex-1 flex flex-col items-center justify-center p-2 rounded-lg transition-all ${
                      mood === m.score
                        ? 'bg-surface shadow-sm scale-105 ring-2 ring-primary ring-offset-1'
                        : 'hover:bg-surface/50 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <span className="text-2xl">{m.emoji}</span>
                    <span className="text-[10px] font-semibold text-text-muted mt-1">{m.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Energy Level */}
            <div>
              <label className="block text-xs font-semibold text-text mb-1.5">Energy Level</label>
              <div className="flex items-center gap-2">
                {[
                  { id: 'low', label: 'Low Energy' },
                  { id: 'medium', label: 'Medium Energy' },
                  { id: 'high', label: 'High Energy' },
                ].map(lvl => (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => setEnergy(lvl.id as EnergyLevel)}
                    className={`flex-1 py-1.5 px-3 rounded-xl border text-xs font-semibold transition-all ${
                      energy === lvl.id
                        ? 'border-primary bg-primary/10 text-primary font-bold'
                        : 'border-border bg-surface-subtle text-text-muted hover:text-text'
                    }`}
                  >
                    {lvl.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Reflections Notes */}
            <div>
              <label className="block text-xs font-semibold text-text mb-1">
                Reflections & Thoughts
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="What went well today? Any key insights..."
                className="w-full px-3.5 py-2 rounded-xl bg-surface-subtle border border-border text-xs text-text placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none"
              />
            </div>

            {/* Wins & Challenges */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-1">
                  Today's Wins
                </label>
                <input
                  type="text"
                  value={wins}
                  onChange={e => setWins(e.target.value)}
                  placeholder="e.g. 10k steps, deep work flow"
                  className="w-full px-3 py-1.5 rounded-xl bg-surface-subtle border border-border text-xs text-text focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-amber-600 dark:text-amber-400 mb-1">
                  Challenges Faced
                </label>
                <input
                  type="text"
                  value={challenges}
                  onChange={e => setChallenges(e.target.value)}
                  placeholder="e.g. Afternoon fatigue, cravings"
                  className="w-full px-3 py-1.5 rounded-xl bg-surface-subtle border border-border text-xs text-text focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="flex items-center gap-1.5 px-4 py-2 bg-primary hover:bg-primary-hover text-white rounded-xl text-xs font-bold shadow-card transition-all"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Journal Record</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </Modal>
  );
};
