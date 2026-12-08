import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Briefcase,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Database,
  FileText,
  Flag,
  FolderKanban,
  Globe,
  Inbox,
  LayoutDashboard,
  ListTodo,
  LogOut,
  Menu,
  MessageSquareQuote,
  Search,
  Settings,
  ShieldCheck,
  UserCheck,
  UserCircle,
  Users,
  Wrench,
  X,
  Activity,
} from 'lucide-react';
import { Logo } from '../components/common/Logo';
import { MobileBottomNav, MobileNavTab } from '../components/common/MobileBottomNav';
import { ThemeToggle } from '../components/common/ThemeToggle';
import { useAuth } from '../context/AuthContext';
import { api, resolveAssetUrl } from '../services/api';
import { NotificationItem } from '../types';

interface NavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  end?: boolean;
}

const ADMIN_NAV: NavItem[] = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Projects', to: '/admin/projects', icon: FolderKanban },
  { label: 'Project Records', to: '/admin/project-records', icon: Database },
  { label: 'Team Leaders', to: '/admin/leaders', icon: ShieldCheck },
  { label: 'Our Team Page', to: '/admin/our-team', icon: UserCheck },
  { label: 'Team Members', to: '/admin/members', icon: Users },
  { label: 'Clients', to: '/admin/clients', icon: Briefcase },
  { label: 'Services', to: '/admin/services', icon: Wrench },
  { label: 'Plans', to: '/admin/plans', icon: CreditCard },
  { label: 'Project Requests', to: '/admin/requests', icon: Flag },
  { label: 'Contact Inquiries', to: '/admin/inquiries', icon: Inbox },
  { label: 'Testimonials', to: '/admin/testimonials', icon: MessageSquareQuote },
  { label: 'Public Portfolio', to: '/admin/portfolio', icon: Globe },
  { label: 'Notifications', to: '/admin/notifications', icon: Bell },
  { label: 'Settings', to: '/admin/settings', icon: Settings },
  { label: 'Profile', to: '/admin/profile', icon: UserCircle },
];

const LEADER_NAV: NavItem[] = [
  { label: 'Overview', to: '/leader', icon: LayoutDashboard, end: true },
  { label: 'My Projects', to: '/leader/projects', icon: FolderKanban },
  { label: 'Project Records', to: '/leader/project-records', icon: Database },
  { label: 'Team Members', to: '/leader/team', icon: Users },
  { label: 'Tasks', to: '/leader/tasks', icon: ListTodo },
  { label: 'Milestones', to: '/leader/milestones', icon: Flag },
  { label: 'Project Updates', to: '/leader/updates', icon: Activity },
  { label: 'Files', to: '/leader/files', icon: FileText },
  { label: 'Notifications', to: '/leader/notifications', icon: Bell },
  { label: 'My Profile', to: '/leader/profile', icon: UserCircle },
];

