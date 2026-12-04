import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, ShieldOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getDashboardPath } from '../../utils/navigation';

export const AccessDeniedPage: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const homeTarget = user ? getDashboardPath(user) : '/';

  const handleSwitchAccount = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-secondary/50 px-4">
      <div className="nx-card max-w-md p-8 text-center shadow-card">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400">
          <ShieldOff className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-bold text-brand-text">Access Denied</h1>
        <p className="mt-2 text-sm text-brand-muted">
          You do not have permission to view this area. Please return to your authorized dashboard or switch accounts.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to={homeTarget} className="nx-btn-primary">
            Go to Permitted Area
          </Link>
          {user && (
            <button type="button" onClick={handleSwitchAccount} className="nx-btn-secondary">
              <LogOut className="h-4 w-4" /> Switch Account
            </button>
          )}
          <Link to="/" className="nx-btn-secondary">
            Home
          </Link>
        </div>
      </div>
    </div>
  );
};
