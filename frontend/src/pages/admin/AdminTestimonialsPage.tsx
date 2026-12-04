import React, { useCallback, useEffect, useState } from 'react';
import { Edit, Plus, Star, Trash2 } from 'lucide-react';
import { api, getApiErrorMessage } from '../../services/api';
import { Testimonial } from '../../types';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { useToast } from '../../context/ToastContext';

const INITIAL_FORM = {
  authorName: '',
  authorRole: '',
  company: '',
  quote: '',
  rating: 5,
  projectName: '',
  isApproved: true,
  order: 0,
};

export const AdminTestimonialsPage: React.FC = () => {
  const { showToast } = useToast();
  const [items, setItems] = useState<Testimonial[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Testimonial | null>(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [deleteTarget, setDeleteTarget] = useState<Testimonial | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await api.get('/admin/testimonials');
      setItems(res.data.data.testimonials || []);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to load testimonials.'), 'error');
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.patch(`/admin/testimonials/${editing._id}`, form);
        showToast('Testimonial updated.', 'success');
      } else {
        await api.post('/admin/testimonials', form);
        showToast('Testimonial added.', 'success');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to save testimonial.'), 'error');
    }
  };

  const toggleApproved = async (t: Testimonial) => {
    try {
      await api.patch(`/admin/testimonials/${t._id}`, { isApproved: !t.isApproved });
      load();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Update failed.'), 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/admin/testimonials/${deleteTarget._id}`);
      showToast('Testimonial deleted.', 'success');
      setDeleteTarget(null);
      load();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Delete failed.'), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-brand-text">Testimonials Management</h1>
          <p className="text-sm text-brand-muted">
            Manage client feedback. Only approved testimonials are shown on the public website.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setForm(INITIAL_FORM);
            setModalOpen(true);
          }}
          className="nx-btn-primary"
        >
          <Plus className="h-4 w-4" /> Add Testimonial
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {items.map((t) => (
          <div key={t._id} className="nx-card flex flex-col justify-between p-5">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex gap-1 text-amber-500">
                  {Array.from({ length: t.rating || 5 }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <button type="button" onClick={() => toggleApproved(t)}>
                  <Badge variant={t.isApproved ? 'green' : 'amber'}>
                    {t.isApproved ? 'Approved' : 'Hidden'}
                  </Badge>
                </button>
              </div>
              <p className="mt-3 text-sm text-brand-text">“{t.quote}”</p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t pt-3">
              <div className="text-xs">
                <div className="font-semibold text-brand-text">{t.authorName}</div>
                <div className="text-brand-muted">
                  {t.authorRole}, {t.company}
                </div>
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setEditing(t);
                    setForm({
                      authorName: t.authorName,
                      authorRole: t.authorRole,
                      company: t.company,
                      quote: t.quote,
                      rating: t.rating,
                      projectName: t.projectName || '',
                      isApproved: t.isApproved,
                      order: t.order || 0,
                    });
                    setModalOpen(true);
                  }}
                  className="rounded-lg border p-1.5 text-brand-muted hover:text-brand-text"
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(t)}
                  className="rounded-lg border p-1.5 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Testimonial' : 'Add Testimonial'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Client Name *</label>
              <input
                required
                type="text"
                value={form.authorName}
                onChange={(e) => setForm({ ...form, authorName: e.target.value })}
                className="nx-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Role / Title *</label>
              <input
                required
                type="text"
                value={form.authorRole}
                onChange={(e) => setForm({ ...form, authorRole: e.target.value })}
                className="nx-input"
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Company *</label>
              <input
                required
                type="text"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                className="nx-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Rating (1-5)</label>
              <input
                type="number"
                min={1}
                max={5}
                value={form.rating}
                onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
                className="nx-input"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Quote *</label>
            <textarea
              required
              rows={3}
              value={form.quote}
              onChange={(e) => setForm({ ...form, quote: e.target.value })}
              className="nx-input"
            />
          </div>
          <label className="flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={form.isApproved}
              onChange={(e) => setForm({ ...form, isApproved: e.target.checked })}
            />
            Approved for public display
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="nx-btn-secondary">
              Cancel
            </button>
            <button type="submit" className="nx-btn-primary">
              Save
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Testimonial"
        message={`Delete testimonial from ${deleteTarget?.authorName}?`}
        confirmLabel="Delete"
      />
    </div>
  );
};
