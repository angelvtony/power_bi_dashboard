import {
  Activity,
  AlertTriangle,
  BellRing,
  CheckCircle2,
  Cpu,
  HardDrive,
  Server,
  ShieldAlert,
} from 'lucide-react';
import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { DistributionBarChart } from '../components/charts/DistributionBarChart';
import { TelemetryTimeSeriesChart } from '../components/charts/TelemetryTimeSeriesChart';
import { ServerTable } from '../components/servers/ServerTable';
import { KpiCard } from '../components/ui/KpiCard';
import { PageHeader } from '../components/ui/PageHeader';
import { SectionCard } from '../components/ui/SectionCard';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useInfrastructure } from '../context/InfrastructureContext';
import { formatPercent } from '../lib/formatters';

export function InfrastructureOverviewPage() {
  const {
    dataset,
    selectedRegion,
    dateRange,
    selectedServerId,
    setSelectedServerId,
  } = useInfrastructure();
  const navigate = useNavigate();

  const filteredServers = useMemo(() => {
    if (!dataset) return [];
    if (selectedRegion === 'all') return dataset.servers;
    return dataset.servers.filter((s) => s.region === selectedRegion);
  }, [dataset, selectedRegion]);

  if (!dataset) return null;

  const healthyCount = filteredServers.filter((s) => s.status === 'healthy').length;
  const warningCount = filteredServers.filter((s) => s.status === 'warning').length;
  const criticalCount = filteredServers.filter((s) => s.status === 'critical').length;
  const anomalousCount = filteredServers.filter((s) => s.anomalyScore >= 0.55).length;
  const highRiskCount = filteredServers.filter((s) => s.failureRiskScore >= 0.55).length;
  const activeAlerts = dataset.alerts.filter((a) => a.status === 'active');

  const avgCpu =
    filteredServers.reduce((sum, s) => sum + s.cpuUtilization, 0) /
    Math.max(1, filteredServers.length);
  const avgMem =
    filteredServers.reduce((sum, s) => sum + s.memoryUtilization, 0) /
    Math.max(1, filteredServers.length);

  const healthDistribution = [
    { label: 'Healthy', count: healthyCount, color: '#059669' },
    { label: 'Warning', count: warningCount, color: '#d97706' },
    { label: 'Critical', count: criticalCount, color: '#dc2626' },
  ];

  const highestRiskServers = [...filteredServers]
    .sort((a, b) => b.failureRiskScore - a.failureRiskScore)
    .slice(0, 8);

  const fleetTelemetry = dataset.fleetTelemetryByRange[dateRange];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Infrastructure Overview"
        description="Executive fleet summary, health distribution, resource utilization trends, recent alerts, and highest-risk servers."
        breadcrumbs={[
          { label: 'Workspace', to: '/' },
          { label: 'Infrastructure Overview' },
        ]}
        actions={
          <Link
            to="/monitoring"
            className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
          >
            Open Server Monitoring
          </Link>
        }
      />

      {/* KPI Grid covering all required overview indicators */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-7">
        <KpiCard
          title="Total Servers"
          value={filteredServers.length}
          subtitle="Simulated fleet"
          tone="blue"
          icon={Server}
        />
        <KpiCard
          title="Healthy Servers"
          value={healthyCount}
          subtitle={`${Math.round((healthyCount / Math.max(1, filteredServers.length)) * 100)}% nominal`}
          tone="emerald"
          icon={CheckCircle2}
        />
        <KpiCard
          title="Anomalous Nodes"
          value={anomalousCount}
          subtitle="Score >= 0.55"
          tone={anomalousCount > 0 ? 'amber' : 'emerald'}
          icon={AlertTriangle}
        />
        <KpiCard
          title="High-Risk Nodes"
          value={highRiskCount}
          subtitle="Prob >= 55% (demo)"
          tone={highRiskCount > 2 ? 'rose' : 'amber'}
          icon={ShieldAlert}
        />
        <KpiCard
          title="Active Alerts"
          value={activeAlerts.length}
          subtitle={`${dataset.alerts.length} total alerts`}
          tone={activeAlerts.length > 0 ? 'rose' : 'emerald'}
          icon={BellRing}
        />
        <KpiCard
          title="Avg CPU Util."
          value={formatPercent(avgCpu)}
          subtitle={`Window: ${dateRange}`}
          tone="blue"
          icon={Cpu}
        />
        <KpiCard
          title="Avg Memory Util."
          value={formatPercent(avgMem)}
          subtitle={`Window: ${dateRange}`}
          tone="neutral"
          icon={HardDrive}
        />
      </div>

      {/* Trends + Health Distribution + Recent Alerts */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <SectionCard
          title="Resource Utilization Trends"
          subtitle={`Fleet-wide average CPU, Memory, and Disk utilization (${dateRange})`}
          className="xl:col-span-2"
        >
          <TelemetryTimeSeriesChart
            data={fleetTelemetry}
            height={285}
            thresholdValue={85}
            thresholdLabel="Alert Threshold (85%)"
            series={[
              { key: 'cpuUtilization', label: 'Mean CPU %', color: '#2563eb', type: 'area' },
              { key: 'memoryUtilization', label: 'Mean Memory %', color: '#0f172a', type: 'line' },
              { key: 'diskUtilization', label: 'Mean Disk %', color: '#0ea5e9', type: 'line', dashed: true },
            ]}
          />
        </SectionCard>

        <SectionCard
          title="Infrastructure Health Distribution"
          subtitle="Current node classification across healthy, warning, and critical states"
        >
          <DistributionBarChart items={healthDistribution} height={225} valueLabel="Nodes" />
          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <Activity className="h-3.5 w-3.5 text-blue-600" />
              Last sync: {dataset.lastRefreshed}
            </span>
            <span className="font-mono font-medium text-slate-800">{filteredServers.length} nodes</span>
          </div>
        </SectionCard>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <SectionCard
          title="Recent Alerts"
          subtitle="Latest active and acknowledged infrastructure warnings (demo)"
          action={
            <Link to="/anomalies" className="text-xs font-medium text-blue-700 hover:underline">
              Anomaly log
            </Link>
          }
        >
          <div className="space-y-2.5">
            {dataset.alerts.slice(0, 5).map((alert) => (
              <button
                key={alert.id}
                type="button"
                onClick={() => {
                  setSelectedServerId(alert.serverId);
                  navigate('/monitoring');
                }}
                className="block w-full rounded-md border border-slate-200 bg-slate-50/70 p-3 text-left transition-colors hover:border-blue-300 hover:bg-blue-50/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-900">{alert.hostname}</span>
                  <StatusBadge variant={alert.severity} />
                </div>
                <p className="mt-1 text-xs text-slate-700">{alert.title}</p>
                <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
                  <span className="font-mono">{alert.metricValue}</span>
                  <span>{alert.timestamp}</span>
                </div>
              </button>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          title="Highest-Risk Servers"
          subtitle="Ranked by calibrated failure probability score (click row to inspect)"
          className="xl:col-span-2"
          action={
            <Link to="/failure-prediction" className="text-xs font-medium text-blue-700 hover:underline">
              Full ranking
            </Link>
          }
        >
          <ServerTable
            servers={highestRiskServers}
            selectedServerId={selectedServerId}
            compact
            onSelectServer={(srv) => {
              setSelectedServerId(srv.id);
              navigate('/monitoring');
            }}
          />
        </SectionCard>
      </div>
    </div>
  );
}
