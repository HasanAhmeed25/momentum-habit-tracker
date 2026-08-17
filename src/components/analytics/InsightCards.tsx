import React from 'react';
import { useApp } from '../../context/AppContext';
import { SmartInsight } from '../../types';
import { Sparkles, TrendingUp, AlertTriangle, Zap, CheckCircle2, ArrowRight } from '../common/Icon';

export const InsightCards: React.FC = () => {
  const { insights, setIsNewHabitModalOpen, setActiveTab } = useApp();

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'positive': return <Sparkles className="w-5 h-5 text-emerald-500" />;
      case 'warning': return <AlertTriangle className="w-5 h-5 text-amber-500" />;
      case 'synergy': return <Zap className="w-5 h-5 text-indigo-500" />;
      default: return <TrendingUp className="w-5 h-5 text-primary" />;
    }
  };

  const getBorderColor = (type: string) => {
    switch (type) {
      case 'positive': return 'border-emerald-500/30 bg-emerald-500/[0.02]';
      case 'warning': return 'border-amber-500/30 bg-amber-500/[0.02]';
      case 'synergy': return 'border-indigo-500/30 bg-indigo-500/[0.02]';
      default: return 'border-primary/30 bg-primary/[0.02]';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-text flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" />
            <span>Smart Neural Insights</span>
          </h3>
          <p className="text-xs text-text-muted mt-0.5">
            Automated behavioral pattern analysis & recommendations
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {insights.map(insight => (
          <div
            key={insight.id}
            className={`p-5 rounded-2xl border ${getBorderColor(
              insight.type
            )} shadow-card hover:shadow-card-hover transition-all duration-200 flex flex-col justify-between`}
          >
            <div>
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-surface border border-border shrink-0">
                    {getInsightIcon(insight.type)}
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
                      {insight.category}
                    </span>
                    <h4 className="text-sm font-bold text-text">{insight.title}</h4>
                  </div>
                </div>

                {insight.metric && (
                  <span className="text-xs font-mono font-bold px-2 py-1 rounded-md bg-surface border border-border text-primary shrink-0">
                    {insight.metric}
                  </span>
                )}
              </div>

              <p className="text-xs text-text-muted leading-relaxed mt-2">
                {insight.description}
              </p>
            </div>

            {insight.actionPrompt && (
              <div className="pt-4 mt-2 border-t border-border/40 flex justify-end">
                <button
                  onClick={() => {
                    if (insight.actionPrompt?.includes('habit')) {
                      setIsNewHabitModalOpen(true);
                    } else {
                      setActiveTab('habits');
                    }
                  }}
                  className="text-xs font-bold text-primary hover:text-primary-hover flex items-center gap-1 transition-colors"
                >
                  <span>{insight.actionPrompt}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
