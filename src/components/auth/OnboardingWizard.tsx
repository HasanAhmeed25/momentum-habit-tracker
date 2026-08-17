import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { useApp } from '../../context/AppContext';
import { Icon } from '../common/Icon';
import { fireConfetti } from '../../utils/confetti';
import { sound } from '../../utils/sound';
import { getTodayDateStr } from '../../utils/helpers';
import { Habit } from '../../types';
import { 
  Sparkles, 
  Check, 
  ArrowRight, 
  ArrowLeft, 
  Flame, 
  Calendar, 
  Clock, 
  Heart, 
  Activity, 
  BookOpen, 
  Zap, 
  Moon, 
  Smile, 
  DollarSign, 
  Compass 
} from '../common/Icon';

export const OnboardingWizard: React.FC = () => {
  const { 
    isOnboardingOpen, 
    setIsOnboardingOpen, 
    addHabit, 
    updateUser, 
    addToast 
  } = useApp();

  const [step, setStep] = useState(1);

  // Step 1: Focus areas
  const [selectedFocus, setSelectedFocus] = useState<string[]>(['Fitness', 'Productivity', 'Sleep']);

  // Step 2: Habits selected
  const [selectedHabits, setSelectedHabits] = useState<string[]>([
    'Drink 8 Glasses of Water',
    'Morning Workout',
    'Read Non-Fiction',
    'Deep Work Sprint'
  ]);

  // Step 3: Frequency
  const [preferredFrequency, setPreferredFrequency] = useState<'daily' | 'weekdays'>('daily');

  // Step 4: Reminder time
  const [reminderTime, setReminderTime] = useState('08:00');

  const focusOptions = [
    { id: 'Fitness', icon: Activity, color: '#F43F5E' },
    { id: 'Health', icon: Heart, color: '#10B981' },
    { id: 'Study', icon: BookOpen, color: '#8B5CF6' },
    { id: 'Productivity', icon: Zap, color: '#6366F1' },
    { id: 'Sleep', icon: Moon, color: '#0EA5E9' },
    { id: 'Mental wellness', icon: Smile, color: '#EC4899' },
    { id: 'Finance', icon: DollarSign, color: '#F59E0B' },
    { id: 'Personal growth', icon: Compass, color: '#3B82F6' },
  ];

  const habitTemplates = [
    { name: 'Drink 8 Glasses of Water', cat: 'health', icon: 'Droplets', color: '#06B6D4', type: 'numeric' as const, val: 8, unit: 'glasses' },
    { name: 'Morning Workout', cat: 'fitness', icon: 'Dumbbell', color: '#F43F5E', type: 'duration' as const, val: 45, unit: 'mins' },
    { name: 'Read Non-Fiction', cat: 'study', icon: 'BookOpen', color: '#8B5CF6', type: 'duration' as const, val: 30, unit: 'mins' },
    { name: 'Deep Work Sprint', cat: 'productivity', icon: 'Zap', color: '#6366F1', type: 'duration' as const, val: 90, unit: 'mins' },
    { name: 'Daily Meditation', cat: 'mindfulness', icon: 'Smile', color: '#10B981', type: 'duration' as const, val: 15, unit: 'mins' },
    { name: 'Track Expenses', cat: 'finance', icon: 'DollarSign', color: '#F59E0B', type: 'boolean' as const, val: 1, unit: 'check' },
    { name: 'Sleep by 11:00 PM', cat: 'sleep', icon: 'Moon', color: '#0EA5E9', type: 'boolean' as const, val: 1, unit: 'check' },
    { name: 'Evening Journaling', cat: 'personal', icon: 'PenTool', color: '#EC4899', type: 'boolean' as const, val: 1, unit: 'check' },
  ];

  const toggleFocus = (id: string) => {
    setSelectedFocus(prev => 
      prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]
    );
  };

  const toggleHabit = (name: string) => {
    setSelectedHabits(prev => 
      prev.includes(name) ? prev.filter(h => h !== name) : [...prev, name]
    );
  };

  const handleFinish = () => {
    // Generate selected habits
    habitTemplates
      .filter(t => selectedHabits.includes(t.name))
      .forEach((t, i) => {
        addHabit({
          name: t.name,
          icon: t.icon,
          color: t.color,
          categoryId: t.cat,
          frequencyType: preferredFrequency,
          goalType: t.type,
          targetValue: t.val,
          unit: t.unit,
          reminders: [reminderTime],
          remindersEnabled: true,
          difficulty: 'medium',
          priority: 'high',
          skipDaysAllowed: 0,
          gracePeriodDays: 1,
          startDate: getTodayDateStr(),
          isArchived: false,
          isPaused: false,
          isPinned: i < 3,
        });
      });

    updateUser({ hasCompletedOnboarding: true });
    setIsOnboardingOpen(false);

    sound.playMilestone();
    fireConfetti({
      particleCount: 150,
      spread: 90,
      origin: { y: 0.5 }
    });

    addToast('🎉 Welcome to Momentum!', 'Your custom starter habit plan has been created.', 'success');
  };

  return (
    <Modal
      isOpen={isOnboardingOpen}
      onClose={() => setIsOnboardingOpen(false)}
      maxWidth="2xl"
      showCloseButton={false}
    >
      <div className="py-2 space-y-6">
        {/* Progress Tracker Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-text-muted">
            <span>Step {step} of 5</span>
            <span className="text-primary font-mono">{Math.round((step / 5) * 100)}% Setup</span>
          </div>
          <div className="w-full bg-surface-subtle rounded-full h-1.5 overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-primary to-secondary rounded-full transition-all duration-300 ease-out"
              style={{ width: `${(step / 5) * 100}%` }}
            />
          </div>
        </div>

        {/* Step 1: Goals & Improvement Areas */}
        {step === 1 && (
          <div className="space-y-4 animate-fade-in">
            <div className="text-center space-y-1">
              <h3 className="text-xl font-display font-bold text-text">
                What do you want to improve?
              </h3>
              <p className="text-xs text-text-muted">
                Select the core dimensions you want to build momentum in.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              {focusOptions.map(opt => {
                const IconComp = opt.icon;
                const isSelected = selectedFocus.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => toggleFocus(opt.id)}
                    className={`p-4 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-2 ${
                      isSelected
                        ? 'border-primary bg-primary/10 text-primary shadow-sm scale-105 font-bold'
                        : 'border-border bg-surface-subtle/50 text-text-muted hover:text-text hover:bg-surface-subtle'
                    }`}
                  >
                    <div 
                      className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{ backgroundColor: `${opt.color}18`, color: opt.color }}
                    >
                      <IconComp className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-semibold">{opt.id}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 2: Preferred Habits */}
        {step === 2 && (
          <div className="space-y-4 animate-fade-in">
            <div className="text-center space-y-1">
              <h3 className="text-xl font-display font-bold text-text">
                Select Starter Habits
              </h3>
              <p className="text-xs text-text-muted">
                Pick the foundational micro-routines to add to your dashboard.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
              {habitTemplates.map(t => {
                const isSelected = selectedHabits.includes(t.name);
                return (
                  <button
                    key={t.name}
                    type="button"
                    onClick={() => toggleHabit(t.name)}
                    className={`p-3 rounded-xl border flex items-center justify-between transition-all text-left ${
                      isSelected
                        ? 'border-primary bg-primary/10 text-primary font-bold'
                        : 'border-border bg-surface-subtle text-text-muted hover:text-text'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div 
                        className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                        style={{ backgroundColor: `${t.color}20`, color: t.color }}
                      >
                        <Icon name={t.icon} size={16} />
                      </div>
                      <span className="text-xs truncate">{t.name}</span>
                    </div>

                    <div className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
                      isSelected ? 'bg-primary text-white' : 'border border-border'
                    }`}>
                      {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 3: Frequency */}
        {step === 3 && (
          <div className="space-y-4 animate-fade-in text-center">
            <div className="space-y-1">
              <h3 className="text-xl font-display font-bold text-text">
                Preferred Tracking Frequency
              </h3>
              <p className="text-xs text-text-muted">
                How often would you like to schedule your starter habits?
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <button
                type="button"
                onClick={() => setPreferredFrequency('daily')}
                className={`p-5 rounded-2xl border text-left transition-all ${
                  preferredFrequency === 'daily'
                    ? 'border-primary bg-primary/10 text-primary ring-2 ring-primary/20'
                    : 'border-border bg-surface-subtle text-text-muted'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Flame className="w-5 h-5 text-amber-500" />
                  <h4 className="text-sm font-bold text-text">Every Single Day</h4>
                </div>
                <p className="text-xs text-text-muted leading-relaxed">
                  Best for automatic subconscious habit formation and strong neural loops.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setPreferredFrequency('weekdays')}
                className={`p-5 rounded-2xl border text-left transition-all ${
                  preferredFrequency === 'weekdays'
                    ? 'border-primary bg-primary/10 text-primary ring-2 ring-primary/20'
                    : 'border-border bg-surface-subtle text-text-muted'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="w-5 h-5 text-indigo-500" />
                  <h4 className="text-sm font-bold text-text">Weekdays Only (Mon-Fri)</h4>
                </div>
                <p className="text-xs text-text-muted leading-relaxed">
                  Tailored for work and productivity routines with flexible weekends.
                </p>
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Reminders */}
        {step === 4 && (
          <div className="space-y-4 animate-fade-in text-center">
            <div className="space-y-1">
              <h3 className="text-xl font-display font-bold text-text">
                Daily Reminder Timing
              </h3>
              <p className="text-xs text-text-muted">
                When would you like Momentum to nudge your daily check-in?
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2">
              {[
                { time: '08:00', label: 'Morning Kickoff', desc: '8:00 AM' },
                { time: '13:00', label: 'Midday Reset', desc: '1:00 PM' },
                { time: '20:30', label: 'Evening Review', desc: '8:30 PM' },
              ].map(t => (
                <button
                  key={t.time}
                  type="button"
                  onClick={() => setReminderTime(t.time)}
                  className={`p-4 rounded-2xl border text-center transition-all ${
                    reminderTime === t.time
                      ? 'border-primary bg-primary/10 text-primary font-bold'
                      : 'border-border bg-surface-subtle text-text-muted'
                  }`}
                >
                  <Clock className="w-5 h-5 mx-auto mb-2 text-primary" />
                  <span className="text-xs font-bold block text-text">{t.label}</span>
                  <span className="text-xs font-mono text-text-muted block mt-0.5">{t.desc}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 5: Review & Plan Generation */}
        {step === 5 && (
          <div className="space-y-5 animate-fade-in text-center">
            <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white mx-auto shadow-glow">
              <Sparkles className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <h3 className="text-2xl font-display font-bold text-text">
                Your Starter Plan is Ready!
              </h3>
              <p className="text-xs text-text-muted max-w-sm mx-auto">
                We've configured {selectedHabits.length} customized anchor habits to kickstart your momentum.
              </p>
            </div>

            <div className="p-4 bg-surface-subtle border border-border rounded-2xl max-h-48 overflow-y-auto text-left space-y-2 custom-scrollbar">
              {selectedHabits.map((name, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs font-semibold text-text">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>{name}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Navigation Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-border">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface-subtle text-text text-xs font-semibold hover:bg-border transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          ) : <div />}

          {step < 5 ? (
            <button
              type="button"
              onClick={() => setStep(step + 1)}
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold shadow-card transition-all"
            >
              <span>Next Step</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold shadow-glow transition-all"
            >
              <Sparkles className="w-4 h-4" />
              <span>Launch Dashboard</span>
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
};
