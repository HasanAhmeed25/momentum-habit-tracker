import React from 'react';
import { Modal } from './Modal';
import { useApp } from '../../context/AppContext';
import { Keyboard } from './Icon';

export const ShortcutsModal: React.FC = () => {
  const { isShortcutsOpen, setIsShortcutsOpen } = useApp();

  const shortcuts = [
    { key: 'Cmd / Ctrl + K', description: 'Open global search & command launcher' },
    { key: 'N', description: 'Create a new habit' },
    { key: 'J', description: 'Quick daily journal & mood log' },
    { key: '?', description: 'Show keyboard shortcuts guide' },
    { key: 'Esc', description: 'Close any open modal or drawer' },
  ];

  return (
    <Modal
      isOpen={isShortcutsOpen}
      onClose={() => setIsShortcutsOpen(false)}
      title="Keyboard Shortcuts"
      description="Navigate Momentum with high-speed keyboard commands"
      maxWidth="md"
    >
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-text-muted mb-2">
          <Keyboard className="w-4 h-4 text-primary" />
          <span>Global Navigation</span>
        </div>
        
        <div className="divide-y divide-border/60 border border-border rounded-xl overflow-hidden bg-surface-subtle/40">
          {shortcuts.map((s, idx) => (
            <div key={idx} className="flex items-center justify-between px-4 py-3 text-sm">
              <span className="text-text-muted font-medium">{s.description}</span>
              <kbd className="px-2.5 py-1 text-xs font-mono font-semibold bg-surface border border-border rounded shadow-sm text-text">
                {s.key}
              </kbd>
            </div>
          ))}
        </div>

        <p className="text-xs text-text-subtle text-center pt-2">
          Pro-tip: Press <kbd>Cmd+K</kbd> to jump anywhere in the app instantly.
        </p>
      </div>
    </Modal>
  );
};
