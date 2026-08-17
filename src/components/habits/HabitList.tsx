import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { HabitCard } from '../dashboard/HabitCard';
import { Habit } from '../../types';
import { Icon } from '../common/Icon';
import { 
  Search, 
  Plus, 
  Layers, 
  Archive, 
  PauseCircle, 
  ArrowUpDown, 
  ChevronUp, 
  ChevronDown,
  Sparkles,
  Tag
} from '../common/Icon';

export const HabitList: React.FC = () => {
  const { 
    habits, 
    categories, 
    setIsNewHabitModalOpen, 
    reorderHabits,
    addCategory 
  } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<'active' | 'archived' | 'paused'>('active');
  const [searchQuery, setSearchQuery] = useState('');
  const [isReorderMode, setIsReorderMode] = useState(false);
  const [isNewCategoryModalOpen, setIsNewCategoryModalOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('Tag');
  const [newCatColor, setNewCatColor] = useState('#8B5CF6');

  // Filter habits
  const filteredHabits = habits
    .filter(h => {
      // Status filter
      if (selectedStatus === 'active') {
        if (h.isArchived || h.isPaused) return false;
      } else if (selectedStatus === 'archived') {
        if (!h.isArchived) return false;
      } else if (selectedStatus === 'paused') {
        if (!h.isPaused || h.isArchived) return false;
      }

      // Category filter
      if (selectedCategory !== 'all' && h.categoryId !== selectedCategory) {
        return false;
      }

      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return h.name.toLowerCase().includes(q) || (h.description && h.description.toLowerCase().includes(q));
      }

      return true;
    })
    .sort((a, b) => {
      // Pinned first, then orderIndex
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return a.orderIndex - b.orderIndex;
    });

  const moveHabit = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= filteredHabits.length) return;

    const newArr = [...filteredHabits];
    const temp = newArr[index];
    newArr[index] = newArr[targetIndex];
    newArr[targetIndex] = temp;

    reorderHabits(newArr);
  };

  const handleAddCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    addCategory({
      name: newCatName.trim(),
      icon: newCatIcon,
      color: newCatColor,
    });
    setNewCatName('');
    setIsNewCategoryModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-text">My Habits</h2>
          <p className="text-xs text-text-muted mt-0.5">
            Manage, organize, and stack your daily routines
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsReorderMode(!isReorderMode)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
              isReorderMode
                ? 'bg-primary text-white border-primary shadow-sm'
                : 'bg-surface border-border text-text-muted hover:text-text'
            }`}
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
            <span>{isReorderMode ? 'Done Reordering' : 'Reorder'}</span>
          </button>

          <button
            onClick={() => setIsNewHabitModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary-hover text-white rounded-xl text-xs font-bold shadow-card hover:shadow-card-hover transition-all"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>New Habit</span>
          </button>
        </div>
      </div>

      {/* Filter Row: Status Tabs & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-surface border border-border p-2 rounded-2xl shadow-subtle">
        {/* Status tabs */}
        <div className="flex items-center gap-1 bg-surface-subtle p-1 rounded-xl">
          {[
            { id: 'active', label: 'Active', count: habits.filter(h => !h.isArchived && !h.isPaused).length },
            { id: 'paused', label: 'Paused', count: habits.filter(h => h.isPaused && !h.isArchived).length },
            { id: 'archived', label: 'Archived', count: habits.filter(h => h.isArchived).length },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setSelectedStatus(tab.id as 'active' | 'archived' | 'paused')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                selectedStatus === tab.id
                  ? 'bg-surface text-text shadow-sm'
                  : 'text-text-muted hover:text-text'
              }`}
            >
              <span>{tab.label}</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-border text-text-subtle font-mono">
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Search input */}
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 transform -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search habits..."
            className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-surface-subtle border border-border text-xs text-text placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
        </div>
      </div>

      {/* Category Pills Slider */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar">
        <button
          onClick={() => setSelectedCategory('all')}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            selectedCategory === 'all'
              ? 'bg-text text-background shadow-sm'
              : 'bg-surface border border-border text-text-muted hover:text-text'
          }`}
        >
          All Categories ({habits.length})
        </button>

        {categories.map(cat => {
          const count = habits.filter(h => h.categoryId === cat.id).length;
          const isSelected = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap border transition-all ${
                isSelected
                  ? 'border-primary bg-primary/10 text-primary font-bold'
                  : 'bg-surface border-border text-text-muted hover:text-text'
              }`}
            >
              <div 
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: cat.color }}
              />
              <span>{cat.name}</span>
              <span className="text-[10px] text-text-subtle font-mono">({count})</span>
            </button>
          );
        })}

        <button
          onClick={() => setIsNewCategoryModalOpen(true)}
          className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-primary hover:bg-primary/10 border border-dashed border-primary/40 transition-colors whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Category</span>
        </button>
      </div>

      {/* Habits List Grid */}
      {filteredHabits.length === 0 ? (
        <div className="bg-surface border border-border rounded-2xl p-12 text-center shadow-card">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-3">
            <Sparkles className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-text">No habits found</h3>
          <p className="text-xs text-text-muted mt-1 max-w-sm mx-auto">
            {searchQuery
              ? `No habits matching "${searchQuery}".`
              : 'Create your anchor habits to start tracking consistency.'}
          </p>
          <button
            onClick={() => setIsNewHabitModalOpen(true)}
            className="mt-4 px-4 py-2 bg-primary hover:bg-primary-hover text-white rounded-xl text-xs font-bold shadow-card transition-all inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Create First Habit</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredHabits.map((habit, idx) => (
            <div key={habit.id} className="relative flex items-center gap-2">
              {/* Reorder Buttons in reorder mode */}
              {isReorderMode && (
                <div className="flex flex-col gap-1 shrink-0">
                  <button
                    onClick={() => moveHabit(idx, 'up')}
                    disabled={idx === 0}
                    className="p-1 rounded-lg bg-surface border border-border text-text-muted hover:text-text disabled:opacity-30"
                    title="Move up"
                  >
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => moveHabit(idx, 'down')}
                    disabled={idx === filteredHabits.length - 1}
                    className="p-1 rounded-lg bg-surface border border-border text-text-muted hover:text-text disabled:opacity-30"
                    title="Move down"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <div className="flex-1 min-w-0">
                <HabitCard habit={habit} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* New Category Modal */}
      {isNewCategoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setIsNewCategoryModalOpen(false)}
          />
          <div className="relative w-full max-w-sm bg-surface border border-border rounded-2xl p-6 shadow-modal z-10 space-y-4">
            <h3 className="text-base font-bold text-text">Create Custom Category</h3>
            <form onSubmit={handleAddCategorySubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-text mb-1">Category Name</label>
                <input
                  type="text"
                  required
                  value={newCatName}
                  onChange={e => setNewCatName(e.target.value)}
                  placeholder="e.g. Creativity, Career, Language..."
                  className="w-full px-3 py-2 rounded-xl bg-surface-subtle border border-border text-xs text-text focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-text mb-1">Color Theme</label>
                <div className="flex items-center gap-2">
                  {['#6366F1', '#EC4899', '#10B981', '#F59E0B', '#06B6D4', '#8B5CF6'].map(c => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setNewCatColor(c)}
                      className={`w-6 h-6 rounded-md ${newCatColor === c ? 'ring-2 ring-primary ring-offset-1' : ''}`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsNewCategoryModalOpen(false)}
                  className="px-3 py-1.5 rounded-xl bg-surface-subtle text-text text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold"
                >
                  Add Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
