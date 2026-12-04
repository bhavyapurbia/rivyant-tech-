import React, { useEffect, useState } from 'react';
import { Activity, Save, Settings } from 'lucide-react';
import { api, getApiErrorMessage } from '../../services/api';
import { ActivityLog, SiteSettings } from '../../types';
import { ImageUploadField } from '../../components/common/ImageUploadField';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { useToast } from '../../context/ToastContext';

export const AdminSettingsPage: React.FC = () => {
  const { showToast } = useToast();
  const { refreshSiteData } = useSiteSettings();
  const [tab, setTab] = useState<'settings' | 'logs'>('settings');
  const [saving, setSaving] = useState(false);
  const [logs, setLogs] = useState<ActivityLog[]>([]);

  const [form, setForm] = useState<SiteSettings>({
    companyName: 'Rivyant',
    tagline: '',
    logoUrl: '',
    heroImageUrl: '',
    contactEmail: '',
    contactPhone: '',
    whatsappNumber: '',
    whatsappCommunityUrl: '',
    address: '',
    socialLinks: { linkedin: '', github: '', twitter: '', instagram: '' },
    defaultTheme: 'light',
    defaultProjectVisibility: 'private',
    heroTitle: '',
    heroSubtitle: '',
    aboutSummary: '',
    aboutMission: '',
    whyItems: [],
    processSteps: [],
    emailNotificationsEnabled: true,
    notifyOnNewInquiry: true,
    notifyOnLeaderRegistration: true,
  });

  useEffect(() => {
    Promise.all([api.get('/admin/settings'), api.get('/admin/activity-logs?limit=100')])
      .then(([setRes, logRes]) => {
        if (setRes.data.data.settings) {
          setForm((prev) => ({ ...prev, ...setRes.data.data.settings }));
        }
        setLogs(logRes.data.data.logs || []);
      })
      .catch((err) => showToast(getApiErrorMessage(err, 'Failed to load settings.'), 'error'));
  }, [showToast]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.patch('/admin/settings', form);
      await refreshSiteData();
      showToast('Platform settings saved.', 'success');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to save settings.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-brand-text">Platform Settings & Audit Logs</h1>
        <p className="text-sm text-brand-muted">
          Manage company details, public website content, defaults, notifications, and review system activity logs.
        </p>
      </div>

      <div className="flex gap-2 border-b pb-2">
        <button
          type="button"
          onClick={() => setTab('settings')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium ${
            tab === 'settings' ? 'bg-[#2563EB] text-white' : 'text-brand-muted hover:bg-brand-secondary'
          }`}
        >
          <Settings className="h-4 w-4" /> General & Website Content
        </button>
        <button
          type="button"
          onClick={() => setTab('logs')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium ${
            tab === 'logs' ? 'bg-[#2563EB] text-white' : 'text-brand-muted hover:bg-brand-secondary'
          }`}
        >
          <Activity className="h-4 w-4" /> System Activity Logs ({logs.length})
        </button>
      </div>

      {tab === 'settings' ? (
        <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
          <div className="nx-card space-y-4 p-6">
            <h2 className="text-base font-semibold text-brand-text">Company Information</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium">Company Name</label>
                <input
                  type="text"
                  value={form.companyName}
                  onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                  className="nx-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Tagline</label>
                <input
                  type="text"
                  value={form.tagline}
                  onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                  className="nx-input"
                />
              </div>
            </div>
            <ImageUploadField
              label="Company Logo URL (Optional)"
              value={form.logoUrl || ''}
              onChange={(url) => setForm({ ...form, logoUrl: url })}
            />
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium">Contact Email</label>
                <input
                  type="email"
                  value={form.contactEmail}
                  onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                  className="nx-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Contact Phone</label>
                <input
                  type="text"
                  value={form.contactPhone}
                  onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                  className="nx-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Address</label>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="nx-input"
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium">WhatsApp Number (for Chat Button)</label>
                <input
                  type="text"
                  value={form.whatsappNumber || ''}
                  onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                  placeholder="+91 9660277327"
                  className="nx-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Join WhatsApp Channel Link</label>
                <input
                  type="url"
                  value={form.whatsappCommunityUrl || ''}
                  onChange={(e) => setForm({ ...form, whatsappCommunityUrl: e.target.value })}
                  placeholder="https://whatsapp.com/channel/..."
                  className="nx-input"
                />
              </div>
            </div>
          </div>

          <div className="nx-card space-y-4 p-6">
            <h2 className="text-base font-semibold text-brand-text">Website Copy</h2>
            <div>
              <label className="mb-1 block text-xs font-medium">Hero Headline</label>
              <input
                type="text"
                value={form.heroTitle}
                onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
                className="nx-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Hero Subtitle</label>
              <textarea
                rows={2}
                value={form.heroSubtitle}
                onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })}
                className="nx-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">About Summary</label>
              <textarea
                rows={2}
                value={form.aboutSummary}
                onChange={(e) => setForm({ ...form, aboutSummary: e.target.value })}
                className="nx-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">About Mission</label>
              <textarea
                rows={2}
                value={form.aboutMission}
                onChange={(e) => setForm({ ...form, aboutMission: e.target.value })}
                className="nx-input"
              />
            </div>
            <ImageUploadField
              label="Hero Showcase Image URL (Optional)"
              value={form.heroImageUrl || ''}
              onChange={(url) => setForm({ ...form, heroImageUrl: url })}
            />
          </div>

          {(form.whyItems?.length || 0) > 0 && (
            <div className="nx-card space-y-4 p-6">
              <h2 className="text-base font-semibold text-brand-text">“Why Us” Website Highlights</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {form.whyItems!.map((item, idx) => (
                  <div key={idx} className="space-y-2 rounded-lg border bg-brand-secondary/40 p-3.5">
                    <div className="grid grid-cols-3 gap-2">
                      <select
                        value={item.iconName}
                        onChange={(e) => {
                          const next = [...form.whyItems!];
                          next[idx] = { ...next[idx], iconName: e.target.value };
                          setForm({ ...form, whyItems: next });
                        }}
                        className="nx-input text-xs"
                      >
                        <option value="Zap">Zap</option>
                        <option value="Layers">Layers</option>
                        <option value="Users">Users</option>
                        <option value="Clock">Clock</option>
                        <option value="Sparkles">Sparkles</option>
                        <option value="HeartHandshake">HeartHandshake</option>
                        <option value="ShieldCheck">ShieldCheck</option>
                        <option value="Globe">Globe</option>
                      </select>
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) => {
                          const next = [...form.whyItems!];
                          next[idx] = { ...next[idx], title: e.target.value };
                          setForm({ ...form, whyItems: next });
                        }}
                        className="nx-input col-span-2 text-xs"
                        placeholder="Title"
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={item.description}
                      onChange={(e) => {
                        const next = [...form.whyItems!];
                        next[idx] = { ...next[idx], description: e.target.value };
                        setForm({ ...form, whyItems: next });
                      }}
                      className="nx-input text-xs"
                      placeholder="Description"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {(form.processSteps?.length || 0) > 0 && (
            <div className="nx-card space-y-4 p-6">
              <h2 className="text-base font-semibold text-brand-text">Delivery Process Steps</h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {form.processSteps!.map((step, idx) => (
                  <div key={idx} className="space-y-2 rounded-lg border bg-brand-secondary/40 p-3">
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={step.num}
                        onChange={(e) => {
                          const next = [...form.processSteps!];
                          next[idx] = { ...next[idx], num: e.target.value };
                          setForm({ ...form, processSteps: next });
                        }}
                        className="nx-input w-14 text-xs font-bold"
                      />
                      <input
                        type="text"
                        value={step.title}
                        onChange={(e) => {
                          const next = [...form.processSteps!];
                          next[idx] = { ...next[idx], title: e.target.value };
                          setForm({ ...form, processSteps: next });
                        }}
                        className="nx-input flex-1 text-xs"
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={step.description}
                      onChange={(e) => {
                        const next = [...form.processSteps!];
                        next[idx] = { ...next[idx], description: e.target.value };
                        setForm({ ...form, processSteps: next });
                      }}
                      className="nx-input text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="nx-card space-y-4 p-6">
            <h2 className="text-base font-semibold text-brand-text">Social Links, Defaults & Notifications</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium">LinkedIn URL</label>
                <input
                  type="text"
                  value={form.socialLinks?.linkedin || ''}
                  onChange={(e) =>
                    setForm({ ...form, socialLinks: { ...form.socialLinks, linkedin: e.target.value } })
                  }
                  className="nx-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Instagram URL</label>
                <input
                  type="text"
                  value={form.socialLinks?.instagram || ''}
                  onChange={(e) =>
                    setForm({ ...form, socialLinks: { ...form.socialLinks, instagram: e.target.value } })
                  }
                  className="nx-input"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium">Website Theme</label>
                <select
                  value="light"
                  disabled
                  className="nx-input bg-slate-50 text-slate-600"
                >
                  <option value="light">Clean White Studio Theme (Active)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Default Project Visibility</label>
                <select
                  value={form.defaultProjectVisibility}
                  onChange={(e) => setForm({ ...form, defaultProjectVisibility: e.target.value as any })}
                  className="nx-input"
                >
                  <option value="private">Private</option>
                  <option value="internal">Internal</option>
                  <option value="public">Public</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-6 pt-2 text-xs font-medium">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(form.emailNotificationsEnabled)}
                  onChange={(e) => setForm({ ...form, emailNotificationsEnabled: e.target.checked })}
                />
                Enable SMTP Email Notifications
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(form.notifyOnNewInquiry)}
                  onChange={(e) => setForm({ ...form, notifyOnNewInquiry: e.target.checked })}
                />
                Notify on New Inquiries
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(form.notifyOnLeaderRegistration)}
                  onChange={(e) => setForm({ ...form, notifyOnLeaderRegistration: e.target.checked })}
                />
                Notify on Leader Registrations
              </label>
            </div>
          </div>

          <button type="submit" disabled={saving} className="nx-btn-primary">
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </form>
      ) : (
        <div className="nx-card overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b bg-brand-secondary/70 uppercase text-brand-muted">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Entity</th>
                <th className="px-4 py-3">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {logs.map((l) => (
                <tr key={l._id}>
                  <td className="px-4 py-3 whitespace-nowrap text-brand-muted">
                    {new Date(l.createdAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 font-medium text-brand-text">{l.user?.name || 'System'}</td>
                  <td className="px-4 py-3 font-mono text-[11px]">{l.action}</td>
                  <td className="px-4 py-3 text-brand-muted">{l.entityType}</td>
                  <td className="px-4 py-3 text-brand-text">{l.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
