import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit, Eye, Plus, Search, Trash2 } from 'lucide-react';
import { api, getApiErrorMessage } from '../../services/api';
import { Client, ContactInquiry, Project } from '../../types';
import { Badge, getStatusVariant } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { SkeletonRows } from '../../components/common/Skeleton';
import { EmptyState } from '../../components/common/EmptyState';
import { useToast } from '../../context/ToastContext';

const INITIAL_FORM = {
  name: '',
  company: '',
  email: '',
  phone: '',
  website: '',
  address: '',
  notes: '',
  status: 'Active' as 'Active' | 'Past' | 'Prospect',
};

export const AdminClientsPage: React.FC = () => {
  const { showToast } = useToast();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Client | null>(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [deleteTarget, setDeleteTarget] = useState<Client | null>(null);

  const [detailData, setDetailData] = useState<{
    client: Client;
    projects: Project[];
    inquiries: ContactInquiry[];
  } | null>(null);

  const loadClients = useCallback(async () => {
    setLoading(true);
    try {
      const params = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
      const res = await api.get(`/admin/clients${params}`);
      setClients(res.data.data.clients || []);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to load clients.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [search, showToast]);

  useEffect(() => {
    loadClients();
  }, [loadClients]);

  const openCreate = () => {
    setEditing(null);
    setForm(INITIAL_FORM);
    setFormOpen(true);
  };

  const openEdit = (c: Client) => {
    setEditing(c);
    setForm({
      name: c.name,
      company: c.company || '',
      email: c.email,
      phone: c.phone || '',
      website: c.website || '',
      address: c.address || '',
      notes: c.notes || '',
      status: c.status,
    });
    setFormOpen(true);
  };

  const openDetail = async (id: string) => {
    try {
      const res = await api.get(`/admin/clients/${id}`);
      setDetailData(res.data.data);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to load client details.'), 'error');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.patch(`/admin/clients/${editing._id}`, form);
        showToast('Client updated.', 'success');
      } else {
        await api.post('/admin/clients', form);
        showToast('Client added.', 'success');
      }
      setFormOpen(false);
      loadClients();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to save client.'), 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/admin/clients/${deleteTarget._id}`);
      showToast('Client deleted.', 'success');
      setDeleteTarget(null);
      loadClients();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to delete client.'), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-brand-text">Client Management</h1>
          <p className="text-sm text-brand-muted">
            Securely manage client contacts, associated projects, and inquiry history.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="nx-btn-primary">
          <Plus className="h-4 w-4" /> Add Client
        </button>
      </div>

      <div className="nx-card p-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search clients by name, company, email..."
            className="nx-input !pl-9"
          />
        </div>
      </div>

      {loading ? (
        <SkeletonRows rows={4} />
      ) : clients.length === 0 ? (
        <EmptyState title="No clients yet" description="Add your first client record." />
      ) : (
        <div className="nx-card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-brand-secondary/70 text-xs uppercase text-brand-muted">
              <tr>
                <th className="px-4 py-3.5">Client / Company</th>
                <th className="px-4 py-3.5">Contact</th>
                <th className="px-4 py-3.5">Projects</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {clients.map((c) => (
                <tr key={c._id}>
                  <td className="px-4 py-3.5">
                    <div className="font-semibold text-brand-text">{c.name}</div>
                    <div className="text-xs text-brand-muted">{c.company || 'Individual'}</div>
                  </td>
                  <td className="px-4 py-3.5 text-xs">
                    <div className="text-brand-text">{c.email}</div>
                    <div className="text-brand-muted">{c.phone || '—'}</div>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-brand-muted">
                    {c.projects?.length || 0} linked
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge variant={getStatusVariant(c.status)}>{c.status}</Badge>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => openDetail(c._id)}
                        className="rounded-lg border p-1.5 text-brand-muted hover:text-brand-text"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(c)}
                        className="rounded-lg border p-1.5 text-brand-muted hover:text-brand-text"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(c)}
                        className="rounded-lg border p-1.5 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit Client' : 'Add New Client'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Client Name *</label>
              <input
                required
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="nx-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Company</label>
              <input
                type="text"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                className="nx-input"
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Email *</label>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="nx-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Phone</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="nx-input"
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Website</label>
              <input
                type="text"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                className="nx-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as any })}
                className="nx-input"
              >
                <option value="Active">Active</option>
                <option value="Prospect">Prospect</option>
                <option value="Past">Past</option>
              </select>
            </div>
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
          <div>
            <label className="mb-1 block text-xs font-medium">Private Notes</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="nx-input"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setFormOpen(false)} className="nx-btn-secondary">
              Cancel
            </button>
            <button type="submit" className="nx-btn-primary">
              Save Client
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(detailData)}
        onClose={() => setDetailData(null)}
        title={detailData?.client.name || 'Client Overview'}
        size="lg"
      >
        {detailData && (
          <div className="space-y-5">
            <div className="rounded-xl border bg-brand-secondary/50 p-4 text-xs space-y-1">
              <div><strong>Company:</strong> {detailData.client.company || '—'}</div>
              <div><strong>Email:</strong> {detailData.client.email}</div>
              <div><strong>Phone:</strong> {detailData.client.phone || '—'}</div>
              {detailData.client.notes && <div><strong>Notes:</strong> {detailData.client.notes}</div>}
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase text-brand-muted">
                Associated Projects ({detailData.projects.length})
              </h4>
              <div className="mt-2 space-y-2">
                {detailData.projects.map((p) => (
                  <Link
                    key={p._id}
                    to={`/admin/projects/${p._id}`}
                    className="flex justify-between rounded-lg border p-3 text-xs hover:border-brand-accent"
                  >
                    <span className="font-medium">{p.projectId} · {p.name}</span>
                    <Badge variant={getStatusVariant(p.status)}>{p.status}</Badge>
                  </Link>
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase text-brand-muted">
                Inquiry History ({detailData.inquiries.length})
              </h4>
              <div className="mt-2 space-y-2">
                {detailData.inquiries.map((inq) => (
                  <div key={inq._id} className="rounded-lg border p-3 text-xs">
                    <div className="font-semibold">{inq.serviceInterestedIn}</div>
                    <p className="mt-1 text-brand-muted">{inq.message}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Client"
        message={`Delete client "${deleteTarget?.name}"?`}
        confirmLabel="Delete"
      />
    </div>
  );
};
