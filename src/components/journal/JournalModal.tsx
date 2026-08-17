import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { useApp } from '../../context/AppContext';
import { getTodayDateStr } from '../../utils/helpers';
import { MoodScore, EnergyLevel } from '../../types';
import { BookOpen, Sparkles, Save } from '../common/Icon';

export const JournalModal: React.FC = () => {
  const { isNewJournalModalOpen, setIsNewJournalModalOpen, addJournalEntry, journal } = useApp();

  const todayStr = getTodayDateStr();
  const todayEntry = journal.find(j => j.date === todayStr);

  const [mood, setMood] = useState<MoodScore>(4);
  const [energy, setEnergy] = useState<EnergyLevel>('high');
  const [notes, setNotes] = useState('');
  const [wins, setWins] = useState('');
  const [challenges, setChallenges] = useState('');

  useEffect(() => {
    if (todayEntry) {
      setMood(todayEntry.mood);
      setEnergy(todayEntry.energy);
      setNotes(todayEntry.notes);
      setWins(todayEntry.wins || '');
      setChallenges(todayEntry.challenges || '');
    } else {
      setMood(4);
      setEnergy('high');
      setNotes('');
      setWins('');
      setChallenges('');
    }
  }, [todayEntry, isNewJournalModalOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notes.trim() && !wins.trim()) return;

    addJournalEntry({
      date: todayStr,
      mood,
      energy,
      notes: notes.trim(),
      wins: wins.trim() || undefined,
      challenges: challenges.trim() || undefined,
    });

    setIsNewJournalModalOpen(false);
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
      isOpen={isNewJournalModalOpen}
      onClose={() => setIsNewJournalModalOpen(false)}
      title="Daily Reflection & Journal"
      description="Record your mood, energy, highlights, and insights for today"
      maxWidth="lg"
      showCloseButton={true}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Mood Selector */}
        <div>
          <label className="block text-xs font-semibold text-text mb-2">
            Today's State of Mind
          </label>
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

        {/* Notes */}
        <div>
          <label className="block text-xs font-semibold text-text mb-1">
            Reflections / Notes
          </label>
          <textarea
            rows={3}
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="How did today unfold? What thoughts or insights stood out?"
            className="w-full px-3.5 py-2.5 rounded-xl bg-surface-subtle border border-border text-xs text-text placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none"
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
              placeholder="e.g. 10k steps, deep work"
              className="w-full px-3 py-2 rounded-xl bg-surface-subtle border border-border text-xs text-text focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-amber-600 dark:text-amber-400 mb-1">
              Challenges
            </label>
            <input
              type="text"
              value={challenges}
              onChange={e => setChallenges(e.target.value)}
              placeholder="e.g. Afternoon fatigue"
              className="w-full px-3 py-2 rounded-xl bg-surface-subtle border border-border text-xs text-text focus:outline-none"
            />
          </div>
        </div>

        {/* Submit */}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
          <button
            type="button"
            onClick={() => setIsNewJournalModalOpen(false)}
            className="px-4 py-2 rounded-xl bg-surface-subtle hover:bg-border text-text text-xs font-semibold transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold shadow-card transition-all"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Reflection (+15 XP)</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};
