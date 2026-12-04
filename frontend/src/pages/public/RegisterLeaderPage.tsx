import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, UserPlus } from 'lucide-react';
import { api, getApiErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Logo } from '../../components/common/Logo';
import { ThemeToggle } from '../../components/common/ThemeToggle';
import { ImageUploadField } from '../../components/common/ImageUploadField';

export const RegisterLeaderPage: React.FC = () => {
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    skills: '',
    specialization: '',
    experience: '',
    portfolioUrl: '',
    githubUrl: '',
    linkedinUrl: '',
    bio: '',
    profileImage: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/auth/register-leader', form);
      setSuccessMessage(res.data.message);
      showToast('Team Leader registration submitted!', 'success');
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Registration failed.');
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-secondary/50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto mb-6 flex max-w-2xl items-center justify-between">
        <Link to="/">
          <Logo />
        </Link>
        <ThemeToggle />
      </div>

      <div className="nx-card mx-auto max-w-2xl p-6 sm:p-8 shadow-card">
        {successMessage ? (
          <div className="py-6 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h1 className="text-2xl font-bold text-brand-text">Application Submitted</h1>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-brand-muted">
              {successMessage}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link to="/login" className="nx-btn-primary">
                Check Status via Login
              </Link>
              <Link to="/" className="nx-btn-secondary">
                Return Home
              </Link>
            </div>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-bold text-brand-text">Team Leader Registration</h1>
            <p className="mt-1.5 text-sm text-brand-muted">
              Submit your profile to lead engineering projects at Rivyant. All applications require Main Admin approval before dashboard access is granted.
            </p>

            {error && (
              <div className="mt-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-700 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-300">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium">Full Name *</label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Priya Nair"
                    className="nx-input"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium">Email Address *</label>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="priya@example.com"
                    className="nx-input"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium">Phone Number *</label>
                  <input
                    required
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+1 (555) 123-4567"
                    className="nx-input"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium">Specialization *</label>
                  <input
                    required
                    type="text"
                    value={form.specialization}
                    onChange={(e) => setForm({ ...form, specialization: e.target.value })}
                    placeholder="Full-Stack Web Applications"
                    className="nx-input"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium">Experience *</label>
                  <input
                    required
                    type="text"
                    value={form.experience}
                    onChange={(e) => setForm({ ...form, experience: e.target.value })}
                    placeholder="5 years"
                    className="nx-input"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium">
                    Skills (comma-separated) *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.skills}
                    onChange={(e) => setForm({ ...form, skills: e.target.value })}
                    placeholder="React, TypeScript, Node.js, MongoDB"
                    className="nx-input"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium">Portfolio URL</label>
                  <input
                    type="url"
                    value={form.portfolioUrl}
                    onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })}
                    placeholder="https://portfolio.dev"
                    className="nx-input"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium">GitHub URL</label>
                  <input
                    type="url"
                    value={form.githubUrl}
                    onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                    placeholder="https://github.com/..."
                    className="nx-input"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium">LinkedIn URL</label>
                  <input
                    type="url"
                    value={form.linkedinUrl}
                    onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
                    placeholder="https://linkedin.com/in/..."
                    className="nx-input"
                  />
                </div>
              </div>

              <ImageUploadField
                label="Profile Image (Optional)"
                value={form.profileImage}
                onChange={(url) => setForm({ ...form, profileImage: url })}
              />

              <div>
                <label className="mb-1.5 block text-xs font-medium">Short Bio *</label>
                <textarea
                  required
                  rows={3}
                  minLength={10}
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  placeholder="Describe your leadership experience and key architectures delivered..."
                  className="nx-input"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium">Password (min 8 chars) *</label>
                  <input
                    required
                    minLength={8}
                    type="password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="••••••••"
                    className="nx-input"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium">Confirm Password *</label>
                  <input
                    required
                    minLength={8}
                    type="password"
                    value={form.confirmPassword}
                    onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                    placeholder="••••••••"
                    className="nx-input"
                  />
                </div>
              </div>

              <button type="submit" disabled={submitting} className="nx-btn-primary w-full py-2.5">
                <UserPlus className="h-4 w-4" />
                {submitting ? 'Submitting Application...' : 'Submit Leader Registration'}
              </button>
            </form>

            <div className="mt-6 border-t pt-5 text-center text-xs text-brand-muted">
              Already registered?{' '}
              <Link to="/login" className="font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:underline">
                Sign in to check your status
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
