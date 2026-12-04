import { Types } from 'mongoose';
import { IProject, Project } from '../models/Project';
import { User } from '../models/User';
import { createNotification, notifyAllAdmins } from './notificationService';
import { sendEmailNotification } from '../utils/email';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export const getExpiryThreshold = (expiryDate?: Date | string | null): {
  threshold: 0 | 7 | 30 | null;
  daysLeft: number | null;
} => {
  if (!expiryDate) return { threshold: null, daysLeft: null };
  const target = new Date(expiryDate);
  if (Number.isNaN(target.getTime())) return { threshold: null, daysLeft: null };

  const daysLeft = Math.ceil((target.getTime() - Date.now()) / MS_PER_DAY);
  if (daysLeft <= 0) return { threshold: 0, daysLeft };
  if (daysLeft <= 7) return { threshold: 7, daysLeft };
  if (daysLeft <= 30) return { threshold: 30, daysLeft };
  return { threshold: null, daysLeft };
};

const formatExpiryAlertCopy = (
  kind: 'Domain' | 'Hosting',
  project: IProject,
  threshold: 0 | 7 | 30,
  daysLeft: number,
  expiryDate: Date
) => {
  const domainText = project.hosting?.domainName ? ` (${project.hosting.domainName})` : '';
  const providerText =
    kind === 'Hosting' && project.hosting?.provider ? ` on ${project.hosting.provider}` : '';
  const formattedDate = expiryDate.toISOString().slice(0, 10);

  if (threshold === 0) {
    const overdueDays = Math.abs(daysLeft);
    return {
      title: `${kind} Expired: ${project.name}`,
      message: `${kind}${domainText}${providerText} for ${project.name} (${project.projectId}) expired on ${formattedDate}${overdueDays > 0 ? ` (${overdueDays}d ago)` : ''}. Renew immediately to avoid downtime.`,
    };
  }

  return {
    title: `${kind} Expiring in ${daysLeft} Day${daysLeft === 1 ? '' : 's'}: ${project.name}`,
    message: `${kind}${domainText}${providerText} for ${project.name} (${project.projectId}) expires on ${formattedDate} (${daysLeft} day${daysLeft === 1 ? '' : 's'} remaining).`,
  };
};

export const evaluateAndNotifyProjectExpiry = async (project: IProject): Promise<number> => {
  if (project.isArchived) return 0;

  let alertsSent = 0;
  let dirty = false;

  const checks: Array<{
    kind: 'Domain' | 'Hosting';
    type: 'domain_expiry' | 'hosting_expiry';
    dateVal?: Date | null;
    lastField: 'lastDomainAlertThreshold' | 'lastHostingAlertThreshold';
  }> = [
    {
      kind: 'Domain',
      type: 'domain_expiry',
      dateVal: project.hosting?.domainExpiryDate,
      lastField: 'lastDomainAlertThreshold',
    },
    {
      kind: 'Hosting',
      type: 'hosting_expiry',
      dateVal: project.hosting?.hostingExpiryDate,
      lastField: 'lastHostingAlertThreshold',
    },
  ];

  for (const item of checks) {
    if (!item.dateVal) continue;
    const { threshold, daysLeft } = getExpiryThreshold(item.dateVal);
    if (threshold === null || daysLeft === null) continue;

    const prev = project.hosting?.[item.lastField];
    const shouldNotify = prev === null || prev === undefined || threshold < prev;
    if (!shouldNotify) continue;

    const copy = formatExpiryAlertCopy(item.kind, project, threshold, daysLeft, new Date(item.dateVal));

    await notifyAllAdmins(
      item.type,
      copy.title,
      copy.message,
      '/admin/project-records',
      copy.title,
      `<p>${copy.message}</p>`
    );

    if (project.leader) {
      const leaderUser = await User.findById(project.leader).select('name email accountStatus');
      if (leaderUser && leaderUser.accountStatus === 'approved') {
        await createNotification({
          recipientId: leaderUser._id,
          type: item.type,
          title: copy.title,
          message: copy.message,
          link: '/leader/project-records',
        });
        await sendEmailNotification({
          to: leaderUser.email,
          subject: copy.title,
          html: `<p>Hello ${leaderUser.name},</p><p>${copy.message}</p>`,
        });
      }
    }

    if (!project.hosting) {
      project.hosting = {};
    }
    project.hosting[item.lastField] = threshold;
    dirty = true;
    alertsSent += 1;
  }

  if (dirty) {
    await project.save();
  }

  return alertsSent;
};

export const scanExpiryAlerts = async (opts?: {
  leaderId?: Types.ObjectId | string;
  projectId?: Types.ObjectId | string;
}): Promise<{ scanned: number; alertsTriggered: number }> => {
  const cutoff = new Date(Date.now() + 31 * MS_PER_DAY);
  const query: Record<string, any> = {
    isArchived: false,
    $or: [
      { 'hosting.domainExpiryDate': { $ne: null, $lte: cutoff } },
      { 'hosting.hostingExpiryDate': { $ne: null, $lte: cutoff } },
    ],
  };

  if (opts?.leaderId) query.leader = opts.leaderId;
  if (opts?.projectId) query._id = opts.projectId;

  const projects = await Project.find(query);
  let alertsTriggered = 0;

  for (const proj of projects) {
    alertsTriggered += await evaluateAndNotifyProjectExpiry(proj);
  }

  return { scanned: projects.length, alertsTriggered };
};
