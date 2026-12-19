import { CalendarClock, Cpu, HardDrive, Info, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import { ForecastAreaChart } from '../components/charts/ForecastAreaChart';
import { KpiCard } from '../components/ui/KpiCard';
import { PageHeader } from '../components/ui/PageHeader';
import { SectionCard } from '../components/ui/SectionCard';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useInfrastructure } from '../context/InfrastructureContext';
import type { ForecastHorizonOption } from '../types/infrastructure';

type ForecastMetric = 'cpu' | 'memory' | 'disk';

const HORIZONS: ForecastHorizonOption[] = ['7d', '14d', '30d'];

function formatEta(days: number | null): string {
  if (days === null) return '> 45 days';
  if (days === 0) return 'At Threshold';
  return `${days} days`;
}

export function ResourceForecastingPage() {
  const { dataset, selectedServerId, setSelectedServerId } = useInfrastructure();
  const [metric, setMetric] = useState<ForecastMetric>('cpu');
  const [horizon, setHorizon] = useState<ForecastHorizonOption>('14d');

  if (!dataset) return null;

  const activeServer =
    dataset.servers.find((s) => s.id === selectedServerId) ?? dataset.servers[0];
  const bundle = dataset.forecastsByServer[activeServer.id];

  const seriesMap = {
    cpu: { data: bundle.cpuByHorizon[horizon], label: 'CPU Utilization' },
    memory: { data: bundle.memoryByHorizon[horizon], label: 'Memory Utilization' },
    disk: { data: bundle.diskByHorizon[horizon], label: 'Disk Utilization' },
  };

  const activeSeries = seriesMap[metric];

  const serversWithEta = dataset.servers
    .map((s) => {
      const f = dataset.forecastsByServer[s.id];
      const minEta =
        [f.cpuCapacityEtaDays, f.memoryCapacityEtaDays, f.diskCapacityEtaDays]
          .filter((d): d is number => d !== null)
          .sort((a, b) => a - b)[0] ?? null;
      return { server: s, forecast: f, minEta };
    })
    .sort((a, b) => {
      if (a.minEta === null && b.minEta === null) return 0;
      if (a.minEta === null) return 1;
      if (b.minEta === null) return -1;
      return a.minEta - b.minEta;
    });

  return (
    <div className="space-y-5">
      <PageHeader
        title="Resource Forecasting"
        description="Illustrative CPU, Memory, and Disk utilization projections against 90% capacity thresholds across selectable horizons."
        breadcrumbs={[
          { label: 'Workspace', to: '/' },
          { label: 'Resource Forecasting' },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={activeServer.id}
              onChange={(e) => setSelectedServerId(e.target.value)}
              aria-label="Select server for forecast"
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800"
            >
              {dataset.servers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.hostname} ({s.role})
                </option>
              ))}
            </select>

            <div
              className="inline-flex rounded-md border border-slate-300 bg-slate-50 p-0.5"
              role="group"
              aria-label="Forecast Horizon Selector"
            >
              {HORIZONS.map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => setHorizon(h)}
                  className={`rounded px-2.5 py-1 text-xs font-medium ${
                    horizon === h
                      ? 'bg-white text-blue-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {h}
                </button>
              ))}
            </div>

            <div
              className="inline-flex rounded-md border border-slate-300 bg-slate-50 p-0.5"
              role="group"
              aria-label="Forecast Metric Selector"
            >
              {(['cpu', 'memory', 'disk'] as ForecastMetric[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMetric(m)}
                  className={`rounded px-2.5 py-1 text-xs font-medium uppercase ${
                    metric === m
                      ? 'bg-white text-blue-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        }
      />

      <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-700 shadow-xs">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
        <p>
          <strong className="text-slate-900">Illustrative Predictions Only:</strong> Projected
          trajectories and 90% threshold ETAs are synthetic prototype forecasts for UI validation
          and capacity planning design.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="CPU 90% Threshold ETA"
          value={formatEta(bundle.cpuCapacityEtaDays)}
          subtitle={`Current: ${activeServer.cpuUtilization.toFixed(1)}%`}
          trend={
            bundle.cpuCapacityEtaDays !== null && bundle.cpuCapacityEtaDays <= 7
              ? 'Scale soon'
              : 'Within budget'
          }
          tone={bundle.cpuCapacityEtaDays !== null && bundle.cpuCapacityEtaDays <= 7 ? 'rose' : 'blue'}
          icon={Cpu}
        />
        <KpiCard
          title="Memory 90% Threshold ETA"
          value={formatEta(bundle.memoryCapacityEtaDays)}
          subtitle={`Current: ${activeServer.memoryUtilization.toFixed(1)}%`}
          trend={
            bundle.memoryCapacityEtaDays !== null && bundle.memoryCapacityEtaDays <= 7
              ? 'Watch closely'
              : 'Stable'
          }
          tone={
            bundle.memoryCapacityEtaDays !== null && bundle.memoryCapacityEtaDays <= 7
              ? 'rose'
              : 'blue'
          }
          icon={TrendingUp}
        />
        <KpiCard
          title="Disk 90% Threshold ETA"
          value={formatEta(bundle.diskCapacityEtaDays)}
          subtitle={`Current: ${activeServer.diskUtilization.toFixed(1)}%`}
          trend={`${activeServer.diskTotalTb.toFixed(1)} TB allocated`}
          tone={
            bundle.diskCapacityEtaDays !== null && bundle.diskCapacityEtaDays <= 10
              ? 'amber'
              : 'neutral'
          }
          icon={HardDrive}
        />
        <KpiCard
          title="Selected Horizon"
          value={horizon.toUpperCase()}
          subtitle="7d observed + forward projection"
          trend="90% confidence band"
          tone="emerald"
          icon={CalendarClock}
        />
      </div>

      <SectionCard
        title={`${activeSeries.label} Projection (${horizon}) — ${activeServer.hostname}`}
        subtitle="Actual historical baseline (D-6 to D0) vs illustrative predicted trajectory against 90% capacity ceiling"
      >
        <ForecastAreaChart
          data={activeSeries.data}
          metricLabel={activeSeries.label}
          height={310}
        />
      </SectionCard>

      {/* Side-by-side secondary forecasts so CPU, Memory, and Disk are all visible together */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <SectionCard
          title={`Memory Forecast (${horizon}) — ${activeServer.hostname}`}
          subtitle={`Threshold ETA: ${formatEta(bundle.memoryCapacityEtaDays)}`}
        >
          <ForecastAreaChart
            data={bundle.memoryByHorizon[horizon]}
            metricLabel="Memory Utilization"
            height={230}
          />
        </SectionCard>
        <SectionCard
          title={`Disk Forecast (${horizon}) — ${activeServer.hostname}`}
          subtitle={`Threshold ETA: ${formatEta(bundle.diskCapacityEtaDays)}`}
        >
          <ForecastAreaChart
            data={bundle.diskByHorizon[horizon]}
            metricLabel="Disk Utilization"
            height={230}
          />
        </SectionCard>
      </div>

      <SectionCard
        title="Forecast Summary — Fleet Capacity Runway"
        subtitle="Click any server row to switch all forecast charts to that node"
      >
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-3.5 py-2.5 font-semibold">Server</th>
                <th className="px-3 py-2.5 font-semibold">Current CPU / Mem / Disk</th>
                <th className="px-3 py-2.5 font-semibold">CPU 90% ETA</th>
                <th className="px-3 py-2.5 font-semibold">Memory 90% ETA</th>
                <th className="px-3 py-2.5 font-semibold">Disk 90% ETA</th>
                <th className="px-3.5 py-2.5 font-semibold">Capacity Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {serversWithEta.slice(0, 10).map(({ server, forecast, minEta }) => (
                <tr
                  key={server.id}
                  onClick={() => setSelectedServerId(server.id)}
                  className={`cursor-pointer transition-colors ${
                    server.id === activeServer.id ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                  }`}
                >
                  <td className="px-3.5 py-2.5">
                    <div className="font-semibold text-slate-900">{server.hostname}</div>
                    <div className="text-[11px] text-slate-500">
                      {server.role} · {server.region}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 font-mono tabular-nums text-slate-700">
                    {server.cpuUtilization.toFixed(0)}% / {server.memoryUtilization.toFixed(0)}% /{' '}
                    {server.diskUtilization.toFixed(0)}%
                  </td>
                  <td className="px-3 py-2.5 font-mono tabular-nums text-slate-800">
                    {formatEta(forecast.cpuCapacityEtaDays)}
                  </td>
                  <td className="px-3 py-2.5 font-mono tabular-nums text-slate-800">
                    {formatEta(forecast.memoryCapacityEtaDays)}
                  </td>
                  <td className="px-3 py-2.5 font-mono tabular-nums text-slate-800">
                    {formatEta(forecast.diskCapacityEtaDays)}
                  </td>
                  <td className="px-3.5 py-2.5">
                    <StatusBadge
                      variant={
                        minEta !== null && minEta <= 5
                          ? 'critical'
                          : minEta !== null && minEta <= 15
                            ? 'warning'
                            : 'healthy'
                      }
                      label={
                        minEta !== null && minEta <= 5
                          ? 'Urgent Scaling'
                          : minEta !== null && minEta <= 15
                            ? 'Monitor Capacity'
                            : 'Healthy Runway'
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}
