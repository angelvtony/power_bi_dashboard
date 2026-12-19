import { ArrowUpDown, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { ServerRecord } from '../../types/infrastructure';
import { StatusBadge } from '../ui/StatusBadge';
import { EmptyState } from '../ui/StateViews';

type SortField = 'hostname' | 'cpuUtilization' | 'memoryUtilization' | 'anomalyScore' | 'failureRiskScore';

interface ServerTableProps {
  servers: ServerRecord[];
  selectedServerId?: string;
  onSelectServer?: (server: ServerRecord) => void;
  compact?: boolean;
}

export function ServerTable({
  servers,
  selectedServerId,
  onSelectServer,
  compact = false,
}: ServerTableProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [sortField, setSortField] = useState<SortField>('failureRiskScore');
  const [sortAsc, setSortAsc] = useState<boolean>(false);

  const roles = useMemo(
    () => Array.from(new Set(servers.map((s) => s.role))).sort(),
    [servers]
  );

  const filteredServers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return servers
      .filter((srv) => {
        if (statusFilter !== 'all' && srv.status !== statusFilter) return false;
        if (roleFilter !== 'all' && srv.role !== roleFilter) return false;
        if (!q) return true;
        return (
          srv.hostname.toLowerCase().includes(q) ||
          srv.id.toLowerCase().includes(q) ||
          srv.ipAddress.toLowerCase().includes(q) ||
          srv.region.toLowerCase().includes(q) ||
          srv.role.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const av = a[sortField];
        const bv = b[sortField];
        if (typeof av === 'string' && typeof bv === 'string') {
          return sortAsc ? av.localeCompare(bv) : bv.localeCompare(av);
        }
        return sortAsc ? Number(av) - Number(bv) : Number(bv) - Number(av);
      });
  }, [servers, searchQuery, statusFilter, roleFilter, sortField, sortAsc]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(field === 'hostname');
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search hostname, IP, role, region..."
            aria-label="Search servers"
            className="w-full rounded-md border border-slate-300 bg-white py-1.5 pr-3 pl-9 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-blue-600 focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="critical">Critical</option>
            <option value="warning">Warning</option>
            <option value="healthy">Healthy</option>
          </select>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            aria-label="Filter by role"
            className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-blue-600 focus:outline-none"
          >
            <option value="all">All Roles</option>
            {roles.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
          <span className="text-xs text-slate-500 tabular-nums">
            {filteredServers.length} of {servers.length} nodes
          </span>
        </div>
      </div>

      {filteredServers.length === 0 ? (
        <EmptyState
          title="No servers match current filters"
          description="Try clearing the search term or resetting status/role filters."
          actionLabel="Reset Filters"
          onAction={() => {
            setSearchQuery('');
            setStatusFilter('all');
            setRoleFilter('all');
          }}
        />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-3.5 py-2.5 font-semibold">
                  <button
                    type="button"
                    onClick={() => handleSort('hostname')}
                    className="inline-flex items-center gap-1 hover:text-slate-900"
                  >
                    Server / Role
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-2.5 font-semibold">Region</th>
                <th className="px-3 py-2.5 font-semibold">Status</th>
                <th className="px-3 py-2.5 font-semibold">
                  <button
                    type="button"
                    onClick={() => handleSort('cpuUtilization')}
                    className="inline-flex items-center gap-1 hover:text-slate-900"
                  >
                    CPU
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-2.5 font-semibold">
                  <button
                    type="button"
                    onClick={() => handleSort('memoryUtilization')}
                    className="inline-flex items-center gap-1 hover:text-slate-900"
                  >
                    Memory
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                {!compact && <th className="px-3 py-2.5 font-semibold">Disk</th>}
                {!compact && <th className="px-3 py-2.5 font-semibold">Latency / Err</th>}
                <th className="px-3 py-2.5 font-semibold">
                  <button
                    type="button"
                    onClick={() => handleSort('anomalyScore')}
                    className="inline-flex items-center gap-1 hover:text-slate-900"
                  >
                    Anomaly
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3.5 py-2.5 font-semibold">
                  <button
                    type="button"
                    onClick={() => handleSort('failureRiskScore')}
                    className="inline-flex items-center gap-1 hover:text-slate-900"
                  >
                    Failure Risk
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredServers.map((srv) => {
                const isSelected = srv.id === selectedServerId;
                return (
                  <tr
                    key={srv.id}
                    onClick={() => onSelectServer?.(srv)}
                    className={`transition-colors ${
                      onSelectServer ? 'cursor-pointer' : ''
                    } ${
                      isSelected
                        ? 'bg-blue-50/70 hover:bg-blue-50'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="px-3.5 py-2.5">
                      <div className="font-semibold text-slate-900">{srv.hostname}</div>
                      <div className="text-[11px] text-slate-500">
                        {srv.role} · <span className="font-mono">{srv.ipAddress}</span>
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">{srv.region}</td>
                    <td className="px-3 py-2.5">
                      <StatusBadge variant={srv.status} />
                    </td>
                    <td className="px-3 py-2.5 font-mono tabular-nums text-slate-800">
                      {srv.cpuUtilization.toFixed(1)}%
                    </td>
                    <td className="px-3 py-2.5 font-mono tabular-nums text-slate-800">
                      {srv.memoryUtilization.toFixed(1)}%
                    </td>
                    {!compact && (
                      <td className="px-3 py-2.5 font-mono tabular-nums text-slate-700">
                        {srv.diskUtilization.toFixed(1)}%
                      </td>
                    )}
                    {!compact && (
                      <td className="px-3 py-2.5 font-mono tabular-nums text-slate-700">
                        {srv.responseTimeMs} ms · {srv.errorRatePct.toFixed(2)}%
                      </td>
                    )}
                    <td className="px-3 py-2.5 font-mono tabular-nums text-slate-800">
                      {srv.anomalyScore.toFixed(2)}
                    </td>
                    <td className="px-3.5 py-2.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold tabular-nums text-slate-900">
                          {(srv.failureRiskScore * 100).toFixed(0)}%
                        </span>
                        <StatusBadge variant={srv.riskLevel} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