export const DashboardLayout: React.FC<{ role: 'admin' | 'leader' }> = ({ role }) => {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<{
    projects: any[];
    users: any[];
    clients: any[];
    tasks: any[];
  } | null>(null);

  const navItems = role === 'admin' ? ADMIN_NAV : LEADER_NAV;
  const basePrefix = role === 'admin' ? '/admin' : '/leader';

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.data.notifications || []);
      setUnreadCount(res.data.data.unreadCount || 0);
    } catch {
      // ignore transient error
    }
  };

  useEffect(() => {
    fetchNotifications();
    const timer = setInterval(fetchNotifications, 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const trimmed = searchTerm.trim();
    if (!trimmed) {
      setSearchResults(null);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const endpoint = role === 'admin' ? '/admin/search' : '/leader/search';
        const res = await api.get(`${endpoint}?q=${encodeURIComponent(trimmed)}`);
        setSearchResults(res.data.data);
      } catch {
        setSearchResults(null);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [searchTerm, role]);

  const handleMarkRead = async (id: string, link?: string) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      fetchNotifications();
      setNotifOpen(false);
      if (link) navigate(link);
    } catch {
      // ignore
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      fetchNotifications();
    } catch {
      // ignore
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const SidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-[72px] items-center justify-between border-b px-4">
        <Link to="/" onClick={() => setMobileOpen(false)} className="truncate">
          {collapsed ? <Logo size="sm" iconOnly /> : <Logo size="sm" />}
        </Link>
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          aria-label="Toggle sidebar"
          className="hidden rounded-lg p-1.5 text-brand-muted hover:bg-brand-secondary lg:inline-flex"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Dashboard navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-gradient-to-r from-[#2563EB] to-[#4F46E5] text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`
              }
              title={collapsed ? item.label : undefined}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
              {!collapsed && item.label === 'Notifications' && unreadCount > 0 && (
                <span className="ml-auto rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                  {unreadCount}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t p-3">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-brand-secondary/50 text-brand-text">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden shrink-0 border-r bg-brand-card transition-all duration-200 lg:block ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-950/60" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 flex h-full w-64 flex-col border-r bg-brand-card">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close sidebar"
              className="absolute right-3 top-4 rounded-lg p-1 text-brand-muted"
            >
              <X className="h-5 w-5" />
            </button>
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b bg-brand-card/95 px-3 backdrop-blur-md sm:h-16 sm:gap-4 sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="shrink-0 rounded-lg border p-2 text-brand-text lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Global Search */}
            <div className="relative min-w-0 flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search projects, tasks, people..."
                className="nx-input !pl-9 !py-1.5"
              />
              {searchResults && searchTerm.trim() && (
                <div className="absolute left-0 right-0 top-11 z-50 max-h-80 overflow-y-auto rounded-xl border bg-brand-card p-3 shadow-xl">
                  <div className="mb-2 flex items-center justify-between text-xs text-brand-muted">
                    <span>Search Results</span>
                    <button type="button" onClick={() => setSearchTerm('')} className="hover:text-brand-text">
                      Clear
                    </button>
                  </div>
                  {searchResults.projects.length === 0 &&
                  searchResults.users.length === 0 &&
                  searchResults.clients.length === 0 &&
                  searchResults.tasks.length === 0 ? (
                    <p className="py-3 text-center text-xs text-brand-muted">No matching records found.</p>
                  ) : (
                    <div className="space-y-2 text-xs">
                      {searchResults.projects.map((p) => (
                        <button
                          key={p._id}
                          type="button"
                          onClick={() => {
                            setSearchTerm('');
                            navigate(`${basePrefix}/projects/${p._id}`);
                          }}
                          className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left hover:bg-brand-secondary"
                        >
                          <span className="font-medium text-brand-text">{p.name}</span>
                          <span className="text-brand-muted">{p.projectId}</span>
                        </button>
                      ))}
                      {searchResults.tasks.map((t) => (
                        <button
                          key={t._id}
                          type="button"
                          onClick={() => {
                            setSearchTerm('');
                            const projId = typeof t.project === 'object' ? t.project._id : t.project;
                            navigate(`${basePrefix}/projects/${projId}`);
                          }}
                          className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left hover:bg-brand-secondary"
                        >
                          <span className="font-medium text-brand-text">Task: {t.title}</span>
                          <span className="text-brand-muted">{t.status}</span>
                        </button>
                      ))}
                      {searchResults.users.map((u) => (
                        <button
                          key={u._id}
                          type="button"
                          onClick={() => {
                            setSearchTerm('');
                            if (role === 'leader') {
                              navigate('/leader/team');
                            } else {
                              navigate(u.role === 'leader' ? '/admin/leaders' : '/admin/members');
                            }
                          }}
                          className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left hover:bg-brand-secondary"
                        >
                          <span className="font-medium text-brand-text">{u.name}</span>
                          <span className="capitalize text-brand-muted">{u.role}</span>
                        </button>
                      ))}
                      {searchResults.clients.map((c) => (
                        <button
                          key={c._id}
                          type="button"
                          onClick={() => {
                            setSearchTerm('');
                            navigate('/admin/clients');
                          }}
                          className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left hover:bg-brand-secondary"
                        >
                          <span className="font-medium text-brand-text">{c.name}</span>
                          <span className="text-brand-muted">{c.company || 'Client'}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link to="/" className="hidden text-xs font-medium text-brand-muted hover:text-brand-text sm:inline-block">
              Public Site
            </Link>
            <ThemeToggle />

            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Notifications"
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border bg-brand-secondary text-brand-text hover:border-brand-accent"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 top-11 z-50 w-80 rounded-xl border bg-brand-card p-3 shadow-2xl">
                  <div className="mb-2 flex items-center justify-between border-b pb-2">
                    <span className="text-sm font-semibold">Notifications</span>
                    <button
                      type="button"
                      onClick={handleMarkAllRead}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] dark:text-[#60A5FA]"
                    >
                      <CheckCheck className="h-3.5 w-3.5" /> Mark all read
                    </button>
                  </div>
                  <div className="max-h-72 space-y-1.5 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="py-6 text-center text-xs text-brand-muted">No notifications yet.</p>
                    ) : (
                      notifications.slice(0, 8).map((n) => (
                        <button
                          key={n._id}
                          type="button"
                          onClick={() => handleMarkRead(n._id, n.link)}
                          className={`w-full rounded-lg p-2.5 text-left text-xs transition hover:bg-brand-secondary ${
                            n.isRead ? 'opacity-70' : 'bg-blue-50/60 dark:bg-blue-950/30'
                          }`}
                        >
                          <div className="font-semibold text-brand-text">{n.title}</div>
                          <p className="mt-0.5 text-brand-muted line-clamp-2">{n.message}</p>
                        </button>
                      ))
                    )}
                  </div>
                  <div className="mt-2 border-t pt-2 text-center">
                    <Link
                      to={`${basePrefix}/notifications`}
                      onClick={() => setNotifOpen(false)}
                      className="text-xs font-medium text-[#2563EB] dark:text-[#60A5FA]"
                    >
                      View all notifications
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link
              to={`${basePrefix}/profile`}
              className="flex items-center gap-2 rounded-lg border bg-brand-secondary px-2.5 py-1.5"
            >
              {user?.profileImage ? (
                <img
                  src={resolveAssetUrl(user.profileImage)}
                  alt={user.name}
                  className="h-6 w-6 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#2563EB] text-xs font-semibold text-white">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="hidden text-left leading-tight sm:block">
                <div className="text-xs font-semibold text-brand-text">{user?.name}</div>
                <div className="text-[10px] capitalize text-brand-muted">
                  {user?.role === 'admin' ? 'Main Admin' : 'Team Leader'}
                </div>
              </div>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 pb-24 sm:p-6 lg:p-8 lg:pb-8">
          <div key={pathname} className="nx-page-enter">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Phone-Style Bottom Navigation Bar for Admin & Team Leader */}
      <MobileBottomNav
        tabs={
          (role === 'admin'
            ? [
                { label: 'Overview', to: '/admin', icon: LayoutDashboard, exact: true },
                { label: 'Projects', to: '/admin/projects', icon: FolderKanban },
                { label: 'Portfolio', to: '/admin/portfolio', icon: Globe, isCenterAction: true },
                { label: 'Leaders', to: '/admin/leaders', icon: ShieldCheck },
                { label: 'Menu', onClick: () => setMobileOpen(true), icon: Menu, badgeCount: unreadCount },
              ]
            : [
                { label: 'Overview', to: '/leader', icon: LayoutDashboard, exact: true },
                { label: 'Projects', to: '/leader/projects', icon: FolderKanban },
                { label: 'Tasks', to: '/leader/tasks', icon: ListTodo, isCenterAction: true },
                { label: 'Team', to: '/leader/team', icon: Users },
                { label: 'Menu', onClick: () => setMobileOpen(true), icon: Menu, badgeCount: unreadCount },
              ]) as MobileNavTab[]
        }
      />
    </div>
  );
};
