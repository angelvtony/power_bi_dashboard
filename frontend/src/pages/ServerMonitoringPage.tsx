import { useMemo } from 'react';
import { ServerDetailPanel } from '../components/servers/ServerDetailPanel';
import { ServerTable } from '../components/servers/ServerTable';
import { PageHeader } from '../components/ui/PageHeader';
import { SectionCard } from '../components/ui/SectionCard';
import { useInfrastructure } from '../context/InfrastructureContext';

export function ServerMonitoringPage() {
  const {
    dataset,
    selectedRegion,
    selectedServerId,
    setSelectedServerId,
    dateRange,
  } = useInfrastructure();

  const filteredServers = useMemo(() => {
    if (!dataset) return [];
    if (selectedRegion === 'all') return dataset.servers;
    return dataset.servers.filter((s) => s.region === selectedRegion);
  }, [dataset, selectedRegion]);

  if (!dataset) return null;

  const activeServer =
    filteredServers.find((s) => s.id === selectedServerId) ??
    filteredServers[0] ??
    dataset.servers[0];

  const activeTelemetry =
    dataset.serverTelemetryMap[activeServer.id]?.[dateRange] ?? [];
  const activeEvents = dataset.serverEvents.filter(
    (e) => e.serverId === activeServer.id
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Server Monitoring"
        description="Node-level telemetry monitoring for CPU, Memory, Disk, Network, Response Time, Error Rate, and recent server events."
        breadcrumbs={[
          { label: 'Workspace', to: '/' },
          { label: 'Server Monitoring' },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <label htmlFor="quick-server-select" className="text-xs font-medium text-slate-600">
              Active Node:
            </label>
            <select
              id="quick-server-select"
              value={activeServer.id}
              onChange={(e) => setSelectedServerId(e.target.value)}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-600 focus:outline-none"
            >
              {filteredServers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.hostname} ({s.region})
                </option>
              ))}
            </select>
          </div>
        }
      />

      <ServerDetailPanel
        server={activeServer}
        telemetry={activeTelemetry}
        events={activeEvents}
        dateRange={dateRange}
      />

      <SectionCard
        title="All Monitored Servers"
        subtitle="Filter by status, role, or search query; click any row to update the 6 telemetry charts and event log above"
      >
        <ServerTable
          servers={filteredServers}
          selectedServerId={activeServer.id}
          onSelectServer={(srv) => setSelectedServerId(srv.id)}
        />
      </SectionCard>
    </div>
  );
}
