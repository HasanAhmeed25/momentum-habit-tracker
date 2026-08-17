import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { useTheme } from '../../context/ThemeContext';
import { exportBackupJson, exportCompletionsCsv } from '../../utils/storage';
import { sound } from '../../utils/sound';
import { 
  User, 
  Settings as SettingsIcon, 
  Palette, 
  Volume2, 
  VolumeX, 
  Bell, 
  Download, 
  Upload, 
  RotateCcw, 
  Trash2, 
  ShieldAlert, 
  Sparkles, 
  Sun, 
  Moon, 
  Monitor,
  Check
} from '../common/Icon';
import { ThemeMode } from '../../types';

export const SettingsView: React.FC = () => {
  const { 
    user, 
    updateUser, 
    settings, 
    updateSettings, 
    habits, 
    completions, 
    journal, 
    goals, 
    achievements, 
    categories, 
    loadSeedData, 
    resetAllData, 
    importDataJson,
    addToast 
  } = useApp();

  const { theme, setTheme } = useTheme();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [timezone, setTimezone] = useState(user?.timezone || 'America/New_York');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateUser({
      name: name.trim(),
      email: email.trim(),
      bio: bio.trim(),
      avatar: avatar.trim(),
      timezone,
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = event => {
      const text = event.target?.result as string;
      if (text) {
        importDataJson(text);
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const presetAvatars = [
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
  ];

  return (
    <div className="space-y-8 max-w-4xl pb-12">
      {/* Header */}
      <div>
        <h2 className="text-xl font-display font-bold text-text">Account & Settings</h2>
        <p className="text-xs text-text-muted mt-0.5">
          Customize themes, notification behaviors, soundscapes, and export backups
        </p>
      </div>

      {/* 1. Profile Management */}
      <div className="bg-surface border border-border rounded-2xl p-6 shadow-card space-y-5">
        <h3 className="text-base font-bold text-text flex items-center gap-2">
          <User className="w-4 h-4 text-primary" />
          <span>Profile Information</span>
        </h3>

        <form onSubmit={handleProfileSave} className="space-y-4">
          <div className="flex flex-col sm:flex-row items-center gap-4 pb-2">
            <img
              src={avatar || presetAvatars[0]}
              alt={name}
              className="w-16 h-16 rounded-2xl object-cover ring-2 ring-border shrink-0 shadow-sm"
            />
            <div className="space-y-1.5 text-center sm:text-left">
              <span className="text-xs font-semibold text-text block">Choose Avatar Preset</span>
              <div className="flex items-center gap-2">
                {presetAvatars.map((url, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setAvatar(url)}
                    className={`w-9 h-9 rounded-xl overflow-hidden ring-2 transition-all ${
                      avatar === url ? 'ring-primary scale-105' : 'ring-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={url} alt="Preset" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-text mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-surface-subtle border border-border text-xs text-text focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-text mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-surface-subtle border border-border text-xs text-text focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-text mb-1">Personal Bio / Purpose</label>
            <input
              type="text"
              value={bio}
              onChange={e => setBio(e.target.value)}
              placeholder="e.g. Building consistency through micro-habits"
              className="w-full px-3.5 py-2 rounded-xl bg-surface-subtle border border-border text-xs text-text focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold shadow-card transition-all"
            >
              Save Profile Changes
            </button>
          </div>
        </form>
      </div>

      {/* 2. Theme & Sound Preferences */}
      <div className="bg-surface border border-border rounded-2xl p-6 shadow-card space-y-6">
        <h3 className="text-base font-bold text-text flex items-center gap-2">
          <Palette className="w-4 h-4 text-secondary" />
          <span>Visual & Audio Experience</span>
        </h3>

        {/* Theme Mode Selector */}
        <div>
          <label className="block text-xs font-semibold text-text mb-2">Color Theme</label>
          <div className="grid grid-cols-3 gap-3 max-w-md">
            {[
              { id: 'light', label: 'Light', icon: Sun },
              { id: 'dark', label: 'Dark', icon: Moon },
              { id: 'system', label: 'System', icon: Monitor },
            ].map(m => {
              const IconComp = m.icon;
              const isSelected = theme === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setTheme(m.id as ThemeMode);
                    updateSettings({ theme: m.id as ThemeMode });
                  }}
                  className={`p-3.5 rounded-xl border flex flex-col items-center gap-2 transition-all ${
                    isSelected
                      ? 'border-primary bg-primary/10 text-primary font-bold shadow-sm'
                      : 'border-border bg-surface-subtle text-text-muted hover:text-text'
                  }`}
                >
                  <IconComp className="w-5 h-5" />
                  <span className="text-xs">{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sound Effects Toggle */}
        <div className="flex items-center justify-between border-t border-border/60 pt-4">
          <div>
            <div className="flex items-center gap-2">
              {settings.soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-500" /> : <VolumeX className="w-4 h-4 text-text-muted" />}
              <h4 className="text-xs font-bold text-text">Synthesized UI Sound Effects</h4>
            </div>
            <p className="text-[11px] text-text-muted mt-0.5">
              Plays subtle Web Audio chimes on habit check-off, milestones, and level-ups
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              const next = !settings.soundEnabled;
              updateSettings({ soundEnabled: next });
              if (next) sound.playMilestone();
            }}
            className={`w-12 h-6 rounded-full p-1 transition-colors ${
              settings.soundEnabled ? 'bg-primary' : 'bg-border'
            }`}
          >
            <div className={`w-4 h-4 rounded-full bg-white transition-transform ${
              settings.soundEnabled ? 'translate-x-6' : 'translate-x-0'
            }`} />
          </button>
        </div>

        {/* Gamification Toggle */}
        <div className="flex items-center justify-between border-t border-border/60 pt-4">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <h4 className="text-xs font-bold text-text">Gamification & XP Engine</h4>
            </div>
            <p className="text-[11px] text-text-muted mt-0.5">
              Enable XP progression, leveling, milestone celebration modals, and streak badges
            </p>
          </div>

          <button
            type="button"
            onClick={() => updateSettings({ gamificationEnabled: !settings.gamificationEnabled })}
            className={`w-12 h-6 rounded-full p-1 transition-colors ${
              settings.gamificationEnabled ? 'bg-primary' : 'bg-border'
            }`}
          >
            <div className={`w-4 h-4 rounded-full bg-white transition-transform ${
              settings.gamificationEnabled ? 'translate-x-6' : 'translate-x-0'
            }`} />
          </button>
        </div>
      </div>

      {/* 3. Data Portability & Backup */}
      <div className="bg-surface border border-border rounded-2xl p-6 shadow-card space-y-5">
        <h3 className="text-base font-bold text-text flex items-center gap-2">
          <Download className="w-4 h-4 text-emerald-500" />
          <span>Data Portability & Management</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={() => {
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
                addToast('JSON backup downloaded', undefined, 'success');
              }
            }}
            className="flex items-center gap-3 p-4 rounded-xl bg-surface-subtle border border-border hover:bg-border/60 transition-colors text-left"
          >
            <Download className="w-5 h-5 text-emerald-500 shrink-0" />
            <div>
              <h4 className="text-xs font-bold text-text">Export Full Backup (JSON)</h4>
              <p className="text-[11px] text-text-muted">Complete state archive for restoration</p>
            </div>
          </button>

          <button
            onClick={() => {
              exportCompletionsCsv(habits, completions);
              addToast('CSV completion logs downloaded', undefined, 'success');
            }}
            className="flex items-center gap-3 p-4 rounded-xl bg-surface-subtle border border-border hover:bg-border/60 transition-colors text-left"
          >
            <Download className="w-5 h-5 text-indigo-500 shrink-0" />
            <div>
              <h4 className="text-xs font-bold text-text">Export Habit History (CSV)</h4>
              <p className="text-[11px] text-text-muted">Spreadsheet compatible format</p>
            </div>
          </button>

          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full flex items-center gap-3 p-4 rounded-xl bg-surface-subtle border border-border hover:bg-border/60 transition-colors text-left"
            >
              <Upload className="w-5 h-5 text-primary shrink-0" />
              <div>
                <h4 className="text-xs font-bold text-text">Import Backup (JSON)</h4>
                <p className="text-[11px] text-text-muted">Restore data from previous JSON file</p>
              </div>
            </button>
          </div>

          <button
            onClick={loadSeedData}
            className="flex items-center gap-3 p-4 rounded-xl bg-pink-500/5 border border-pink-500/20 hover:bg-pink-500/10 transition-colors text-left"
          >
            <RotateCcw className="w-5 h-5 text-pink-500 shrink-0" />
            <div>
              <h4 className="text-xs font-bold text-text">Load 60-Day Demo History</h4>
              <p className="text-[11px] text-text-muted">Seed realistic trends, streaks, and logs</p>
            </div>
          </button>
        </div>

        <div className="border-t border-border/60 pt-4 flex items-center justify-between">
          <div>
            <h4 className="text-xs font-bold text-rose-500 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4" />
              <span>Reset Application Data</span>
            </h4>
            <p className="text-[11px] text-text-muted">Clears all habits, completions, and logs</p>
          </div>

          <button
            onClick={() => {
              if (window.confirm('Are you sure you want to erase all habits and reset to blank?')) {
                resetAllData();
              }
            }}
            className="px-4 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-bold transition-colors"
          >
            Reset All
          </button>
        </div>
      </div>
    </div>
  );
};
