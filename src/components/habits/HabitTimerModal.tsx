import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { useApp } from '../../context/AppContext';
import { Icon } from '../common/Icon';
import { getTodayDateStr } from '../../utils/helpers';
import { sound } from '../../utils/sound';
import { Play, Pause, RotateCcw, Check, Sparkles } from '../common/Icon';

export const HabitTimerModal: React.FC = () => {
  const { 
    selectedHabitForTimer, 
    setSelectedHabitForTimer, 
    toggleHabitCompletion, 
    addToast 
  } = useApp();

  const habit = selectedHabitForTimer;
  const targetSeconds = habit ? habit.targetValue * 60 : 1800; // default 30 mins

  const [secondsRemaining, setSecondsRemaining] = useState(targetSeconds);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    if (habit) {
      setSecondsRemaining(habit.targetValue * 60);
      setIsActive(false);
    }
  }, [habit]);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (isActive && secondsRemaining > 0) {
      interval = setInterval(() => {
        setSecondsRemaining(prev => prev - 1);
      }, 1000);
    } else if (secondsRemaining === 0 && isActive) {
      setIsActive(false);
      sound.playMilestone();
      if (habit) {
        toggleHabitCompletion(habit.id, getTodayDateStr(), habit.targetValue);
        addToast(`🎯 Session Completed: ${habit.name}!`, 'Target duration achieved.', 'success');
      }
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, secondsRemaining, habit, toggleHabitCompletion, addToast]);

  if (!habit) return null;

  const minutes = Math.floor(secondsRemaining / 60);
  const seconds = secondsRemaining % 60;
  const progressPercent = Math.min(100, Math.max(0, ((targetSeconds - secondsRemaining) / targetSeconds) * 100));

  const handleFinishEarly = () => {
    const elapsedMinutes = Math.max(1, Math.round((targetSeconds - secondsRemaining) / 60));
    toggleHabitCompletion(habit.id, getTodayDateStr(), elapsedMinutes);
    setSelectedHabitForTimer(null);
  };

  return (
    <Modal
      isOpen={!!selectedHabitForTimer}
      onClose={() => {
        setIsActive(false);
        setSelectedHabitForTimer(null);
      }}
      maxWidth="md"
      showCloseButton={true}
    >
      <div className="flex flex-col items-center text-center py-4 space-y-6">
        {/* Habit Badge */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-subtle border border-border">
          <Icon name={habit.icon} size={16} color={habit.color} />
          <span className="text-xs font-bold text-text">{habit.name}</span>
        </div>

        {/* Circular Progress Timer Display */}
        <div className="relative w-56 h-56 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90">
            <circle
              cx="112"
              cy="112"
              r="96"
              stroke="currentColor"
              strokeWidth="10"
              className="text-border-subtle"
              fill="transparent"
            />
            <circle
              cx="112"
              cy="112"
              r="96"
              stroke={habit.color}
              strokeWidth="10"
              strokeDasharray={2 * Math.PI * 96}
              strokeDashoffset={2 * Math.PI * 96 * (1 - progressPercent / 100)}
              strokeLinecap="round"
              fill="transparent"
              className="transition-all duration-300 ease-linear"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-4xl font-mono font-extrabold text-text tracking-tight">
              {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </span>
            <span className="text-xs text-text-muted mt-1 font-medium">
              Target: {habit.targetValue} mins
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => {
              setSecondsRemaining(targetSeconds);
              setIsActive(false);
            }}
            className="p-3 rounded-full bg-surface-subtle hover:bg-border text-text-muted hover:text-text transition-colors"
            title="Reset timer"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          <button
            onClick={() => {
              sound.playClick();
              setIsActive(!isActive);
            }}
            className="w-16 h-16 rounded-full bg-primary hover:bg-primary-hover text-white shadow-glow flex items-center justify-center transition-all scale-100 active:scale-95"
            aria-label={isActive ? 'Pause timer' : 'Start timer'}
          >
            {isActive ? (
              <Pause className="w-7 h-7 fill-white stroke-[2.5]" />
            ) : (
              <Play className="w-7 h-7 fill-white stroke-[2.5] ml-0.5" />
            )}
          </button>

          <button
            onClick={handleFinishEarly}
            className="p-3 rounded-full bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 transition-colors"
            title="Complete & Log now"
          >
            <Check className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>

        <p className="text-xs text-text-muted">
          {isActive ? 'Session in progress. Stay focused.' : 'Press play to start your focus timer.'}
        </p>
      </div>
    </Modal>
  );
};
