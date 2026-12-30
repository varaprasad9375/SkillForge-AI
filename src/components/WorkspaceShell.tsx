import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Bell,
  BookOpen,
  Bot,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Code2,
  Compass,
  FileText,
  Flame,
  FolderKanban,
  Home,
  LayoutDashboard,
  ListChecks,
  LogIn,
  LogOut,
  Menu,
  Mic,
  Moon,
  Search,
  Settings,
  Sun,
  Target,
  Users,
  WifiOff,
  X,
} from 'lucide-react';
import { BrandLogo } from './BrandAndIcons';
import { PWAInstallButton, UserAvatarBadge, useOnlineStatus } from './PwaAndAuth';
import { LEARNING_DOMAINS } from '../data/domains';
import { CODING_PROBLEMS, PROJECTS_CATALOG } from '../data/practice';
import type { NavPage, NotificationItem, ThemeMode, UserProfile } from '../types';

export const NAV_ITEMS: Array<{ id: NavPage; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'academy', label: 'Learning Academy', icon: BookOpen },
  { id: 'lab', label: 'Programming Lab', icon: Code2 },
  { id: 'dsa', label: 'DSA Practice', icon: ListChecks },
  { id: 'tutor', label: 'AI Tutor', icon: Bot },
  { id: 'interviews', label: 'Interview Prep', icon: Target },
  { id: 'mock', label: 'Mock Interviews', icon: Mic },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'assessments', label: 'Skill Assessments', icon: ClipboardCheck },
  { id: 'roadmap', label: 'Career Roadmap', icon: Compass },
  { id: 'resume', label: 'Resume Builder', icon: FileText },
  { id: 'community', label: 'Community', icon: Users },
  { id: 'achievements', label: 'Achievements', icon: Award },
  { id: 'settings', label: 'Settings', icon: Settings },
];

interface WorkspaceShellProps {
  activePage: NavPage;
  onNavigate: (page: NavPage, domainId?: string) => void;
  onBackToLanding: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  profile: UserProfile;
  notifications: NotificationItem[];
  onMarkNotificationsRead: () => void;
  onOpenAuth: () => void;
  onSignOut: () => void;
  children: React.ReactNode;
}

