import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bell,
  BrainCircuit,
  ChevronRight,
  Database,
  LayoutDashboard,
  Menu,
  RefreshCw,
  Search,
  Server,
  ShieldAlert,
  TrendingUp,
  UserCircle2,
  X,
} from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useInfrastructure } from '../../context/InfrastructureContext';
import type { DateRangeOption } from '../../types/infrastructure';
import { DemoNoticeBanner, ErrorState, LoadingState } from '../ui/StateViews';
import { StatusBadge } from '../ui/StatusBadge';

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Infrastructure Overview', icon: LayoutDashboard },
  { to: '/monitoring', label: 'Server Monitoring', icon: Server },
  { to: '/anomalies', label: 'Anomaly Detection', icon: AlertTriangle },
  { to: '/failure-prediction', label: 'Failure Prediction', icon: ShieldAlert },
  { to: '/forecasting', label: 'Resource Forecasting', icon: TrendingUp },
  { to: '/explainability', label: 'Explainable AI', icon: BrainCircuit },
  { to: '/model-performance', label: 'Model Performance', icon: BarChart3 },
  { to: '/data-experiments', label: 'Data & Experiments', icon: Database },
];

const DATE_RANGES: DateRangeOption[] = ['24h', '7d', '14d', '30d'];

export function AppLayout({ children }: { children: ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [headerSearch, setHeaderSearch] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const {
    dataset,
    loading,
    error,
    dateRange,
    setDateRange,
    selectedRegion,
    setSelectedRegion,
    setSelectedServerId,
    refreshData,
  } = useInfrastructure();

  const currentNav =
    NAV_ITEMS.find((item) => item.to === location.pathname) ?? NAV_ITEMS[0];

  const regions = dataset
    ? Array.from(new Set(dataset.servers.map((s) => s.region))).sort()
    : [];

  const searchMatches = useMemo(() => {
    if (!dataset || !headerSearch.trim()) return [];
    const q = headerSearch.trim().toLowerCase();
    return dataset.servers
      .filter(
        (s) =>
          s.hostname.toLowerCase().includes(q) ||
          s.id.toLowerCase().includes(q) ||
          s.region.toLowerCase().includes(q) ||
          s.role.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [dataset, headerSearch]);

  const activeAlerts = dataset
    ? dataset.alerts.filter((a) => a.status === 'active')
    : [];

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Mobile backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/30 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-15 items-center justify-between border-b border-slate-200 px-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-blue-600 text-white">
              <Activity className="h-4 w-4" />
            </div>
            <div>
              <span className="block text-sm font-semibold tracking-tight text-slate-900">
                InfraPulse AI
              </span>
              <span className="block text-[11px] text-slate-500">
                Failure Prediction Suite
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="rounded-md p-1 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Primary Navigation">
          <p className="px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Analytics Workspace
          </p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-md px-2.5 py-2 text-xs font-medium transition-colors ${
                    isActive
                      ? 'border-l-2 border-blue-600 bg-blue-50 text-blue-800'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 bg-slate-50/70 p-3.5 text-[11px] text-slate-600">
          <p className="font-semibold text-slate-800">M.Tech Deliverable Boundary</p>
          <p className="mt-1 leading-relaxed text-slate-500">
            Power BI Desktop is the primary analytics deliverable. This React app is the
            supporting interactive prototype.
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex min-h-15 flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 py-2 backdrop-blur-xs sm:px-6">
          {/* Left: Mobile Menu + Breadcrumbs */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-md border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <span className="hidden font-medium text-slate-500 sm:inline">InfraPulse</span>
              <ChevronRight className="hidden h-3.5 w-3.5 text-slate-400 sm:inline" />
              <span className="font-semibold text-slate-800">{currentNav.label}</span>
              <span className="ml-2 hidden rounded border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-800 md:inline-block">
                DEMO DATA
              </span>
            </div>
          </div>

          {/* Right: Search, Filters, Notifications, Demo Profile */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Quick Server Jump Search */}
            <div className="relative hidden md:block">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={headerSearch}
                onChange={(e) => setHeaderSearch(e.target.value)}
                placeholder="Quick jump to server..."
                aria-label="Quick jump to server"
                className="w-48 rounded-md border border-slate-300 bg-slate-50/70 py-1.5 pr-2.5 pl-8 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
              {searchMatches.length > 0 && (
                <div className="absolute right-0 left-0 z-30 mt-1 rounded-md border border-slate-200 bg-white py-1 shadow-md">
                  {searchMatches.map((srv) => (
                    <button
                      key={srv.id}
                      type="button"
                      onClick={() => {
                        setSelectedServerId(srv.id);
                        setHeaderSearch('');
                        navigate('/monitoring');
                      }}
                      className="flex w-full items-center justify-between px-3 py-1.5 text-left text-xs hover:bg-slate-50"
                    >
                      <span className="font-medium text-slate-800">{srv.hostname}</span>
                      <StatusBadge variant={srv.status} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Region Filter */}
            <select
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              aria-label="Global Region Filter"
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
            >
              <option value="all">All Regions (20)</option>
              {regions.map((reg) => (
                <option key={reg} value={reg}>
                  {reg}
                </option>
              ))}
            </select>

            {/* Date Range Selector */}
            <div
              className="inline-flex rounded-md border border-slate-300 bg-slate-50 p-0.5"
              role="group"
              aria-label="Date Range Selector"
            >
              {DATE_RANGES.map((range) => (
                <button
                  key={range}
                  type="button"
                  onClick={() => setDateRange(range)}
                  className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
                    dateRange === range
                      ? 'bg-white text-blue-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {range}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => void refreshData(false)}
              title="Refresh demonstration dataset"
              aria-label="Refresh dataset"
              className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-blue-600' : ''}`} />
            </button>

            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotificationsOpen((prev) => !prev)}
                aria-label="Toggle alerts notification panel"
                className="relative rounded-md border border-slate-300 bg-white p-1.5 text-slate-600 hover:bg-slate-50"
              >
                <Bell className="h-3.5 w-3.5" />
                {activeAlerts.length > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-[10px] font-semibold text-white">
                    {activeAlerts.length}
                  </span>
                )}
              </button>
              {notificationsOpen && (
                <div className="absolute right-0 z-30 mt-2 w-80 rounded-lg border border-slate-200 bg-white p-3 shadow-lg">
                  <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="text-xs font-semibold text-slate-900">
                      Active Alerts (Demo)
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setNotificationsOpen(false);
                        navigate('/anomalies');
                      }}
                      className="text-[11px] font-medium text-blue-700 hover:underline"
                    >
                      View Anomalies
                    </button>
                  </div>
                  <div className="max-h-60 space-y-2 overflow-y-auto">
                    {activeAlerts.map((alert) => (
                      <button
                        key={alert.id}
                        type="button"
                        onClick={() => {
                          setSelectedServerId(alert.serverId);
                          setNotificationsOpen(false);
                          navigate('/monitoring');
                        }}
                        className="block w-full rounded-md border border-slate-100 bg-slate-50/70 p-2 text-left hover:bg-blue-50/40"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-900">
                            {alert.hostname}
                          </span>
                          <StatusBadge variant={alert.severity} />
                        </div>
                        <p className="mt-0.5 text-[11px] text-slate-600">{alert.title}</p>
                        <p className="mt-0.5 font-mono text-[10px] text-slate-400">
                          {alert.metricValue} · {alert.timestamp}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Demo Profile Area */}
            <div
              className="hidden items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs xl:flex"
              title="Non-functional demonstration profile"
            >
              <UserCircle2 className="h-4 w-4 text-slate-500" />
              <div className="leading-tight">
                <span className="block font-medium text-slate-800">M.Tech Researcher</span>
                <span className="block text-[10px] text-slate-500">Demo Identity</span>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6">
          {dataset && <DemoNoticeBanner notice={dataset.notice} />}

          {loading ? (
            <LoadingState />
          ) : error ? (
            <ErrorState message={error} onRetry={() => void refreshData(false)} />
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
