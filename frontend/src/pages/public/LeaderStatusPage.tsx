import React from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Clock, LogOut, ShieldAlert, XCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getDashboardPath } from '../../utils/navigation';
import { Badge, getStatusVariant } from '../../components/common/Badge';
import { Logo } from '../../components/common/Logo';

export const LeaderStatusPage: React.FC = () => {
  const { user, loading, logout, refreshUser } = useAuth();
  const navigate = useNavigate();

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (user.accountStatus === 'approved') {
    return <Navigate to={getDashboardPath(user)} replace />;
  }

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isPending = user.accountStatus === 'pending';
  const isRejected = user.accountStatus === 'rejected';

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-brand-secondary/50 px-4 py-12">
      <div className="mb-6">
        <Logo />
      </div>
      <div className="nx-card w-full max-w-lg p-8 text-center shadow-card">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-brand-secondary">
          {isPending ? (
            <Clock className="h-7 w-7 text-[#F59E0B]" />
          ) : isRejected ? (
            <XCircle className="h-7 w-7 text-[#DC2626]" />
          ) : (
            <ShieldAlert className="h-7 w-7 text-[#DC2626]" />
          )}
        </div>

        <div className="flex justify-center">
          <Badge variant={getStatusVariant(user.accountStatus)}>
            Status: {user.accountStatus.toUpperCase()}
          </Badge>
        </div>

        <h1 className="mt-4 text-2xl font-bold text-brand-text">
          {isPending
            ? 'Application Awaiting Approval'
            : isRejected
              ? 'Registration Not Approved'
              : 'Account Suspended'}
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-brand-muted">
          {isPending &&
            'Your registration has been submitted successfully. Your account is currently awaiting approval from the Rivyant administration team. You will receive access once your registration is approved.'}
          {isRejected &&
            'Your Team Leader registration request was declined by the Rivyant administration team. You do not have access to internal dashboards.'}
          {user.accountStatus === 'suspended' &&
            'Your account has been suspended by the Rivyant administration team. Protected dashboard access has been disabled.'}
        </p>

        {user.rejectionReason && (
          <div className="mt-4 rounded-lg border bg-brand-secondary p-3 text-xs text-brand-muted">
            Note: {user.rejectionReason}
          </div>
        )}

        <div className="mt-6 rounded-xl border bg-brand-secondary/60 p-4 text-left text-xs text-brand-muted space-y-1">
          <div><strong className="text-brand-text">Applicant:</strong> {user.name}</div>
          <div><strong className="text-brand-text">Email:</strong> {user.email}</div>
          {user.specialization && (
            <div><strong className="text-brand-text">Specialization:</strong> {user.specialization}</div>
          )}
        </div>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={refreshUser} className="nx-btn-secondary">
            Refresh Status
          </button>
          <Link to="/" className="nx-btn-secondary">
            Public Website
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-300"
          >
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </div>
      </div>
    </div>
  );
};
