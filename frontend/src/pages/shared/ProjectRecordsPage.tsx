import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BellRing,
  Building2,
  Calendar,
  CheckCircle2,
  Copy,
  Download,
  Edit,
  ExternalLink,
  Github,
  Globe,
  IndianRupee,
  Mail,
  MapPin,
  Phone,
  Plus,
  Search,
  Server,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { api, getApiErrorMessage, resolveAssetUrl } from '../../services/api';
import { Project, ProjectCategory, ProjectStatus, User } from '../../types';
import { Badge, getCategoryVariant, getStatusVariant } from '../../components/common/Badge';
import { EmptyState } from '../../components/common/EmptyState';
import { ImageUploadField } from '../../components/common/ImageUploadField';
import { Modal } from '../../components/common/Modal';
import { SkeletonRows } from '../../components/common/Skeleton';
import { useToast } from '../../context/ToastContext';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

const getExpiryBadge = (dateStr?: string | null, labelPrefix = 'Expiry') => {
  if (!dateStr) {
    return {
      text: `${labelPrefix}: Not Set`,
      variant: 'neutral' as const,
      state: 'none' as const,
      daysLeft: null as number | null,
    };
  }
  const dt = new Date(dateStr);
  if (Number.isNaN(dt.getTime())) {
    return {
      text: `${labelPrefix}: Invalid`,
      variant: 'neutral' as const,
      state: 'none' as const,
      daysLeft: null as number | null,
    };
  }
  const daysLeft = Math.ceil((dt.getTime() - Date.now()) / MS_PER_DAY);
  const formatted = dt.toLocaleDateString();

  if (daysLeft <= 0) {
    return {
      text: `${labelPrefix}: Expired (${formatted})`,
      variant: 'red' as const,
      state: 'expired' as const,
      daysLeft,
    };
  }
  if (daysLeft <= 30) {
    return {
      text: `${labelPrefix}: ${daysLeft}d left (${formatted})`,
      variant: 'amber' as const,
      state: 'expiring' as const,
      daysLeft,
    };
  }
  return {
    text: `${labelPrefix}: ${formatted} (${daysLeft}d)`,
    variant: 'green' as const,
    state: 'active' as const,
    daysLeft,
  };
};

const INITIAL_FORM = {
  name: '',
  description: '',
  category: 'Websites' as ProjectCategory,
  status: 'Completed' as ProjectStatus,
  clientName: '',
  ownerPhone: '',
  ownerEmail: '',
  ownerCity: '',
  ownerBusiness: '',
  actualCompletionDate: '',
  repositoryUrl: '',
  productionUrl: '',
  stagingUrl: '',
  domainName: '',
  domainRegistrar: '',
  domainExpiryDate: '',
  provider: '',
  platform: '',
  hostingExpiryDate: '',
  sslStatus: 'Active' as 'Active' | 'Expiring Soon' | 'Expired' | 'Not Configured',
  autoRenew: false,
  budget: '',
  billingStatus: 'Pending' as 'Pending' | 'Advance Paid' | 'Partially Paid' | 'Fully Paid',
  amountPaid: '',
  developerDetails: '',
  technologies: '',
  imageUrl: '',
  leader: '',
  deploymentNotes: '',
};

