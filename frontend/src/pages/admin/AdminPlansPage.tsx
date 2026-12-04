import React, { useCallback, useEffect, useState } from 'react';
import { Check, Edit, Plus, Trash2 } from 'lucide-react';
import { api, getApiErrorMessage } from '../../services/api';
import { PricingPlan } from '../../types';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { useToast } from '../../context/ToastContext';

const INITIAL_FORM = {
  name: '',
  subtitle: '',
  priceLabel: '',
  billingCycle: 'Starting price',
  description: '',
  features: '',
  isFeatured: false,
  isActive: true,
  ctaText: 'Get Started',
  order: 0,
};

export const AdminPlansPage: React.FC = () => {
  const { showToast } = useToast();
  const [plans, setPlans] = useState<PricingPlan[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PricingPlan | null>(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [deleteTarget, setDeleteTarget] = useState<PricingPlan | null>(null);

  const loadPlans = useCallback(async () => {
    try {
      const res = await api.get('/admin/plans');
      setPlans(res.data.data.plans || []);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to load plans.'), 'error');
    }
  }, [showToast]);

  useEffect(() => {
    loadPlans();
  }, [loadPlans]);

  const openCreate = () => {
    setEditing(null);
    setForm(INITIAL_FORM);
    setModalOpen(true);
  };

  const openEdit = (p: PricingPlan) => {
    setEditing(p);
    setForm({
      name: p.name,
      subtitle: p.subtitle,
      priceLabel: p.priceLabel,
      billingCycle: p.billingCycle || '',
      description: p.description || '',
      features: (p.features || []).join('\n'),
      isFeatured: p.isFeatured,
      isActive: p.isActive,
      ctaText: p.ctaText || 'Get Started',
      order: p.order || 0,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        features: form.features
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      if (editing) {
        await api.patch(`/admin/plans/${editing._id}`, payload);
        showToast('Plan updated.', 'success');
      } else {
        await api.post('/admin/plans', payload);
        showToast('Plan created.', 'success');
      }
      setModalOpen(false);
      loadPlans();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to save plan.'), 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/admin/plans/${deleteTarget._id}`);
      showToast('Plan deleted.', 'success');
      setDeleteTarget(null);
      loadPlans();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Delete failed.'), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-brand-text">Pricing Plans Management</h1>
          <p className="text-sm text-brand-muted">
            Create, edit, feature, activate, or deactivate pricing tiers shown publicly.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="nx-btn-primary">
          <Plus className="h-4 w-4" /> Add Plan
        </button>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {plans.map((p) => (
          <div
            key={p._id}
            className={`nx-card flex flex-col justify-between p-6 ${
              p.isFeatured ? 'border-[#2563EB] ring-1 ring-[#2563EB]' : ''
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-bold text-brand-text">{p.name}</h3>
                <div className="flex gap-1.5">
                  {p.isFeatured && <Badge variant="blue">Featured</Badge>}
                  <Badge variant={p.isActive ? 'green' : 'neutral'}>
                    {p.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
              </div>
              <p className="mt-1 text-xs text-brand-muted">{p.subtitle}</p>
              <div className="mt-4 text-2xl font-bold text-brand-text">{p.priceLabel}</div>
              <ul className="mt-4 space-y-1.5 border-t pt-4 text-xs text-brand-muted">
                {p.features.map((f, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#16A34A]" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-6 flex justify-end gap-2 border-t pt-4">
              <button type="button" onClick={() => openEdit(p)} className="nx-btn-secondary !py-1.5 text-xs">
                <Edit className="h-3.5 w-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(p)}
                className="rounded-lg border p-1.5 text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Plan' : 'Create Plan'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Plan Name *</label>
              <input
                required
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="nx-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Price Label *</label>
              <input
                required
                type="text"
                value={form.priceLabel}
                onChange={(e) => setForm({ ...form, priceLabel: e.target.value })}
                placeholder="$3,999 or Custom"
                className="nx-input"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Subtitle *</label>
            <input
              required
              type="text"
              value={form.subtitle}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
              className="nx-input"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium">Billing Cycle</label>
              <input
                type="text"
                value={form.billingCycle}
                onChange={(e) => setForm({ ...form, billingCycle: e.target.value })}
                className="nx-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">CTA Button Text</label>
              <input
                type="text"
                value={form.ctaText}
                onChange={(e) => setForm({ ...form, ctaText: e.target.value })}
                className="nx-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Order</label>
              <input
                type="number"
                value={form.order}
                onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                className="nx-input"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Features (one per line)</label>
            <textarea
              rows={4}
              value={form.features}
              onChange={(e) => setForm({ ...form, features: e.target.value })}
              className="nx-input"
            />
          </div>
          <div className="flex gap-6">
            <label className="flex items-center gap-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
              />
              Featured Plan
            </label>
            <label className="flex items-center gap-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              />
              Active on Website
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="nx-btn-secondary">
              Cancel
            </button>
            <button type="submit" className="nx-btn-primary">
              Save Plan
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Pricing Plan"
        message={`Delete "${deleteTarget?.name}" plan?`}
        confirmLabel="Delete"
      />
    </div>
  );
};
