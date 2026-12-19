import { AlertTriangle, CheckCircle2, Filter, ShieldCheck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DistributionBarChart } from '../components/charts/DistributionBarChart';
import { TelemetryTimeSeriesChart } from '../components/charts/TelemetryTimeSeriesChart';
import { KpiCard } from '../components/ui/KpiCard';
import { PageHeader } from '../components/ui/PageHeader';
import { SectionCard } from '../components/ui/SectionCard';
import { EmptyState } from '../components/ui/StateViews';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useInfrastructure } from '../context/InfrastructureContext';

export function AnomalyDetectionPage() {
  const {
    dataset,
    selectedServerId,
    setSelectedServerId,
    dateRange,
    acknowledgedAnomalyIds,
    toggleAcknowledgeAnomaly,
  } = useInfrastructure();

  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [serverFilter, setServerFilter] = useState<string>('all');

  const filteredAnomalies = useMemo(() => {
    if (!dataset) return [];
    return dataset.anomalies.filter((item) => {
      if (severityFilter !== 'all' && item.severity !== severityFilter) return false;
      if (serverFilter !== 'all' && item.serverId !== serverFilter) return false;
      return true;
    });
  }, [dataset, severityFilter, serverFilter]);

  if (!dataset) return null;

  const activeServer =
    dataset.servers.find((s) => s.id === selectedServerId) ?? dataset.servers[0];
  const telemetry = dataset.serverTelemetryMap[activeServer.id]?.[dateRange] ?? [];

  const criticalCount = dataset.anomalies.filter((a) => a.severity === 'critical').length;
  const highCount = dataset.anomalies.filter((a) => a.severity === 'high').length;
  const mediumCount = dataset.anomalies.filter((a) => a.severity === 'medium').length;
  const openCount = dataset.anomalies.filter((a) => !acknowledgedAnomalyIds.has(a.id)).length;

  const bucketColors: Record<string, string> = {
    low: '#059669',
    medium: '#0ea5e9',
    high: '#d97706',
    critical: '#dc2626',
  };

  const scoreDistributionItems = dataset.anomalyScoreDistribution.map((b) => ({
    label: b.rangeLabel,
    count: b.count,
    color: bucketColors[b.severityBand],
  }));

  return (
    <div className="space-y-5">
      <PageHeader
        title="Anomaly Detection"
        description="Unsupervised Isolation Forest, rolling Z-score, and model residual signals flagging abnormal telemetry deviations."
        breadcrumbs={[
          { label: 'Workspace', to: '/' },
          { label: 'Anomaly Detection' },
        ]}
        actions={
          <select
            value={activeServer.id}
            onChange={(e) => setSelectedServerId(e.target.value)}
            aria-label="Select server for anomaly timeline"
            className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-600 focus:outline-none"
          >
            {dataset.servers.map((s) => (
              <option key={s.id} value={s.id}>
                {s.hostname} (score {s.anomalyScore.toFixed(2)})
              </option>
            ))}
          </select>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Total Anomalies"
          value={dataset.anomalies.length}
          subtitle={`${openCount} unacknowledged`}
          trend="3 detectors active"
          tone="blue"
          icon={AlertTriangle}
        />
        <KpiCard
          title="Critical Severity"
          value={criticalCount}
          subtitle="Score >= 0.78"
          trend="Immediate triage"
          tone="rose"
          icon={ShieldCheck}
        />
        <KpiCard
          title="High Severity"
          value={highCount}
          subtitle="Score 0.60 – 0.77"
          trend="Elevated watch"
          tone="amber"
          icon={Filter}
        />
        <KpiCard
          title="Medium Severity"
          value={mediumCount}
          subtitle="Score 0.50 – 0.59"
          trend="Early deviation"
          tone="neutral"
          icon={CheckCircle2}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <SectionCard
          title={`Anomaly Timeline — ${activeServer.hostname}`}
          subtitle={`Normalized anomaly score [0..1] over ${dateRange} window`}
          className="xl:col-span-2"
        >
          <TelemetryTimeSeriesChart
            data={telemetry}
            height={265}
            yDomain={[0, 1]}
            yUnit=""
            thresholdValue={0.7}
            thresholdLabel="Anomaly Alert Cutoff (0.70)"
            series={[
              { key: 'anomalyScore', label: 'Anomaly Score', color: '#dc2626', type: 'area' },
              { key: 'failureRiskScore', label: 'Failure Risk Score', color: '#2563eb', type: 'line' },
            ]}
          />
        </SectionCard>

        <SectionCard
          title="Anomaly Score Distribution"
          subtitle="Fleet node count across normalized anomaly score bands"
        >
          <DistributionBarChart
            items={scoreDistributionItems}
            height={265}
            valueLabel="Servers"
          />
        </SectionCard>
      </div>

      <SectionCard
        title="Detected Anomaly Table"
        subtitle="Filter by severity or server and acknowledge triaged deviations"
        action={
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              aria-label="Filter anomalies by severity"
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-700"
            >
              <option value="all">All Severities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
            </select>
            <select
              value={serverFilter}
              onChange={(e) => setServerFilter(e.target.value)}
              aria-label="Filter anomalies by server"
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-700"
            >
              <option value="all">All Servers</option>
              {dataset.servers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.hostname}
                </option>
              ))}
            </select>
          </div>
        }
      >
        {filteredAnomalies.length === 0 ? (
          <EmptyState
            title="No anomaly events match your filter"
            description="Adjust the severity or server filter to view detected events."
            actionLabel="Reset Anomaly Filters"
            onAction={() => {
              setSeverityFilter('all');
              setServerFilter('all');
            }}
          />
        ) : (
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-3.5 py-2.5 font-semibold">Server & Time</th>
                  <th className="px-3 py-2.5 font-semibold">Metric</th>
                  <th className="px-3 py-2.5 font-semibold">Observed vs Expected</th>
                  <th className="px-3 py-2.5 font-semibold">Score / Severity</th>
                  <th className="px-3 py-2.5 font-semibold">Detector</th>
                  <th className="px-3 py-2.5 font-semibold">Diagnostic Summary</th>
                  <th className="px-3.5 py-2.5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredAnomalies.map((item) => {
                  const isAcked = acknowledgedAnomalyIds.has(item.id);
                  return (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="px-3.5 py-2.5">
                        <button
                          type="button"
                          onClick={() => setSelectedServerId(item.serverId)}
                          className="font-semibold text-blue-700 hover:underline"
                        >
                          {item.hostname}
                        </button>
                        <div className="text-[11px] text-slate-500">{item.timestamp}</div>
                      </td>
                      <td className="px-3 py-2.5 font-medium text-slate-800">{item.metric}</td>
                      <td className="px-3 py-2.5 font-mono tabular-nums">
                        <span className="font-semibold text-slate-900">{item.observedValue}</span>
                        <div className="text-[11px] text-slate-500">Exp: {item.expectedRange}</div>
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-semibold tabular-nums text-slate-900">
                            {item.anomalyScore.toFixed(2)}
                          </span>
                          <StatusBadge variant={item.severity} />
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">{item.detector}</td>
                      <td className="max-w-xs px-3 py-2.5 text-slate-600">{item.summary}</td>
                      <td className="px-3.5 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => toggleAcknowledgeAnomaly(item.id)}
                          className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                            isAcked
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                              : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {isAcked ? 'Acknowledged' : 'Acknowledge'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>
    </div>
  );
}