export const ProjectRecordsPage: React.FC<{ mode: 'admin' | 'leader' }> = ({ mode }) => {
  const { showToast } = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [leaders, setLeaders] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkingExpiry, setCheckingExpiry] = useState(false);

  const [search, setSearch] = useState('');
  const [quickFilter, setQuickFilter] = useState<'all' | 'expiring' | 'expired' | 'billing_pending' | 'live'>('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);

  const basePrefix = mode === 'admin' ? '/admin' : '/leader';

  const loadRecords = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '100' });
      if (search.trim()) params.set('search', search.trim());

      const requests: Promise<any>[] = [api.get(`/projects?${params.toString()}`)];
      if (mode === 'admin') {
        requests.push(api.get('/admin/leaders?status=approved'));
      }
      const [projRes, leaderRes] = await Promise.all(requests);
      setProjects(projRes.data.data.projects || []);
      if (leaderRes) {
        setLeaders(leaderRes.data.data.leaders || []);
      }
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to load project records.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [mode, search, showToast]);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  const handleCheckExpiries = async () => {
    setCheckingExpiry(true);
    try {
      const res = await api.post('/projects/check-expiries');
      showToast(res.data.message, res.data.data?.alertsTriggered > 0 ? 'info' : 'success');
      loadRecords();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to scan domain and hosting expiries.'), 'error');
    } finally {
      setCheckingExpiry(false);
    }
  };

  const openCreate = () => {
    setEditing(null);
    setForm(INITIAL_FORM);
    setModalOpen(true);
  };

  const openEdit = (p: Project) => {
    setEditing(p);
    setForm({
      name: p.name || '',
      description: p.description || '',
      category: p.category || 'Websites',
      status: p.status || 'Completed',
      clientName: p.clientName || '',
      ownerPhone: p.ownerPhone || p.clientContact || '',
      ownerEmail: p.ownerEmail || '',
      ownerCity: p.ownerCity || '',
      ownerBusiness: p.ownerBusiness || '',
      actualCompletionDate: p.actualCompletionDate ? p.actualCompletionDate.slice(0, 10) : '',
      repositoryUrl: p.repositoryUrl || p.publicConfig?.publicGithubUrl || '',
      productionUrl: p.hosting?.productionUrl || p.publicConfig?.liveUrl || '',
      stagingUrl: p.hosting?.stagingUrl || '',
      domainName: p.hosting?.domainName || '',
      domainRegistrar: p.hosting?.domainRegistrar || '',
      domainExpiryDate: p.hosting?.domainExpiryDate ? p.hosting.domainExpiryDate.slice(0, 10) : '',
      provider: p.hosting?.provider || '',
      platform: p.hosting?.platform || '',
      hostingExpiryDate: p.hosting?.hostingExpiryDate ? p.hosting.hostingExpiryDate.slice(0, 10) : '',
      sslStatus: p.hosting?.sslStatus || 'Active',
      autoRenew: Boolean(p.hosting?.autoRenew),
      budget: p.budget || '',
      billingStatus: p.billingStatus || 'Pending',
      amountPaid: p.amountPaid || '',
      developerDetails: p.developerDetails || '',
      technologies: (p.technologies || []).join(', '),
      imageUrl: p.images?.[0] || p.publicConfig?.thumbnail || '',
      leader: p.leader?._id || '',
      deploymentNotes: p.hosting?.deploymentNotes || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const existingRestImages = editing?.images ? editing.images.slice(1) : [];
      const payload: Record<string, any> = {
        name: form.name.trim(),
        description:
          form.description.trim() ||
          `${form.name.trim()} — ${form.ownerBusiness.trim() || form.category} digital solution.`,
        category: form.category,
        status: form.status,
        progress: form.status === 'Completed' ? 100 : editing?.progress ?? 60,
        clientName: form.clientName.trim(),
        clientContact: form.ownerPhone.trim() || form.ownerEmail.trim(),
        ownerPhone: form.ownerPhone.trim(),
        ownerEmail: form.ownerEmail.trim(),
        ownerCity: form.ownerCity.trim(),
        ownerBusiness: form.ownerBusiness.trim(),
        actualCompletionDate: form.actualCompletionDate || null,
        repositoryUrl: form.repositoryUrl.trim(),
        budget: form.budget.trim(),
        billingStatus: form.billingStatus,
        amountPaid: form.amountPaid.trim(),
        developerDetails: form.developerDetails.trim(),
        technologies: form.technologies,
        images: form.imageUrl.trim() ? [form.imageUrl.trim(), ...existingRestImages] : existingRestImages,
        hosting: {
          productionUrl: form.productionUrl.trim(),
          stagingUrl: form.stagingUrl.trim(),
          domainName: form.domainName.trim(),
          domainRegistrar: form.domainRegistrar.trim(),
          domainExpiryDate: form.domainExpiryDate || null,
          provider: form.provider.trim(),
          platform: form.platform.trim(),
          hostingExpiryDate: form.hostingExpiryDate || null,
          sslStatus: form.sslStatus,
          autoRenew: form.autoRenew,
          deploymentNotes: form.deploymentNotes.trim(),
        },
      };

      if (mode === 'admin') {
        payload.leader = form.leader || null;
      }

      if (editing) {
        await api.patch(`/projects/${editing._id}`, payload);
        showToast('Full project record updated & saved to database.', 'success');
      } else {
        await api.post('/projects', payload);
        showToast('New project record added to database.', 'success');
      }

      setModalOpen(false);
      await loadRecords();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to save project record.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const stats = useMemo(() => {
    let expiringSoon = 0;
    let expired = 0;
    let liveCount = 0;

    for (const p of projects) {
      const dom = getExpiryBadge(p.hosting?.domainExpiryDate);
      const host = getExpiryBadge(p.hosting?.hostingExpiryDate);
      if (dom.state === 'expired' || host.state === 'expired') expired += 1;
      else if (dom.state === 'expiring' || host.state === 'expiring') expiringSoon += 1;
      if (p.hosting?.productionUrl || p.publicConfig?.liveUrl) liveCount += 1;
    }

    return { total: projects.length, expiringSoon, expired, liveCount };
  }, [projects]);

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const dom = getExpiryBadge(p.hosting?.domainExpiryDate);
      const host = getExpiryBadge(p.hosting?.hostingExpiryDate);
      if (quickFilter === 'expiring') {
        return dom.state === 'expiring' || host.state === 'expiring' || dom.state === 'expired' || host.state === 'expired';
      }
      if (quickFilter === 'expired') {
        return dom.state === 'expired' || host.state === 'expired';
      }
      if (quickFilter === 'billing_pending') {
        return p.billingStatus !== 'Fully Paid';
      }
      if (quickFilter === 'live') {
        return Boolean(p.hosting?.productionUrl || p.publicConfig?.liveUrl);
      }
      return true;
    });
  }, [projects, quickFilter]);

  const copySummary = async (p: Project) => {
    const lines = [
      `Project: ${p.name} (${p.projectId})`,
      `Owner: ${p.clientName} | Business: ${p.ownerBusiness || '-'} | City: ${p.ownerCity || '-'}`,
      `Phone: ${p.ownerPhone || p.clientContact || '-'} | Email: ${p.ownerEmail || '-'}`,
      `Price Charged: ${p.budget || '-'} (${p.billingStatus || 'Pending'})`,
      `Domain: ${p.hosting?.domainName || '-'} | Domain Expiry: ${p.hosting?.domainExpiryDate ? p.hosting.domainExpiryDate.slice(0, 10) : '-'}`,
      `Hosting: ${p.hosting?.provider || '-'} | Hosting Expiry: ${p.hosting?.hostingExpiryDate ? p.hosting.hostingExpiryDate.slice(0, 10) : '-'}`,
      `Live URL: ${p.hosting?.productionUrl || p.publicConfig?.liveUrl || '-'}`,
      `GitHub: ${p.repositoryUrl || '-'}`,
      `Completion Date: ${p.actualCompletionDate ? p.actualCompletionDate.slice(0, 10) : '-'}`,
      `Developer(s): ${p.developerDetails || p.leader?.name || '-'}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      showToast('Project record summary copied.', 'success');
    } catch {
      showToast('Unable to copy summary to clipboard.', 'error');
    }
  };

  const exportCsv = () => {
    const headers = [
      'Project ID',
      'Project Name',
      'Status',
      'Owner Name',
      'Business',
      'City',
      'Phone',
      'Email',
      'Price Charged',
      'Billing Status',
      'Amount Paid',
      'Completion Date',
      'Live URL',
      'GitHub Link',
      'Domain',
      'Registrar',
      'Domain Expiry',
      'Hosting Provider',
      'Hosting Expiry',
      'Developer Details',
      'Team Leader',
    ];
    const escapeCell = (val: unknown) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = filteredProjects.map((p) =>
      [
        p.projectId,
        p.name,
        p.status,
        p.clientName,
        p.ownerBusiness,
        p.ownerCity,
        p.ownerPhone || p.clientContact,
        p.ownerEmail,
        p.budget,
        p.billingStatus || 'Pending',
        p.amountPaid,
        p.actualCompletionDate ? p.actualCompletionDate.slice(0, 10) : '',
        p.hosting?.productionUrl || p.publicConfig?.liveUrl,
        p.repositoryUrl,
        p.hosting?.domainName,
        p.hosting?.domainRegistrar,
        p.hosting?.domainExpiryDate ? p.hosting.domainExpiryDate.slice(0, 10) : '',
        p.hosting?.provider,
        p.hosting?.hostingExpiryDate ? p.hosting.hostingExpiryDate.slice(0, 10) : '',
        p.developerDetails,
        p.leader?.name,
      ]
        .map(escapeCell)
        .join(',')
    );
    const csv = [headers.map(escapeCell).join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rivyant-project-records-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">
            Project Records & Domain Tracker
          </h1>
          <p className="text-xs text-slate-600 sm:text-sm">
            Owner details, business, city, billing, developer info, GitHub/live links, and expiry alerts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCheckExpiries}
            disabled={checkingExpiry}
            className="nx-btn-secondary !px-2.5 !py-1.5 text-[11px] sm:!px-3.5 sm:!py-2 sm:text-xs"
          >
            <BellRing className="h-3.5 w-3.5 text-amber-600 sm:h-4 sm:w-4" />
            {checkingExpiry ? 'Checking...' : 'Check Expiries'}
          </button>
          <button type="button" onClick={exportCsv} className="nx-btn-secondary !px-2.5 !py-1.5 text-[11px] sm:!px-3.5 sm:!py-2 sm:text-xs">
            <Download className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> CSV
          </button>
          <button type="button" onClick={openCreate} className="nx-btn-primary !px-3 !py-1.5 text-[11px] sm:!px-4 sm:!py-2 sm:text-xs">
            <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> Add Record
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
        <div className="nx-card flex items-center justify-between p-3 sm:p-4">
          <div>
            <p className="text-[11px] font-medium text-slate-500 sm:text-xs">Total Records</p>
            <p className="mt-0.5 text-lg font-bold text-slate-900 sm:mt-1 sm:text-2xl">{stats.total}</p>
          </div>
          <div className="rounded-xl bg-blue-50 p-2 text-blue-600 ring-1 ring-blue-200/70 sm:p-2.5">
            <Globe className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
        </div>

        <div className="nx-card flex items-center justify-between p-3 sm:p-4">
          <div>
            <p className="text-[11px] font-medium text-slate-500 sm:text-xs">Expiring ≤ 30d</p>
            <p className="mt-0.5 text-lg font-bold text-amber-700 sm:mt-1 sm:text-2xl">{stats.expiringSoon}</p>
          </div>
          <div className="rounded-xl bg-amber-50 p-2 text-amber-600 ring-1 ring-amber-200/70 sm:p-2.5">
            <AlertTriangle className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
        </div>

        <div className="nx-card flex items-center justify-between p-3 sm:p-4">
          <div>
            <p className="text-[11px] font-medium text-slate-500 sm:text-xs">Expired</p>
            <p className="mt-0.5 text-lg font-bold text-rose-600 sm:mt-1 sm:text-2xl">{stats.expired}</p>
          </div>
          <div className="rounded-xl bg-rose-50 p-2 text-rose-600 ring-1 ring-rose-200/70 sm:p-2.5">
            <BellRing className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
        </div>

        <div className="nx-card flex items-center justify-between p-3 sm:p-4">
          <div>
            <p className="text-[11px] font-medium text-slate-500 sm:text-xs">Live Websites</p>
            <p className="mt-0.5 text-lg font-bold text-emerald-700 sm:mt-1 sm:text-2xl">{stats.liveCount}</p>
          </div>
          <div className="rounded-xl bg-emerald-50 p-2 text-emerald-600 ring-1 ring-emerald-200/70 sm:p-2.5">
            <CheckCircle2 className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="nx-card flex flex-col justify-between gap-3 p-4 md:flex-row md:items-center">
        <div className="no-scrollbar flex flex-nowrap gap-2 overflow-x-auto pb-1 md:pb-0">
          {[
            { id: 'all', label: 'All Records' },
            { id: 'expiring', label: 'Expiring / Expired' },
            { id: 'expired', label: 'Expired Only' },
            { id: 'live', label: 'Live URLs' },
            { id: 'billing_pending', label: 'Payment Pending' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setQuickFilter(tab.id as any)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                quickFilter === tab.id
                  ? 'bg-gradient-to-r from-[#2563EB] to-[#4F46E5] text-white shadow-soft'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search owner, city, business, domain..."
            className="nx-input !pl-9"
          />
        </div>
      </div>

      {/* Records List */}
      {loading ? (
        <SkeletonRows rows={5} />
      ) : filteredProjects.length === 0 ? (
        <EmptyState
          title="No project records found"
          description="Add a full project record to store owner details, business, city, pricing, developer info, GitHub/live URLs, and domain/hosting expiry alerts."
        />
      ) : (
        <div className="space-y-4">
          {filteredProjects.map((p) => {
            const thumb = p.images?.[0] || p.publicConfig?.thumbnail || '';
            const liveUrl = p.hosting?.productionUrl || p.publicConfig?.liveUrl || '';
            const githubUrl = p.repositoryUrl || p.publicConfig?.publicGithubUrl || '';
            const domStatus = getExpiryBadge(p.hosting?.domainExpiryDate, 'Domain');
            const hostStatus = getExpiryBadge(p.hosting?.hostingExpiryDate, 'Hosting');

            return (
              <article key={p._id} className="nx-card overflow-hidden transition hover:shadow-card">
                <div className="grid lg:grid-cols-12">
                  {/* Project Banner Image */}
                  <div className="max-h-36 overflow-hidden border-b border-slate-200/80 bg-slate-50 sm:max-h-none sm:aspect-video lg:col-span-3 lg:aspect-auto lg:border-b-0 lg:border-r">
                    {thumb ? (
                      <img
                        src={resolveAssetUrl(thumb)}
                        alt={p.name}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-24 flex-col items-center justify-center bg-gradient-to-br from-blue-50 via-violet-50 to-slate-50 p-3 text-center sm:h-full sm:min-h-[160px] sm:p-4">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-blue-600 sm:text-[11px]">
                          {p.category}
                        </span>
                        <span className="mt-0.5 font-display text-xs font-bold text-slate-800 sm:mt-1 sm:text-sm">{p.name}</span>
                      </div>
                    )}
                  </div>

                  {/* Full Dossier Grid */}
                  <div className="space-y-3 p-3.5 sm:space-y-4 sm:p-5 lg:col-span-9">
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-slate-500">{p.projectId}</span>
                          <Badge variant={getCategoryVariant(p.category)}>{p.category}</Badge>
                          <Badge variant={getStatusVariant(p.status)}>{p.status}</Badge>
                          {p.billingStatus && (
                            <Badge variant={p.billingStatus === 'Fully Paid' ? 'green' : 'amber'}>
                              {p.billingStatus}
                            </Badge>
                          )}
                        </div>
                        <h2 className="mt-1.5 font-display text-lg font-bold text-slate-900">{p.name}</h2>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => copySummary(p)}
                          className="nx-btn-secondary !px-3 !py-1.5 text-xs"
                          title="Copy summary"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          className="nx-btn-primary !px-3.5 !py-1.5 text-xs"
                        >
                          <Edit className="h-3.5 w-3.5" /> Edit Record
                        </button>
                        <Link
                          to={`${basePrefix}/projects/${p._id}`}
                          className="nx-btn-secondary !px-3.5 !py-1.5 text-xs"
                        >
                          Workspace
                        </Link>
                      </div>
                    </div>

                    <div className="grid gap-4 text-xs sm:grid-cols-2 xl:grid-cols-4">
                      {/* Owner & Business Details */}
                      <div className="space-y-1.5 rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                        <div className="font-bold uppercase tracking-wider text-slate-500">
                          Owner & Business
                        </div>
                        <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                          <UserCheck className="h-3.5 w-3.5 text-blue-600" />
                          <span>{p.clientName || '—'}</span>
                        </div>
                        {p.ownerBusiness && (
                          <div className="flex items-center gap-1.5 text-slate-700">
                            <Building2 className="h-3.5 w-3.5 text-violet-600" />
                            <span>{p.ownerBusiness}</span>
                          </div>
                        )}
                        {p.ownerCity && (
                          <div className="flex items-center gap-1.5 text-slate-700">
                            <MapPin className="h-3.5 w-3.5 text-rose-500" />
                            <span>{p.ownerCity}</span>
                          </div>
                        )}
                        {(p.ownerPhone || p.clientContact) && (
                          <a
                            href={`tel:${p.ownerPhone || p.clientContact}`}
                            className="flex items-center gap-1.5 font-medium text-emerald-700 hover:underline"
                          >
                            <Phone className="h-3.5 w-3.5" />
                            <span>{p.ownerPhone || p.clientContact}</span>
                          </a>
                        )}
                        {p.ownerEmail && (
                          <a
                            href={`mailto:${p.ownerEmail}`}
                            className="flex items-center gap-1.5 truncate font-medium text-blue-700 hover:underline"
                          >
                            <Mail className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">{p.ownerEmail}</span>
                          </a>
                        )}
                      </div>

                      {/* Domain & Hosting + Expiries */}
                      <div className="space-y-2 rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                        <div className="font-bold uppercase tracking-wider text-slate-500">
                          Domain & Hosting
                        </div>
                        <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                          <Globe className="h-3.5 w-3.5 text-blue-600" />
                          <span className="truncate">{p.hosting?.domainName || 'No domain set'}</span>
                        </div>
                        {(p.hosting?.provider || p.hosting?.domainRegistrar) && (
                          <div className="flex items-center gap-1.5 text-slate-600">
                            <Server className="h-3.5 w-3.5 text-indigo-600" />
                            <span className="truncate">
                              {[p.hosting?.domainRegistrar, p.hosting?.provider].filter(Boolean).join(' · ')}
                            </span>
                          </div>
                        )}
                        <div className="flex flex-col gap-1 pt-0.5">
                          <Badge variant={domStatus.variant}>{domStatus.text}</Badge>
                          <Badge variant={hostStatus.variant}>{hostStatus.text}</Badge>
                        </div>
                      </div>

                      {/* Links & Completion */}
                      <div className="space-y-2 rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                        <div className="font-bold uppercase tracking-wider text-slate-500">
                          Links & Completion
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-700">
                          <Calendar className="h-3.5 w-3.5 text-amber-600" />
                          <span>
                            Completed:{' '}
                            <strong>
                              {p.actualCompletionDate
                                ? new Date(p.actualCompletionDate).toLocaleDateString()
                                : 'In Progress'}
                            </strong>
                          </span>
                        </div>
                        {liveUrl ? (
                          <a
                            href={liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-1.5 truncate font-semibold text-blue-600 hover:underline"
                          >
                            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">{liveUrl}</span>
                          </a>
                        ) : (
                          <div className="text-slate-400">No live URL set</div>
                        )}
                        {githubUrl ? (
                          <a
                            href={githubUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-1.5 truncate font-semibold text-slate-800 hover:text-violet-700 hover:underline"
                          >
                            <Github className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">{githubUrl}</span>
                          </a>
                        ) : (
                          <div className="text-slate-400">No GitHub link set</div>
                        )}
                      </div>

                      {/* Price Charged & Developer Details */}
                      <div className="space-y-2 rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                        <div className="font-bold uppercase tracking-wider text-slate-500">
                          Pricing & Developers
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-900">
                          <IndianRupee className="h-3.5 w-3.5 text-emerald-600" />
                          <span>
                            Price Charged: <strong>{p.budget || 'Not specified'}</strong>
                          </span>
                        </div>
                        {p.amountPaid && (
                          <div className="text-slate-600">
                            Paid: <strong className="text-emerald-700">{p.amountPaid}</strong>
                          </div>
                        )}
                        <div className="flex items-start gap-1.5 text-slate-700">
                          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-600" />
                          <div>
                            <div className="font-semibold text-slate-900">
                              {p.leader?.name ? `Lead: ${p.leader.name}` : 'Lead: Unassigned'}
                            </div>
                            <div className="line-clamp-2 text-slate-600">
                              {p.developerDetails || 'Add developer details in Edit Record'}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Full Project Dossier Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Project Record: ${editing.name}` : 'Add Full Project Record'}
        subtitle="All owner, business, billing, developer, GitHub/live links, domain/hosting expiry dates, and banner images save directly to MongoDB."
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-5">
          {/* 1. Project & Image */}
          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              1. Project Overview & Banner Image
            </h3>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium">Project Name *</label>
                <input
                  required
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. BuildPlace E-Commerce Platform"
                  className="nx-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Date of Completion</label>
                <input
                  type="date"
                  value={form.actualCompletionDate}
                  onChange={(e) => setForm({ ...form, actualCompletionDate: e.target.value })}
                  className="nx-input"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value as ProjectCategory })}
                  className="nx-input"
                >
                  <option value="Websites">Websites</option>
                  <option value="Applications">Applications</option>
                  <option value="E-Commerce">E-Commerce</option>
                  <option value="UI/UX">UI/UX</option>
                  <option value="Software">Software</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as ProjectStatus })}
                  className="nx-input"
                >
                  <option value="Planning">Planning</option>
                  <option value="Not Started">Not Started</option>
                  <option value="In Progress">In Progress</option>
                  <option value="On Hold">On Hold</option>
                  <option value="Testing">Testing</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Tech Stack</label>
                <input
                  type="text"
                  value={form.technologies}
                  onChange={(e) => setForm({ ...form, technologies: e.target.value })}
                  placeholder="React, Node.js, MongoDB"
                  className="nx-input"
                />
              </div>
            </div>

            <ImageUploadField
              label="Image of Project (Stored in MongoDB)"
              value={form.imageUrl}
              onChange={(url) => setForm({ ...form, imageUrl: url })}
            />
          </div>

          {/* 2. Owner & Business Information */}
          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              2. Owner & Business Profile
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium">Owner Name *</label>
                <input
                  required
                  type="text"
                  value={form.clientName}
                  onChange={(e) => setForm({ ...form, clientName: e.target.value })}
                  placeholder="e.g. Rajesh Sharma"
                  className="nx-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Business / Industry of Owner</label>
                <input
                  type="text"
                  value={form.ownerBusiness}
                  onChange={(e) => setForm({ ...form, ownerBusiness: e.target.value })}
                  placeholder="e.g. Hardware & Construction Supply"
                  className="nx-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Contact Number of Owner</label>
                <input
                  type="text"
                  value={form.ownerPhone}
                  onChange={(e) => setForm({ ...form, ownerPhone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="nx-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Email of Owner</label>
                <input
                  type="email"
                  value={form.ownerEmail}
                  onChange={(e) => setForm({ ...form, ownerEmail: e.target.value })}
                  placeholder="owner@business.com"
                  className="nx-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">City of Owner</label>
                <input
                  type="text"
                  value={form.ownerCity}
                  onChange={(e) => setForm({ ...form, ownerCity: e.target.value })}
                  placeholder="e.g. Udaipur, Rajasthan"
                  className="nx-input"
                />
              </div>
            </div>
          </div>

          {/* 3. Links, Billing & Developer Details */}
          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              3. GitHub, Live Links, Pricing & Developer Details
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium">Live Link (Production URL)</label>
                <input
                  type="url"
                  value={form.productionUrl}
                  onChange={(e) => setForm({ ...form, productionUrl: e.target.value })}
                  placeholder="https://clientdomain.com"
                  className="nx-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">GitHub Link</label>
                <input
                  type="url"
                  value={form.repositoryUrl}
                  onChange={(e) => setForm({ ...form, repositoryUrl: e.target.value })}
                  placeholder="https://github.com/org/repo"
                  className="nx-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Price Charged</label>
                <input
                  type="text"
                  value={form.budget}
                  onChange={(e) => setForm({ ...form, budget: e.target.value })}
                  placeholder="e.g. ₹45,000 or $1,500"
                  className="nx-input"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-xs font-medium">Billing Status</label>
                  <select
                    value={form.billingStatus}
                    onChange={(e) => setForm({ ...form, billingStatus: e.target.value as any })}
                    className="nx-input"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Advance Paid">Advance Paid</option>
                    <option value="Partially Paid">Partially Paid</option>
                    <option value="Fully Paid">Fully Paid</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Amount Paid</label>
                  <input
                    type="text"
                    value={form.amountPaid}
                    onChange={(e) => setForm({ ...form, amountPaid: e.target.value })}
                    placeholder="₹45,000"
                    className="nx-input"
                  />
                </div>
              </div>
            </div>

            {mode === 'admin' && (
              <div>
                <label className="mb-1 block text-xs font-medium">Assigned Team Leader</label>
                <select
                  value={form.leader}
                  onChange={(e) => setForm({ ...form, leader: e.target.value })}
                  className="nx-input"
                >
                  <option value="">Unassigned</option>
                  {leaders.map((l) => (
                    <option key={l._id} value={l._id}>
                      {l.name} ({l.specialization || l.email})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-medium">Developer Details</label>
              <textarea
                rows={2}
                value={form.developerDetails}
                onChange={(e) => setForm({ ...form, developerDetails: e.target.value })}
                placeholder="Names, roles, contact or engineering notes (e.g. Full-stack: Priya, UI: Karan)..."
                className="nx-input"
              />
            </div>
          </div>

          {/* 4. Domain, Hosting & Expiry Alert Dates */}
          <div className="space-y-3 rounded-xl border border-amber-200/80 bg-amber-50/40 p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-900">
              4. Domain, Hosting & Automatic Expiry Notifications
            </h3>
            <p className="text-[11px] text-amber-800">
              Automatic alerts notify Admin & assigned Team Leader when Domain or Hosting expires or reaches ≤ 30 days / ≤ 7 days.
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium">Domain Name</label>
                <input
                  type="text"
                  value={form.domainName}
                  onChange={(e) => setForm({ ...form, domainName: e.target.value })}
                  placeholder="clientdomain.com"
                  className="nx-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Domain Registrar</label>
                <input
                  type="text"
                  value={form.domainRegistrar}
                  onChange={(e) => setForm({ ...form, domainRegistrar: e.target.value })}
                  placeholder="GoDaddy / Namecheap / Cloudflare"
                  className="nx-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Domain Expiry Date</label>
                <input
                  type="date"
                  value={form.domainExpiryDate}
                  onChange={(e) => setForm({ ...form, domainExpiryDate: e.target.value })}
                  className="nx-input"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium">Hosting Provider</label>
                <input
                  type="text"
                  value={form.provider}
                  onChange={(e) => setForm({ ...form, provider: e.target.value })}
                  placeholder="Hostinger / Render / AWS / Vercel"
                  className="nx-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">SSL Status</label>
                <select
                  value={form.sslStatus}
                  onChange={(e) => setForm({ ...form, sslStatus: e.target.value as any })}
                  className="nx-input"
                >
                  <option value="Active">Active</option>
                  <option value="Expiring Soon">Expiring Soon</option>
                  <option value="Expired">Expired</option>
                  <option value="Not Configured">Not Configured</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Hosting Expiry Date</label>
                <input
                  type="date"
                  value={form.hostingExpiryDate}
                  onChange={(e) => setForm({ ...form, hostingExpiryDate: e.target.value })}
                  className="nx-input"
                />
              </div>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={form.autoRenew}
                onChange={(e) => setForm({ ...form, autoRenew: e.target.checked })}
              />
              Auto-Renewal Enabled on Domain / Hosting
            </label>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">Project Description / Scope Summary</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Summary of features delivered..."
              className="nx-input"
            />
          </div>

          <div className="flex justify-end gap-2.5 border-t pt-4">
            <button type="button" onClick={() => setModalOpen(false)} className="nx-btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="nx-btn-primary">
              {saving ? 'Saving to Database...' : editing ? 'Save Project Record' : 'Create Project Record'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

