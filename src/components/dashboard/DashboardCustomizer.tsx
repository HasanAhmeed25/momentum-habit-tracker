import React from 'react';
import { useApp } from '../../context/AppContext';
import { LayoutGrid, Eye, EyeOff } from '../common/Icon';

interface WidgetOption {
  id: string;
  name: string;
  desc: string;
}

const AVAILABLE_WIDGETS: WidgetOption[] = [
  { id: 'ring', name: 'Progress Ring & Daily Stats', desc: 'Circular completion ring and remaining metrics' },
  { id: 'streaks', name: 'Streak Milestone Badges', desc: 'Current, longest, weekly, and monthly streaks' },
  { id: 'habits', name: 'Today\'s Habits Feed', desc: 'Interactive check-off cards with steppers and timers' },
  { id: 'weekly-chart', name: '7-Day Completion Sparkline', desc: 'Mini consistency trend line' },
  { id: 'heatmap', name: '52-Week Year Heatmap', desc: 'GitHub-style contribution activity grid' },
  { id: 'goals', name: 'Active Long-Term Goals', desc: 'Progress bars for macro targets' },
  { id: 'mood', name: 'Daily Mindset & Energy', desc: 'Today\'s mood reflection snapshot' },
  { id: 'insights', name: 'Smart AI Insights', desc: 'Automated behavioural pattern discoveries' },
];

export const DashboardCustomizer: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { settings, updateSettings, addToast } = useApp();

  if (!isOpen) return null;

  const activeWidgets = settings.activeWidgets || ['ring', 'habits', 'streaks', 'weekly-chart', 'heatmap', 'goals', 'mood', 'insights'];

  const toggleWidget = (widgetId: string) => {
    let updated: string[];
    if (activeWidgets.includes(widgetId)) {
      if (activeWidgets.length <= 1) {
        addToast('At least one widget must remain active', undefined, 'warning');
        return;
      }
      updated = activeWidgets.filter(w => w !== widgetId);
    } else {
      updated = [...activeWidgets, widgetId];
    }
    updateSettings({ activeWidgets: updated });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-lg bg-surface border border-border rounded-2xl p-6 shadow-modal z-10 space-y-4">
        <div className="flex items-center justify-between border-b border-border/80 pb-3">
          <div>
            <h3 className="text-base font-bold text-text flex items-center gap-2">
              <LayoutGrid className="w-4 h-4 text-primary" />
              <span>Customize Dashboard Widgets</span>
            </h3>
            <p className="text-xs text-text-muted mt-0.5">Toggle and arrange your dashboard modules</p>
          </div>
        </div>

        <div className="space-y-2 max-h-80 overflow-y-auto custom-scrollbar pr-1">
          {AVAILABLE_WIDGETS.map(w => {
            const isActive = activeWidgets.includes(w.id);
            return (
              <div
                key={w.id}
                onClick={() => toggleWidget(w.id)}
                className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                  isActive
                    ? 'border-primary/40 bg-primary/[0.03]'
                    : 'border-border bg-surface-subtle/50 opacity-60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-1.5 rounded-lg ${isActive ? 'bg-primary text-white' : 'bg-border text-text-subtle'}`}>
                    {isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-text">{w.name}</h4>
                    <p className="text-[11px] text-text-muted">{w.desc}</p>
                  </div>
                </div>

                <span className={`text-xs font-bold font-mono px-2 py-0.5 rounded ${
                  isActive ? 'text-primary bg-primary/10' : 'text-text-muted bg-border'
                }`}>
                  {isActive ? 'Visible' : 'Hidden'}
                </span>
              </div>
            );
          })}
        </div>

        <div className="flex justify-end pt-3 border-t border-border">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold shadow-card"
          >
            Done Customizing
          </button>
        </div>
      </div>
    </div>
  );
};
