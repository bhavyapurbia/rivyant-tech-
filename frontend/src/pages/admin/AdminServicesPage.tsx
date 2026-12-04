import React, { useCallback, useEffect, useState } from 'react';
import { Edit, Plus, Trash2 } from 'lucide-react';
import { api, getApiErrorMessage } from '../../services/api';
import { Service } from '../../types';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { ServiceIcon } from '../../components/common/ServiceIcon';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { useToast } from '../../context/ToastContext';

const INITIAL_FORM = {
  title: '',
  shortDescription: '',
  fullDescription: '',
  iconName: 'Code2',
  features: '',
  order: 0,
  isActive: true,
};

export const AdminServicesPage: React.FC = () => {
  const { showToast } = useToast();
  const { refreshSiteData } = useSiteSettings();
  const [services, setServices] = useState<Service[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null);

  const loadServices = useCallback(async () => {
    try {
      const res = await api.get('/admin/services');
      setServices(res.data.data.services || []);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to load services.'), 'error');
    }
  }, [showToast]);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  const openCreate = () => {
    setEditing(null);
    setForm(INITIAL_FORM);
    setModalOpen(true);
  };

  const openEdit = (s: Service) => {
    setEditing(s);
    setForm({
      title: s.title,
      shortDescription: s.shortDescription,
      fullDescription: s.fullDescription || '',
      iconName: s.iconName || 'Code2',
      features: (s.features || []).join(', '),
      order: s.order || 0,
      isActive: s.isActive,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.patch(`/admin/services/${editing._id}`, form);
        showToast('Service updated.', 'success');
      } else {
        await api.post('/admin/services', form);
        showToast('Service created.', 'success');
      }
      setModalOpen(false);
      await loadServices();
      await refreshSiteData();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to save service.'), 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/admin/services/${deleteTarget._id}`);
      showToast('Service deleted.', 'success');
      setDeleteTarget(null);
      await loadServices();
      await refreshSiteData();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Delete failed.'), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-brand-text">Services Management</h1>
          <p className="text-sm text-brand-muted">
            Add, edit, reorder, or toggle services displayed on the public Rivyant website.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="nx-btn-primary">
          <Plus className="h-4 w-4" /> Add Service
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {services.map((s) => (
          <div key={s._id} className="nx-card flex flex-col justify-between p-5">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB] dark:bg-blue-950/60 dark:text-[#60A5FA]">
                  <ServiceIcon name={s.iconName} />
                </div>
                <Badge variant={s.isActive ? 'green' : 'neutral'}>
                  {s.isActive ? 'Active' : 'Hidden'}
                </Badge>
              </div>
              <h3 className="mt-3 font-semibold text-brand-text">{s.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-brand-muted">{s.shortDescription}</p>
            </div>
            <div className="mt-5 flex justify-end gap-2 border-t pt-3">
              <button type="button" onClick={() => openEdit(s)} className="nx-btn-secondary !py-1.5 text-xs">
                <Edit className="h-3.5 w-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(s)}
                className="rounded-lg border p-1.5 text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Service' : 'Add Service'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Title *</label>
              <input
                required
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="nx-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Icon</label>
              <select
                value={form.iconName}
                onChange={(e) => setForm({ ...form, iconName: e.target.value })}
                className="nx-input"
              >
                {['Globe', 'Layers', 'ShoppingBag', 'Palette', 'Smartphone', 'Cpu', 'Server', 'ShieldCheck', 'Compass', 'Code2'].map(
                  (icon) => (
                    <option key={icon} value={icon}>
                      {icon}
                    </option>
                  )
                )}
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Short Description *</label>
            <textarea
              required
              rows={2}
              value={form.shortDescription}
              onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
              className="nx-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Full Description</label>
            <textarea
              rows={3}
              value={form.fullDescription}
              onChange={(e) => setForm({ ...form, fullDescription: e.target.value })}
              className="nx-input"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Key Features (comma-separated)</label>
              <input
                type="text"
                value={form.features}
                onChange={(e) => setForm({ ...form, features: e.target.value })}
                className="nx-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Display Order</label>
              <input
                type="number"
                value={form.order}
                onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                className="nx-input"
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            />
            Active on public website
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="nx-btn-secondary">
              Cancel
            </button>
            <button type="submit" className="nx-btn-primary">
              Save Service
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Service"
        message={`Delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
      />
    </div>
  );
};