export function WorkspaceShell({
  activePage,
  onNavigate,
  onBackToLanding,
  theme,
  onToggleTheme,
  profile,
  notifications,
  onMarkNotificationsRead,
  onOpenAuth,
  onSignOut,
  children,
}: WorkspaceShellProps) {
  const isOnline = useOnlineStatus();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const utilityRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      if (utilityRef.current && !utilityRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setNotifOpen(false);
        setProfileOpen(false);
        setSearchQuery('');
      }
    };
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: Array<{ id: string; label: string; meta: string; page: NavPage; domainId?: string }> = [];
    for (const d of LEARNING_DOMAINS) {
      if (
        d.title.toLowerCase().includes(q) ||
        d.topics.some((t) => t.toLowerCase().includes(q)) ||
        d.advancedConcepts.some((c) => c.toLowerCase().includes(q))
      ) {
        results.push({ id: `d-${d.id}`, label: d.title, meta: `Domain · ${d.track}`, page: 'academy', domainId: d.id });
      }
    }
    for (const p of CODING_PROBLEMS) {
      if (p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)) {
        results.push({ id: `p-${p.id}`, label: p.title, meta: `Lab · ${p.difficulty}`, page: 'lab' });
      }
    }
    for (const proj of PROJECTS_CATALOG) {
      if (proj.title.toLowerCase().includes(q)) {
        results.push({ id: `pr-${proj.id}`, label: proj.title, meta: `Project · ${proj.level}`, page: 'projects' });
      }
    }
    return results.slice(0, 6);
  }, [searchQuery]);

  const activeNav = NAV_ITEMS.find((item) => item.id === activePage) ?? NAV_ITEMS[0];

  const renderNavList = (isMobile = false) => (
    <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Workspace navigation">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = activePage === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              onNavigate(item.id);
              if (isMobile) setMobileOpen(false);
            }}
            title={collapsed && !isMobile ? item.label : undefined}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
              active
                ? 'bg-blue-600/12 text-blue-700 dark:bg-[#3B82F6]/15 dark:text-[#60A5FA]'
                : 'text-slate-600 dark:text-[#94A3B8] hover:bg-slate-100 dark:hover:bg-[#151D2E] hover:text-slate-950 dark:hover:text-white'
            }`}
          >
            <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-blue-600 dark:text-[#06B6D4]' : ''}`} />
            {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-[#F4F6FB] text-slate-900 dark:bg-[#080B14] dark:text-[#F8FAFC]">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`no-print hidden lg:flex flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101625] shrink-0 sticky top-0 h-screen transition-[width] duration-200 ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        <div className="h-16 px-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBackToLanding}
            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-md overflow-hidden"
            aria-label="Return to SkillForge AI landing page"
          >
            <BrandLogo compact={collapsed} />
          </button>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-[#151D2E] hover:text-slate-900 dark:hover:text-white"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {renderNavList(false)}

        <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
          {!collapsed && <PWAInstallButton compact />}
          <div className="flex items-center gap-3 p-2 rounded-lg bg-slate-50 dark:bg-[#151D2E]">
            <UserAvatarBadge name={profile.name} isSignedIn={profile.isSignedIn} />
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                  {profile.isSignedIn ? profile.name : 'Guest Learner'}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {profile.isSignedIn ? profile.email : 'Free access'}
                </p>
              </div>
            )}
          </div>
          {!collapsed && (
            profile.isSignedIn ? (
              <button
                type="button"
                onClick={onSignOut}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#151D2E]"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign out
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" />
                Sign in free
              </button>
            )
          )}
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full bg-white dark:bg-[#101625] border-r border-slate-200 dark:border-slate-800 flex flex-col">
            <div className="h-16 px-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <BrandLogo />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-[#151D2E]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderNavList(true)}
            <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <PWAInstallButton compact />
              {profile.isSignedIn ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onSignOut();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#151D2E]"
                >
                  <LogOut className="w-4 h-4" />
                  Sign out
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenAuth();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold"
                >
                  <LogIn className="w-4 h-4" />
                  Sign in free
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onBackToLanding();
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#151D2E]"
              >
                <Home className="w-4 h-4" />
                Landing Page
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Utility Bar */}
        <header className="no-print sticky top-0 z-30 h-16 px-4 sm:px-6 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#101625]/90 backdrop-blur-md flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#151D2E]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-base sm:text-lg font-semibold text-slate-950 dark:text-white truncate">
              {activeNav.label}
            </h1>
          </div>

          {/* Search */}
          <div className="relative hidden md:block flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search domains, problems, projects..."
              aria-label="Search workspace"
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-slate-100 dark:bg-[#080B14] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {searchResults.length > 0 && (
              <div className="absolute left-0 right-0 mt-1.5 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-700 shadow-xl py-1.5 z-50">
                {searchResults.map((res) => (
                  <button
                    key={res.id}
                    type="button"
                    onClick={() => {
                      onNavigate(res.page, res.domainId);
                      setSearchQuery('');
                    }}
                    className="w-full px-3.5 py-2 text-left hover:bg-slate-100 dark:hover:bg-[#101625] flex items-center justify-between gap-3"
                  >
                    <span className="text-sm font-medium text-slate-900 dark:text-white truncate">{res.label}</span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 shrink-0">{res.meta}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Controls */}
          <div ref={utilityRef} className="flex items-center gap-2 sm:gap-3 shrink-0">
            {!isOnline && (
              <span
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-amber-700 dark:text-amber-300 bg-amber-500/15"
                title="Working offline using cached content"
              >
                <WifiOff className="w-3.5 h-3.5" />
                Offline
              </span>
            )}
            <div
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold tabular-nums text-amber-700 dark:text-amber-400 bg-amber-500/10"
              title="Daily learning streak"
            >
              <Flame className="w-3.5 h-3.5" />
              {profile.streakDays}d streak
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#151D2E] transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setProfileOpen(false);
                }}
                aria-label="Open notifications"
                className="relative p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#151D2E] transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-700 shadow-xl p-3 z-50">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">Notifications</span>
                    <button
                      type="button"
                      onClick={() => {
                        onMarkNotificationsRead();
                        setNotifOpen(false);
                      }}
                      className="text-xs font-medium text-blue-600 dark:text-[#06B6D4] hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`p-2.5 rounded-lg text-xs ${
                          n.read ? 'text-slate-500 dark:text-slate-400' : 'bg-blue-50/70 dark:bg-[#101625] text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        <p className="font-medium leading-snug">{n.title}</p>
                        <p className="mt-1 text-[11px] text-slate-500">{n.time}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((o) => !o);
                  setNotifOpen(false);
                }}
                aria-label="Open user profile menu"
                className="rounded-full focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <UserAvatarBadge name={profile.name} isSignedIn={profile.isSignedIn} />
              </button>
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-700 shadow-xl py-1.5 z-50">
                  <div className="px-3.5 py-2 border-b border-slate-100 dark:border-slate-800">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {profile.isSignedIn ? profile.name : 'Guest Learner'}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {profile.isSignedIn ? profile.email : 'Free open access · Local sync'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onOpenAuth();
                    }}
                    className="w-full px-3.5 py-2 text-left text-sm font-medium text-blue-600 dark:text-[#06B6D4] hover:bg-slate-100 dark:hover:bg-[#101625]"
                  >
                    {profile.isSignedIn ? 'Manage free account' : 'Sign in free'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('settings');
                      setProfileOpen(false);
                    }}
                    className="w-full px-3.5 py-2 text-left text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#101625]"
                  >
                    Account & Preferences
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onBackToLanding();
                      setProfileOpen(false);
                    }}
                    className="w-full px-3.5 py-2 text-left text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#101625]"
                  >
                    View Landing Page
                  </button>
                  {profile.isSignedIn && (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onSignOut();
                      }}
                      className="w-full px-3.5 py-2 text-left text-sm text-rose-600 dark:text-rose-400 border-t border-slate-100 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-[#101625]"
                    >
                      Sign out
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
