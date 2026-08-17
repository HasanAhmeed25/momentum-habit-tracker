import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { useApp } from '../../context/AppContext';
import { Zap, Mail, Lock, User, ArrowRight, Sparkles, CheckCircle2 } from '../common/Icon';

export const AuthModal: React.FC = () => {
  const { 
    isAuthModalOpen, 
    setIsAuthModalOpen, 
    loginAsDemo, 
    updateUser, 
    setIsOnboardingOpen, 
    addToast 
  } = useApp();

  const [authMode, setAuthMode] = useState<'login' | 'register' | 'forgot' | 'reset' | 'verify'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (authMode === 'login') {
      // Simulate login
      updateUser({
        name: name || 'Explorer',
        email: email || 'user@momentum.app',
      });
      setIsAuthModalOpen(false);
      addToast('Welcome back!', 'Logged in successfully.', 'success');
    } else if (authMode === 'register') {
      updateUser({
        name: name || 'New Builder',
        email: email || 'user@momentum.app',
        hasCompletedOnboarding: false,
      });
      setIsAuthModalOpen(false);
      setIsOnboardingOpen(true);
      addToast('Account created!', 'Let\'s tailor your starter routine.', 'success');
    } else if (authMode === 'forgot') {
      setResetSent(true);
      addToast('Password reset link dispatched', 'Check your inbox.', 'info');
    }
  };

  return (
    <Modal
      isOpen={isAuthModalOpen}
      onClose={() => setIsAuthModalOpen(false)}
      maxWidth="md"
      showCloseButton={true}
    >
      <div className="py-2 space-y-6">
        {/* Brand Banner */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white mx-auto shadow-glow">
            <Zap className="w-6 h-6 fill-white" />
          </div>
          <h3 className="text-xl font-display font-bold text-text">
            {authMode === 'login' && 'Sign in to Momentum'}
            {authMode === 'register' && 'Create your Momentum account'}
            {authMode === 'forgot' && 'Reset your password'}
          </h3>
          <p className="text-xs text-text-muted max-w-xs mx-auto">
            {authMode === 'login' && 'Continue building neural consistency and long-term habits.'}
            {authMode === 'register' && 'Join thousands building discipline through micro-habits.'}
            {authMode === 'forgot' && 'Enter your email to receive recovery instructions.'}
          </p>
        </div>

        {/* 1-Click Demo Login Banner */}
        <div className="p-3.5 bg-primary/5 border border-primary/20 rounded-2xl flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-text">Experience Full Demo</h4>
              <p className="text-[11px] text-text-muted">Instant login as Hasan with 60-day history</p>
            </div>
          </div>

          <button
            type="button"
            onClick={loginAsDemo}
            className="px-3 py-1.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold shadow-card transition-all shrink-0"
          >
            Demo Login
          </button>
        </div>

        {/* Auth Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {authMode === 'register' && (
            <div>
              <label className="block text-xs font-semibold text-text mb-1">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. Alex Morgan"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-surface-subtle border border-border text-xs text-text focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-text mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-surface-subtle border border-border text-xs text-text focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
          </div>

          {authMode !== 'forgot' && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-text">Password</label>
                {authMode === 'login' && (
                  <button
                    type="button"
                    onClick={() => setAuthMode('forgot')}
                    className="text-[11px] text-primary hover:underline font-medium"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-surface-subtle border border-border text-xs text-text focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold shadow-card transition-all flex items-center justify-center gap-2 mt-2"
          >
            <span>
              {authMode === 'login' && 'Sign In'}
              {authMode === 'register' && 'Create Account'}
              {authMode === 'forgot' && 'Send Reset Link'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Switch mode links */}
        <div className="text-center pt-2 border-t border-border text-xs text-text-muted">
          {authMode === 'login' && (
            <p>
              Don't have an account?{' '}
              <button
                onClick={() => setAuthMode('register')}
                className="text-primary font-bold hover:underline"
              >
                Sign up
              </button>
            </p>
          )}

          {authMode === 'register' && (
            <p>
              Already have an account?{' '}
              <button
                onClick={() => setAuthMode('login')}
                className="text-primary font-bold hover:underline"
              >
                Sign in
              </button>
            </p>
          )}

          {authMode === 'forgot' && (
            <button
              onClick={() => setAuthMode('login')}
              className="text-primary font-bold hover:underline"
            >
              Back to Sign In
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
};
