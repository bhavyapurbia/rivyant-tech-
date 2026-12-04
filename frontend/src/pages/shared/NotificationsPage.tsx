import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Check, CheckCheck } from 'lucide-react';
import { api, getApiErrorMessage } from '../../services/api';
import { NotificationItem } from '../../types';
import { EmptyState } from '../../components/common/EmptyState';
import { SkeletonRows } from '../../components/common/Skeleton';
import { useToast } from '../../context/ToastContext';

export const NotificationsPage: React.FC = () => {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.data.notifications || []);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to load notifications.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const markRead = async (n: NotificationItem) => {
    try {
      if (!n.isRead) {
        await api.patch(`/notifications/${n._id}/read`);
      }
      if (n.link) {
        navigate(n.link);
      } else {
        load();
      }
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to mark notification read.'), 'error');
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      showToast('All notifications marked as read.', 'success');
      load();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to mark all read.'), 'error');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-brand-text">Notifications</h1>
          <p className="text-sm text-brand-muted">
            Stay updated on project assignments, leader approvals, client inquiries, and task activity.
          </p>
        </div>
        <button type="button" onClick={markAllRead} className="nx-btn-secondary text-xs">
          <CheckCheck className="h-4 w-4" /> Mark All Read
        </button>
      </div>

      {loading ? (
        <SkeletonRows rows={5} />
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-6 w-6" />}
          title="No notifications"
          description="You are all caught up!"
        />
      ) : (
        <div className="nx-card divide-y">
          {notifications.map((n) => (
            <div
              key={n._id}
              onClick={() => markRead(n)}
              className={`flex cursor-pointer items-start justify-between gap-4 p-4 transition hover:bg-brand-secondary/50 ${
                !n.isRead ? 'bg-blue-50/50 dark:bg-blue-950/20' : ''
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  {!n.isRead && <span className="h-2 w-2 rounded-full bg-[#2563EB]" />}
                  <h3 className="text-sm font-semibold text-brand-text">{n.title}</h3>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-brand-muted">{n.message}</p>
                <span className="mt-1.5 block text-[11px] text-brand-muted">
                  {new Date(n.createdAt).toLocaleString()}
                </span>
              </div>
              {!n.isRead && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    api.patch(`/notifications/${n._id}/read`).then(load);
                  }}
                  title="Mark as read"
                  className="rounded-lg border p-1.5 text-brand-muted hover:text-brand-text"
                >
                  <Check className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
