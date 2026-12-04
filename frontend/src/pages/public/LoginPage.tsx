import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Lock, LogIn, LogOut, Mail } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { useToast } from '../../context/ToastContext';
import { getApiErrorMessage } from '../../services/api';
import { getDashboardPath, getRoleLabel } from '../../utils/navigation';
import { Logo } from '../../components/common/Logo';
import { ThemeToggle } from '../../components/common/ThemeToggle';

export const LoginPage: React.FC = () => {
  const { user, loading, login, logout } = useAuth();
  const { settings } = useSiteSettings();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const loggedIn = await login(email.trim(), password);
      showToast(`Welcome back, ${loggedIn.name}.`, 'success');
      navigate(getDashboardPath(loggedIn), { replace: true });
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Invalid credentials.');
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOutCurrent = async () => {
    await logout();
    showToast('Signed out cleanly. You can log in with another account.', 'info');
  };

  return (
    <div className="nx-firm-grid flex min-h-screen flex-col justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto mb-6 flex w-full max-w-md items-center justify-between">
        <Link to="/">
          <Logo />
        </Link>
        <Link to="/" className="text-xs font-semibold text-slate-600 hover:text-[#2563EB]">
          ← Back to Website
        </Link>
      </div>

      <div className="nx-card relative mx-auto w-full max-w-md overflow-hidden p-8 shadow-firm">
        <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#2563EB] via-[#7C3AED] to-[#10B981]" />
        <h1 className="text-2xl font-bold text-brand-text">
          Sign in to {settings?.companyName || 'Rivyant'}
        </h1>
        <p className="mt-1.5 text-sm text-brand-muted">
          Access the Main Admin console, Team Leader workspace, or Team Member portal.
        </p>

        {!loading && user && (
          <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 text-xs dark:border-blue-900/50 dark:bg-blue-950/30">
            <div className="font-medium text-brand-text">
              Active session: {user.name} ({getRoleLabel(user.role)})
            </div>
            <p className="mt-0.5 text-brand-muted">
              Continue to your workspace or sign in below to switch accounts.
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <Link
                to={getDashboardPath(user)}
                className="nx-btn-primary !px-3 !py-1.5 text-xs"
              >
                Go to Dashboard <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <button
                type="button"
                onClick={handleSignOutCurrent}
                className="nx-btn-secondary !px-3 !py-1.5 text-xs"
              >
                <LogOut className="h-3.5 w-3.5" /> Sign Out
              </button>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-lg border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-brand-text">Email Address</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted" />
              <input
                required
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@rivyant.com"
                className="nx-input !pl-9"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-brand-text">Password</label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted" />
              <input
                required
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="nx-input !pl-9 !pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-brand-muted hover:text-brand-text"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={submitting} className="nx-btn-primary w-full py-2.5">
            <LogIn className="h-4 w-4" />
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
};
