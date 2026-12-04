import React, { useCallback, useEffect, useState } from 'react';
import { Briefcase, Search, Trash2 } from 'lucide-react';
import { api, getApiErrorMessage } from '../../services/api';
import { ContactInquiry } from '../../types';
import { Badge, getStatusVariant } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { SkeletonRows } from '../../components/common/Skeleton';
import { useToast } from '../../context/ToastContext';

export const AdminInquiriesPage: React.FC = () => {
  const { showToast } = useToast();
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<ContactInquiry | null>(null);
  const [notes, setNotes] = useState('');
  const [statusVal, setStatusVal] = useState<ContactInquiry['status']>('New');
  const [deleteTarget, setDeleteTarget] = useState<ContactInquiry | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (search.trim()) params.set('search', search.trim());
      const res = await api.get(`/admin/inquiries?${params.toString()}`);
      setInquiries(res.data.data.inquiries || []);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to load inquiries.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const openModal = (inq: ContactInquiry) => {
    setSelected(inq);
    setNotes(inq.adminNotes || '');
    setStatusVal(inq.status);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    try {
      await api.patch(`/admin/inquiries/${selected._id}`, {
        status: statusVal,
        adminNotes: notes,
      });
      showToast('Inquiry updated.', 'success');
      setSelected(null);
      load();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Update failed.'), 'error');
    }
  };

  const convertToClient = async (inq: ContactInquiry) => {
    try {
      await api.post('/admin/clients', {
        name: inq.name,
        company: inq.company || '',
        email: inq.email,
        phone: inq.phone || '',
        status: 'Prospect',
        notes: `Converted from inquiry (${inq.serviceInterestedIn}): ${inq.message}`,
      });
      await api.patch(`/admin/inquiries/${inq._id}`, { status: 'Converted' });
      showToast(`${inq.name} added to Clients.`, 'success');
      load();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to convert inquiry.'), 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/admin/inquiries/${deleteTarget._id}`);
      showToast('Inquiry deleted.', 'success');
      setDeleteTarget(null);
      load();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Delete failed.'), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-brand-text">Contact Inquiries</h1>
        <p className="text-sm text-brand-muted">
          Review incoming project inquiries submitted via the public website contact forms.
        </p>
      </div>

      <div className="nx-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {['all', 'New', 'In Review', 'Contacted', 'Converted', 'Archived'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                statusFilter === st
                  ? 'bg-[#2563EB] text-white'
                  : 'border bg-brand-secondary text-brand-muted hover:text-brand-text'
              }`}
            >
              {st === 'all' ? 'All' : st}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search inquiries..."
            className="nx-input !pl-9"
          />
        </div>
      </div>

      {loading ? (
        <SkeletonRows rows={4} />
      ) : inquiries.length === 0 ? (
        <EmptyState title="No inquiries found" description="Incoming client inquiries will appear here." />
      ) : (
        <div className="space-y-3">
          {inquiries.map((inq) => (
            <div key={inq._id} className="nx-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold text-brand-text">{inq.name}</h3>
                    {inq.company && <span className="text-xs text-brand-muted">({inq.company})</span>}
                    <Badge variant={getStatusVariant(inq.status)}>{inq.status}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-brand-muted">
                    {inq.email} {inq.phone ? `· ${inq.phone}` : ''} · Service:{' '}
                    <strong className="text-brand-text">{inq.serviceInterestedIn}</strong>
                    {inq.budgetRange ? ` · Budget: ${inq.budgetRange}` : ''}
                  </p>
                </div>
                <span className="text-xs text-brand-muted">
                  {new Date(inq.createdAt).toLocaleString()}
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-brand-text">{inq.message}</p>
              {inq.adminNotes && (
                <div className="mt-3 rounded-lg bg-brand-secondary px-3 py-2 text-xs text-brand-muted">
                  <strong>Admin Notes:</strong> {inq.adminNotes}
                </div>
              )}
              <div className="mt-4 flex flex-wrap justify-end gap-2 border-t pt-3">
                {inq.status !== 'Converted' && (
                  <button
                    type="button"
                    onClick={() => convertToClient(inq)}
                    className="nx-btn-secondary !py-1.5 text-xs"
                  >
                    <Briefcase className="h-3.5 w-3.5" /> Convert to Client
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => openModal(inq)}
                  className="nx-btn-primary !py-1.5 text-xs"
                >
                  Update Status / Notes
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(inq)}
                  className="rounded-lg border p-1.5 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title="Manage Inquiry">
        <form onSubmit={handleUpdate} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium">Status</label>
            <select
              value={statusVal}
              onChange={(e) => setStatusVal(e.target.value as any)}
              className="nx-input"
            >
              <option value="New">New</option>
              <option value="In Review">In Review</option>
              <option value="Contacted">Contacted</option>
              <option value="Converted">Converted</option>
              <option value="Archived">Archived</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Internal Notes</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="nx-input"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setSelected(null)} className="nx-btn-secondary">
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
        title="Delete Inquiry"
        message={`Delete inquiry from ${deleteTarget?.name}?`}
        confirmLabel="Delete"
      />
    </div>
  );
};
