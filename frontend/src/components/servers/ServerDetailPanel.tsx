import { Activity, Cpu, HardDrive, Network, Server, Sparkles, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import type {
  DateRangeOption,
  ServerEventRecord,
  ServerRecord,
  TelemetryPoint,
} from '../../types/infrastructure';
import { TelemetryTimeSeriesChart } from '../charts/TelemetryTimeSeriesChart';
import { StatusBadge } from '../ui/StatusBadge';

interface ServerDetailPanelProps {
  server: ServerRecord;
  telemetry: TelemetryPoint[];
  events: ServerEventRecord[];
  dateRange: DateRangeOption;
}

function ResourceMeter({ label, value }: { label: string; value: number }) {
  const barColor =
    value >= 88 ? 'bg-rose-600' : value >= 75 ? 'bg-amber-500' : 'bg-blue-600';

  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="font-medium text-slate-600">{label}</span>
        <span className="font-mono font-semibold tabular-nums text-slate-900">
          {value.toFixed(1)}%
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all ${barColor}`}
          style={{ width: `${Math.min(100, value)}%` }}
        />
      </div>
    </div>
  );
}

export function ServerDetailPanel({
  server,
  telemetry,
  events,
  dateRange,
}: ServerDetailPanelProps) {
  return (
    <div className="space-y-5 rounded-lg border border-slate-200 bg-white p-5 shadow-xs">
      {/* Node Header & Metadata */}
      <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-start">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700">
            <Server className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold text-slate-900">{server.hostname}</h3>
              <StatusBadge variant={server.status} />
              <StatusBadge
                variant={server.riskLevel}
                label={`${(server.failureRiskScore * 100).toFixed(0)}% Risk`}
              />
            </div>
            <p className="mt-1 text-xs text-slate-500">
              <span className="font-mono">{server.id}</span> · {server.ipAddress} ·{' '}
              {server.environment} · {server.region} ({server.availabilityZone}) · {server.role}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/explainability"
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Sparkles className="h-3.5 w-3.5 text-blue-600" />
            Inspect SHAP
          </Link>
          <Link
            to="/forecasting"
            className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
          >
            <TrendingUp className="h-3.5 w-3.5" />
            View Forecast
          </Link>
        </div>
      </div>

      {/* Hardware & Health Metadata Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-md border border-slate-200 bg-slate-50/60 p-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Cpu className="h-3.5 w-3.5" /> Compute Profile
          </div>
          <p className="mt-1 text-sm font-semibold text-slate-900 tabular-nums">
            {server.vcpuCount} vCPU · {server.memoryTotalGb} GB RAM
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">{server.osVersion}</p>
        </div>
        <div className="rounded-md border border-slate-200 bg-slate-50/60 p-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <HardDrive className="h-3.5 w-3.5" /> Storage & Uptime
          </div>
          <p className="mt-1 text-sm font-semibold text-slate-900 tabular-nums">
            {server.diskTotalTb.toFixed(1)} TB · {server.uptimeHours}h up
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">Last heartbeat: {server.lastHeartbeat}</p>
        </div>
        <div className="rounded-md border border-slate-200 bg-slate-50/60 p-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Network className="h-3.5 w-3.5" /> Network & Latency
          </div>
          <p className="mt-1 text-sm font-semibold text-slate-900 tabular-nums">
            {server.networkTrafficMbps} Mbps · {server.responseTimeMs} ms
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Error rate: {server.errorRatePct.toFixed(2)}%
          </p>
        </div>
        <div className="rounded-md border border-slate-200 bg-slate-50/60 p-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Activity className="h-3.5 w-3.5" /> Illustrative Risk Profile
          </div>
          <p className="mt-1 truncate text-sm font-semibold text-slate-900">
            {server.predictedFailureMode}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Anomaly {server.anomalyScore.toFixed(2)} ·{' '}
            {server.estimatedLeadTimeHours ? `Lead ~${server.estimatedLeadTimeHours}h` : 'Nominal'}
          </p>
        </div>
      </div>

      {/* Resource Meters */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <ResourceMeter label="CPU Utilization" value={server.cpuUtilization} />
        <ResourceMeter label="Memory Utilization" value={server.memoryUtilization} />
        <ResourceMeter label="Disk Utilization" value={server.diskUtilization} />
      </div>

      {/* All 6 Required Individual Metric Charts */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-md border border-slate-200 p-3.5">
          <h4 className="mb-2 text-xs font-semibold text-slate-800">
            CPU Utilization ({dateRange})
          </h4>
          <TelemetryTimeSeriesChart
            data={telemetry}
            height={190}
            thresholdValue={85}
            series={[{ key: 'cpuUtilization', label: 'CPU %', color: '#2563eb', type: 'area' }]}
          />
        </div>

        <div className="rounded-md border border-slate-200 p-3.5">
          <h4 className="mb-2 text-xs font-semibold text-slate-800">
            Memory Utilization ({dateRange})
          </h4>
          <TelemetryTimeSeriesChart
            data={telemetry}
            height={190}
            thresholdValue={85}
            series={[{ key: 'memoryUtilization', label: 'Memory %', color: '#0f172a', type: 'area' }]}
          />
        </div>

        <div className="rounded-md border border-slate-200 p-3.5">
          <h4 className="mb-2 text-xs font-semibold text-slate-800">
            Disk Utilization ({dateRange})
          </h4>
          <TelemetryTimeSeriesChart
            data={telemetry}
            height={190}
            thresholdValue={85}
            series={[{ key: 'diskUtilization', label: 'Disk %', color: '#0ea5e9', type: 'area' }]}
          />
        </div>

        <div className="rounded-md border border-slate-200 p-3.5">
          <h4 className="mb-2 text-xs font-semibold text-slate-800">
            Network Traffic ({dateRange})
          </h4>
          <TelemetryTimeSeriesChart
            data={telemetry}
            height={190}
            yDomain={[0, 'auto']}
            yUnit=" Mbps"
            series={[
              { key: 'networkTrafficMbps', label: 'Network Mbps', color: '#0284c7', type: 'line' },
            ]}
          />
        </div>

        <div className="rounded-md border border-slate-200 p-3.5">
          <h4 className="mb-2 text-xs font-semibold text-slate-800">
            Response Time P95 ({dateRange})
          </h4>
          <TelemetryTimeSeriesChart
            data={telemetry}
            height={190}
            yDomain={[0, 'auto']}
            yUnit=" ms"
            thresholdValue={150}
            series={[
              { key: 'responseTimeMs', label: 'Latency ms', color: '#d97706', type: 'line' },
            ]}
          />
        </div>

        <div className="rounded-md border border-slate-200 p-3.5">
          <h4 className="mb-2 text-xs font-semibold text-slate-800">
            Error Rate ({dateRange})
          </h4>
          <TelemetryTimeSeriesChart
            data={telemetry}
            height={190}
            yDomain={[0, 'auto']}
            yUnit="%"
            thresholdValue={2}
            series={[
              { key: 'errorRatePct', label: 'Error Rate %', color: '#dc2626', type: 'line' },
            ]}
          />
        </div>
      </div>

      {/* Recent Server Events */}
      <div>
        <h4 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Recent Server Events — {server.hostname}
        </h4>
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-3 py-2 font-semibold">Timestamp</th>
                <th className="px-3 py-2 font-semibold">Event Type</th>
                <th className="px-3 py-2 font-semibold">Severity</th>
                <th className="px-3 py-2 font-semibold">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {events.map((evt) => (
                <tr key={evt.id}>
                  <td className="px-3 py-2 font-mono text-[11px] text-slate-600">{evt.timestamp}</td>
                  <td className="px-3 py-2 font-medium text-slate-800">{evt.eventType}</td>
                  <td className="px-3 py-2">
                    <StatusBadge variant={evt.severity} />
                  </td>
                  <td className="px-3 py-2 text-slate-600">{evt.message}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
