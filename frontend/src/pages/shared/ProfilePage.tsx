import React, { useEffect, useState } from 'react';
import { Lock, Save } from 'lucide-react';
import { api, getApiErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ImageUploadField } from '../../components/common/ImageUploadField';
import { Badge, getStatusVariant } from '../../components/common/Badge';

export const ProfilePage: React.FC = () => {
  const { user, setUser } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    specialization: user?.specialization || '',
    experience: user?.experience || '',
    skills: (user?.skills || []).join(', '),
    bio: user?.bio || '',
    linkedinUrl: user?.linkedinUrl || '',
    githubUrl: user?.githubUrl || '',
    portfolioUrl: user?.portfolioUrl || '',
    profileImage: user?.profileImage || '',
  });

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [saving, setSaving] = useState(false);
  const [changingPass, setChangingPass] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        phone: user.phone || '',
        specialization: user.specialization || '',
        experience: user.experience || '',
        skills: (user.skills || []).join(', '),
        bio: user.bio || '',
        linkedinUrl: user.linkedinUrl || '',
        githubUrl: user.githubUrl || '',
        portfolioUrl: user.portfolioUrl || '',
        profileImage: user.profileImage || '',
      });
    }
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.patch('/auth/profile', form);
      setUser(res.data.data.user);
      showToast('Profile updated successfully.', 'success');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to update profile.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      showToast('New passwords do not match.', 'error');
      return;
    }
    setChangingPass(true);
    try {
      await api.patch('/auth/change-password', {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      showToast('Password updated.', 'success');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Password update failed.'), 'error');
    } finally {
      setChangingPass(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-brand-text">My Profile</h1>
          <p className="text-sm text-brand-muted">Manage your personal details and account security.</p>
        </div>
        {user && (
          <div className="flex items-center gap-2">
            <Badge variant="blue">{user.role.toUpperCase()}</Badge>
            <Badge variant={getStatusVariant(user.accountStatus)}>{user.accountStatus}</Badge>
          </div>
        )}
      </div>

      <form onSubmit={handleSaveProfile} className="nx-card space-y-4 p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium">Full Name *</label>
            <input
              required
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="nx-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Email</label>
            <input disabled type="email" value={user?.email || ''} className="nx-input opacity-70" />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium">Phone</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="nx-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Specialization</label>
            <input
              type="text"
              value={form.specialization}
              onChange={(e) => setForm({ ...form, specialization: e.target.value })}
              className="nx-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Experience</label>
            <input
              type="text"
              value={form.experience}
              onChange={(e) => setForm({ ...form, experience: e.target.value })}
              className="nx-input"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium">Skills (comma-separated)</label>
          <input
            type="text"
            value={form.skills}
            onChange={(e) => setForm({ ...form, skills: e.target.value })}
            className="nx-input"
          />
        </div>

        <ImageUploadField
          label="Profile Image"
          value={form.profileImage}
          onChange={(url) => setForm({ ...form, profileImage: url })}
        />

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium">LinkedIn URL</label>
            <input
              type="text"
              value={form.linkedinUrl}
              onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
              className="nx-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">GitHub URL</label>
            <input
              type="text"
              value={form.githubUrl}
              onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
              className="nx-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Portfolio URL</label>
            <input
              type="text"
              value={form.portfolioUrl}
              onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })}
              className="nx-input"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium">Bio</label>
          <textarea
            rows={3}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            className="nx-input"
          />
        </div>

        <button type="submit" disabled={saving} className="nx-btn-primary">
          <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </form>

      <form onSubmit={handleChangePassword} className="nx-card space-y-4 p-6">
        <h2 className="flex items-center gap-2 text-base font-semibold text-brand-text">
          <Lock className="h-4 w-4 text-[#2563EB]" /> Change Password
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium">Current Password *</label>
            <input
              required
              type="password"
              value={passwords.currentPassword}
              onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
              className="nx-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">New Password (min 8) *</label>
            <input
              required
              minLength={8}
              type="password"
              value={passwords.newPassword}
              onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
              className="nx-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Confirm Password *</label>
            <input
              required
              minLength={8}
              type="password"
              value={passwords.confirmPassword}
              onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
              className="nx-input"
            />
          </div>
        </div>
        <button type="submit" disabled={changingPass} className="nx-btn-secondary">
          {changingPass ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </div>
  );
};
