import React from 'react';
import { useApp } from './context/AppContext';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { MobileNav } from './components/layout/MobileNav';
import { CommandPalette } from './components/layout/CommandPalette';
import { ShortcutsModal } from './components/common/ShortcutsModal';
import { ToastContainer } from './components/common/Toast';

import { DashboardView } from './components/dashboard/DashboardView';
import { HabitList } from './components/habits/HabitList';
import { HabitFormModal } from './components/habits/HabitFormModal';
import { HabitDetailModal } from './components/habits/HabitDetailModal';
import { HabitTimerModal } from './components/habits/HabitTimerModal';

import { CalendarView } from './components/calendar/CalendarView';
import { AnalyticsView } from './components/analytics/AnalyticsView';
import { InsightCards } from './components/analytics/InsightCards';
import { GamificationView } from './components/gamification/GamificationView';
import { JournalView } from './components/journal/JournalView';
import { GoalsView } from './components/goals/GoalsView';
import { WeeklyReviewView } from './components/weeklyReview/WeeklyReviewView';
import { SettingsView } from './components/settings/SettingsView';

import { AuthModal } from './components/auth/AuthModal';
import { OnboardingWizard } from './components/auth/OnboardingWizard';

export const AppContent: React.FC = () => {
  const { activeTab } = useApp();

  return (
    <div className="flex h-screen w-full bg-background text-text overflow-hidden antialiased">
      {/* Desktop Sidebar Navigation */}
      <Sidebar />

      {/* Main Content Viewport */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Top Header */}
        <Header />

        {/* Dynamic Main Body with custom scrollbar */}
        <main className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 pb-24 md:pb-8 custom-scrollbar">
          <div className="max-w-6xl mx-auto w-full animate-fade-in">
            {activeTab === 'dashboard' && <DashboardView />}
            {activeTab === 'habits' && <HabitList />}
            {activeTab === 'calendar' && <CalendarView />}
            {activeTab === 'analytics' && <AnalyticsView />}
            {activeTab === 'goals' && <GoalsView />}
            {activeTab === 'journal' && <JournalView />}
            {activeTab === 'achievements' && <GamificationView />}
            {activeTab === 'insights' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-display font-bold text-text">Smart Behavioral Insights</h2>
                  <p className="text-xs text-text-muted mt-0.5">
                    Machine learning & algorithmic pattern detection applied to your daily routines
                  </p>
                </div>
                <InsightCards />
              </div>
            )}
            {activeTab === 'weekly-review' && <WeeklyReviewView />}
            {activeTab === 'settings' && <SettingsView />}
          </div>
        </main>
      </div>

      {/* Mobile Navigation */}
      <MobileNav />

      {/* Global Modals & Overlays */}
      <CommandPalette />
      <ShortcutsModal />
      <ToastContainer />
      <HabitFormModal />
      <HabitDetailModal />
      <HabitTimerModal />
      <AuthModal />
      <OnboardingWizard />
    </div>
  );
};

export default function App() {
  return <AppContent />;
}
