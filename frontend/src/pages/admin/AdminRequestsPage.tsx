import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, FolderPlus, RotateCcw } from 'lucide-react';
import { api, getApiErrorMessage } from '../../services/api';
import { ContactInquiry, Project } from '../../types';
import { Badge, getStatusVariant } from '../../components/common/Badge';
import { EmptyState } from '../../components/common/EmptyState';
import { SkeletonRows } from '../../components/common/Skeleton';
import { useToast } from '../../context/ToastContext';

export const AdminRequestsPage: React.FC = () => {
  const { showToast } = useToast();
  const [completionProjects, setCompletionProjects] = useState<Project[]>([]);
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [projRes, inqRes] = await Promise.all([
        api.get('/projects?limit=100'),
        api.get('/admin/inquiries'),
      ]);
      const allProjects: Project[] = projRes.data.data.projects || [];
      setCompletionProjects(
        allProjects.filter((p) => p.completionRequested && p.status !== 'Completed')
      );
      const allInquiries: ContactInquiry[] = inqRes.data.data.inquiries || [];
      setInquiries(allInquiries.filter((i) => i.status === 'New' || i.status === 'In Review'));
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to load project requests.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const approveCompletion = async (project: Project) => {
    try {
      await api.patch(`/projects/${project._id}`, {
        status: 'Completed',
        progress: 100,
        completionRequested: false,
        actualCompletionDate: new Date().toISOString(),
      });
      showToast(`${project.name} marked Completed.`, 'success');
      load();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to approve completion.'), 'error');
    }
  };

  const returnToProgress = async (project: Project) => {
    try {
      await api.patch(`/projects/${project._id}`, {
        status: 'In Progress',
        completionRequested: false,
      });
      showToast(`${project.name} returned to In Progress.`, 'info');
      load();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to update project.'), 'error');
    }
  };

  const convertInquiryToProject = async (inq: ContactInquiry) => {
    try {
      const clientRes = await api.post('/admin/clients', {
        name: inq.name,
        company: inq.company || '',
        email: inq.email,
        phone: inq.phone || '',
        status: 'Active',
        notes: `Created from inquiry: ${inq.message}`,
      });
      const clientId = clientRes.data.data.client._id;
      await api.post('/projects', {
        name: `${inq.company || inq.name} — ${inq.serviceInterestedIn}`,
        client: clientId,
        clientName: inq.company || inq.name,
        clientContact: inq.email,
        description: inq.message,
        category: inq.serviceInterestedIn.includes('E-Commerce')
          ? 'E-Commerce'
          : inq.serviceInterestedIn.includes('UI/UX')
            ? 'UI/UX'
            : inq.serviceInterestedIn.includes('Software')
              ? 'Software'
              : inq.serviceInterestedIn.includes('App')
                ? 'Applications'
                : 'Websites',
        status: 'Planning',
        priority: 'Medium',
      });
      await api.patch(`/admin/inquiries/${inq._id}`, { status: 'Converted' });
      showToast('Converted inquiry into Client & Project!', 'success');
      load();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Conversion failed.'), 'error');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-brand-text">Project Requests & Completion Reviews</h1>
        <p className="text-sm text-brand-muted">
          Approve Team Leader completion submissions and convert incoming project inquiries into active projects.
        </p>
      </div>

      {loading ? (
        <SkeletonRows rows={4} />
      ) : (
        <>
          <section className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-brand-muted">
              Leader Completion Reviews ({completionProjects.length})
            </h2>
            {completionProjects.length === 0 ? (
              <EmptyState
                title="No pending completion reviews"
                description="When a Team Leader submits an assigned project for completion review, it will appear here."
              />
            ) : (
              <div className="nx-card divide-y">
                {completionProjects.map((p) => (
                  <div key={p._id} className="flex flex-wrap items-center justify-between gap-4 p-5">
                    <div>
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/admin/projects/${p._id}`}
                          className="font-semibold text-brand-text hover:text-[#2563EB]"
                        >
                          {p.name}
                        </Link>
                        <Badge variant={getStatusVariant(p.status)}>{p.status}</Badge>
                      </div>
                      <p className="mt-1 text-xs text-brand-muted">
                        {p.projectId} · Leader: {p.leader?.name || 'Unassigned'} · Progress: {p.progress}%
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => returnToProgress(p)}
                        className="nx-btn-secondary !py-1.5 text-xs"
                      >
                        <RotateCcw className="h-3.5 w-3.5" /> Return to In Progress
                      </button>
                      <button
                        type="button"
                        onClick={() => approveCompletion(p)}
                        className="nx-btn-primary !py-1.5 text-xs"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Approve Completion
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-brand-muted">
              New Client Project Requests ({inquiries.length})
            </h2>
            {inquiries.length === 0 ? (
              <EmptyState
                title="No pending client project requests"
                description="All new project inquiries have been reviewed or converted."
              />
            ) : (
              <div className="nx-card divide-y">
                {inquiries.map((inq) => (
                  <div key={inq._id} className="flex flex-wrap items-center justify-between gap-4 p-5">
                    <div className="max-w-2xl">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-brand-text">
                          {inq.name} {inq.company ? `(${inq.company})` : ''}
                        </span>
                        <Badge variant={getStatusVariant(inq.status)}>{inq.status}</Badge>
                      </div>
                      <p className="mt-1 text-xs text-brand-muted">
                        {inq.serviceInterestedIn} · {inq.email}
                        {inq.budgetRange ? ` · ${inq.budgetRange}` : ''}
                      </p>
                      <p className="mt-2 text-xs text-brand-text line-clamp-2">{inq.message}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => convertInquiryToProject(inq)}
                      className="nx-btn-primary !py-1.5 text-xs shrink-0"
                    >
                      <FolderPlus className="h-3.5 w-3.5" /> Convert to Project
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
};
