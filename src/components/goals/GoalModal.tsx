import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { useApp } from '../../context/AppContext';
import { getTodayDateStr } from '../../utils/helpers';
import { Target, Plus } from '../common/Icon';

interface GoalModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GoalModal: React.FC<GoalModalProps> = ({ isOpen, onClose }) => {
  const { addGoal, habits, categories } = useApp();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [targetNumber, setTargetNumber] = useState<number>(20);
  const [unit, setUnit] = useState('books');
  const [deadline, setDeadline] = useState('2026-12-31');
  const [linkedHabitId, setLinkedHabitId] = useState<string>('');
  const [categoryId, setCategoryId] = useState<string>('study');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    addGoal({
      title: title.trim(),
      description: description.trim() || undefined,
      targetNumber: Math.max(1, targetNumber),
      unit: unit.trim() || 'units',
      deadline,
      linkedHabitId: linkedHabitId || undefined,
      categoryId: categoryId || undefined,
    });

    setTitle('');
    setDescription('');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create Long-Term Goal"
      description="Define milestone targets automatically tracked by habit completions"
      maxWidth="md"
      showCloseButton={true}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-text mb-1">Goal Title *</label>
          <input
            type="text"
            required
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="e.g. Read 20 Non-Fiction Books, 150 Workouts..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-surface-subtle border border-border text-sm text-text focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-text mb-1">Description / Target Purpose</label>
          <input
            type="text"
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="e.g. Expand mental models & cognitive stamina"
            className="w-full px-3.5 py-2 rounded-xl bg-surface-subtle border border-border text-xs text-text focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-text mb-1">Target Number</label>
            <input
              type="number"
              min="1"
              value={targetNumber}
              onChange={e => setTargetNumber(parseInt(e.target.value) || 1)}
              className="w-full px-3 py-2 rounded-xl bg-surface-subtle border border-border text-xs font-bold text-text focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-text mb-1">Unit</label>
            <input
              type="text"
              value={unit}
              onChange={e => setUnit(e.target.value)}
              placeholder="books, sessions, hours, km"
              className="w-full px-3 py-2 rounded-xl bg-surface-subtle border border-border text-xs text-text focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-text mb-1">Deadline Date</label>
            <input
              type="date"
              value={deadline}
              onChange={e => setDeadline(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-surface-subtle border border-border text-xs text-text focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-text mb-1">Link to Habit (Auto-sync)</label>
            <select
              value={linkedHabitId}
              onChange={e => setLinkedHabitId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-surface-subtle border border-border text-xs text-text focus:outline-none"
            >
              <option value="">-- None (Manual tracking) --</option>
              {habits.map(h => (
                <option key={h.id} value={h.id}>
                  {h.name} ({h.targetValue} {h.unit})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-surface-subtle text-text text-xs font-semibold"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold shadow-card"
          >
            Create Goal
          </button>
        </div>
      </form>
    </Modal>
  );
};
