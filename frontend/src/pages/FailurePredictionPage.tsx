import { Clock, Info, ShieldAlert, SlidersHorizontal, Wrench } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { TelemetryTimeSeriesChart } from '../components/charts/TelemetryTimeSeriesChart';
import { KpiCard } from '../components/ui/KpiCard';
import { PageHeader } from '../components/ui/PageHeader';
import { SectionCard } from '../components/ui/SectionCard';
import { EmptyState } from '../components/ui/StateViews';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useInfrastructure } from '../context/InfrastructureContext';

export function FailurePredictionPage() {
  const {
    dataset,
    selectedRegion,
    selectedServerId,
    setSelectedServerId,
    dateRange,
  } = useInfrastructure();

  const [riskThresholdPct, setRiskThresholdPct] = useState<number>(30);

  const filteredPredictions = useMemo(() => {
    if (!dataset) return [];
    return dataset.failurePredictions.filter((p) => {
      if (selectedRegion !== 'all' && p.region !== selectedRegion) return false;
      return p.failureRiskScore * 100 >= riskThresholdPct;
    });
  }, [dataset, selectedRegion, riskThresholdPct]);

  if (!dataset) return null;

  const criticalCount = filteredPredictions.filter((p) => p.riskLevel === 'critical').length;
  const highCount = filteredPredictions.filter((p) => p.riskLevel === 'high').length;
  const avgConfidence =
    filteredPredictions.reduce((sum, p) => sum + p.confidencePct, 0) /
    Math.max(1, filteredPredictions.length);
  const shortestLead = filteredPredictions.reduce<number | null>((min, p) => {
    if (p.riskLevel === 'low') return min;
    if (min === null) return p.horizonHours;
    return Math.min(min, p.horizonHours);
  }, null);

  const activeServer =
    dataset.servers.find((s) => s.id === selectedServerId) ?? dataset.servers[0];
  const activePrediction =
    dataset.failurePredictions.find((p) => p.serverId === activeServer.id) ??
    dataset.failurePredictions[0];
  const telemetry = dataset.serverTelemetryMap[activeServer.id]?.[dateRange] ?? [];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Failure Prediction"
        description="Illustrative short-horizon failure probability ranking, risk classification, prediction history, and preventive mitigation guidance."
        breadcrumbs={[
          { label: 'Workspace', to: '/' },
          { label: 'Failure Prediction' },
        ]}
        actions={
          <Link
            to="/explainability"
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Inspect SHAP Contributions
          </Link>
        }
      />

      {/* Methodological Distinction Notice */}
      <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-white px-4 py-3 text-xs text-slate-700 shadow-xs">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
        <p>
          <strong className="text-slate-900">Probability vs. Deterministic Failure:</strong> A
          predicted failure probability score (e.g., 86%) estimates relative likelihood within the
          forecast horizon based on historical telemetry patterns—it does <strong>not</strong>{' '}
          guarantee an outage will occur.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Flagged Nodes"
          value={filteredPredictions.length}
          subtitle={`Risk >= ${riskThresholdPct}% cutoff`}
          trend={`${criticalCount} critical · ${highCount} high`}
          tone={criticalCount > 0 ? 'rose' : 'amber'}
          icon={ShieldAlert}
        />
        <KpiCard
          title="Prediction Horizon"
          value={shortestLead !== null ? `${shortestLead}h – 72h` : '72h'}
          subtitle="Earliest elevated window"
          trend="Backward-feature model"
          tone="amber"
          icon={Clock}
        />
        <KpiCard
          title="Mean Score Confidence"
          value={`${avgConfidence.toFixed(1)}%`}
          subtitle="Calibrated probability interval"
          trend="xgb-v2.4-demo"
          tone="blue"
          icon={SlidersHorizontal}
        />
        <KpiCard
          title="Preventive Playbooks"
          value={filteredPredictions.filter((p) => p.riskLevel !== 'low').length}
          subtitle="Mapped by failure mode"
          trend="Advisory recommendations"
          tone="neutral"
          icon={Wrench}
        />
      </div>

      {/* Risk Trend Chart + Individual Prediction Details */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <SectionCard
          title={`Risk Trend Chart — ${activeServer.hostname}`}
          subtitle={`Illustrative failure probability progression over ${dateRange}`}
          className="xl:col-span-2"
          action={
            <select
              value={activeServer.id}
              onChange={(e) => setSelectedServerId(e.target.value)}
              aria-label="Select server for risk trend"
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700"
            >
              {dataset.servers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.hostname} ({(s.failureRiskScore * 100).toFixed(0)}%)
                </option>
              ))}
            </select>
          }
        >
          <TelemetryTimeSeriesChart
            data={telemetry}
            height={265}
            yDomain={[0, 1]}
            yUnit=""
            thresholdValue={riskThresholdPct / 100}
            thresholdLabel={`Cutoff (${(riskThresholdPct / 100).toFixed(2)})`}
            series={[
              { key: 'failureRiskScore', label: 'Failure Probability', color: '#2563eb', type: 'area' },
              { key: 'anomalyScore', label: 'Anomaly Score', color: '#d97706', type: 'line', dashed: true },
            ]}
          />
        </SectionCard>

        <SectionCard
          title="Individual Prediction Details"
          subtitle="Selected server breakdown (demo)"
          action={<StatusBadge variant={activePrediction.riskLevel} />}
        >
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Server</span>
              <span className="font-semibold text-slate-900">{activePrediction.hostname}</span>
            </div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Estimated Probability</span>
              <span className="font-mono text-sm font-bold text-slate-900">
                {(activePrediction.failureRiskScore * 100).toFixed(0)}% (Conf. {activePrediction.confidencePct}%)
              </span>
            </div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Prediction Horizon</span>
              <span className="font-mono text-slate-800">{activePrediction.horizonHours} hours</span>
            </div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Top Driver</span>
              <span className="font-mono text-[11px] text-blue-700">{activePrediction.topDriver}</span>
            </div>
            <div>
              <span className="block text-slate-500">Likely Failure Mode</span>
              <span className="mt-0.5 block font-medium text-slate-900">
                {activePrediction.predictedMode}
              </span>
            </div>
            <div className="rounded-md border border-slate-200 bg-slate-50 p-2.5 text-slate-700">
              <span className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Suggested Preventive Action
              </span>
              <p className="mt-1 leading-relaxed">{activePrediction.recommendedAction}</p>
            </div>
          </div>
        </SectionCard>
      </div>

      {/* High-Risk Ranking Table */}
      <SectionCard
        title="High-Risk Server Ranking"
        subtitle="Adjust the risk cutoff slider to filter servers; click any row to inspect prediction details above"
        action={
          <div className="flex items-center gap-3">
            <label htmlFor="risk-threshold-slider" className="text-xs font-medium text-slate-600">
              Min Probability: <strong className="font-mono text-slate-900">{riskThresholdPct}%</strong>
            </label>
            <input
              id="risk-threshold-slider"
              type="range"
              min={0}
              max={85}
              step={5}
              value={riskThresholdPct}
              onChange={(e) => setRiskThresholdPct(Number(e.target.value))}
              className="w-32 accent-blue-600"
            />
          </div>
        }
      >
        {filteredPredictions.length === 0 ? (
          <EmptyState
            title="No servers exceed this probability threshold"
            description="Lower the minimum probability slider to inspect moderate or low-risk nodes."
            actionLabel="Show All Servers (0%)"
            onAction={() => setRiskThresholdPct(0)}
          />
        ) : (
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-3.5 py-2.5 font-semibold">Server</th>
                  <th className="px-3 py-2.5 font-semibold">Risk Probability</th>
                  <th className="px-3 py-2.5 font-semibold">Horizon</th>
                  <th className="px-3 py-2.5 font-semibold">Predicted Mode</th>
                  <th className="px-3 py-2.5 font-semibold">Primary SHAP Driver</th>
                  <th className="px-3.5 py-2.5 font-semibold">Recommended Mitigation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredPredictions.map((pred) => (
                  <tr
                    key={pred.serverId}
                    onClick={() => setSelectedServerId(pred.serverId)}
                    className={`cursor-pointer transition-colors ${
                      pred.serverId === activeServer.id ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="px-3.5 py-2.5">
                      <div className="font-semibold text-slate-900">{pred.hostname}</div>
                      <div className="text-[11px] text-slate-500">
                        {pred.role} · {pred.region}
                      </div>
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold tabular-nums text-slate-900">
                          {(pred.failureRiskScore * 100).toFixed(0)}%
                        </span>
                        <StatusBadge variant={pred.riskLevel} />
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500">
                        Conf: {pred.confidencePct}%
                      </div>
                    </td>
                    <td className="px-3 py-2.5 font-mono tabular-nums text-slate-800">
                      {pred.horizonHours}h
                    </td>
                    <td className="px-3 py-2.5 font-medium text-slate-800">
                      {pred.predictedMode}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-slate-700">
                      {pred.topDriver}
                    </td>
                    <td className="max-w-sm px-3.5 py-2.5 text-slate-600">
                      {pred.recommendedAction}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      {/* Prediction History */}
      <SectionCard
        title="Prediction History"
        subtitle="Recent batch scoring snapshots across monitored servers (illustrative demo log)"
      >
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-3.5 py-2.5 font-semibold">Scored At</th>
                <th className="px-3 py-2.5 font-semibold">Server</th>
                <th className="px-3 py-2.5 font-semibold">Failure Probability</th>
                <th className="px-3 py-2.5 font-semibold">Horizon</th>
                <th className="px-3 py-2.5 font-semibold">Predicted Mode</th>
                <th className="px-3.5 py-2.5 font-semibold">Model Version</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {dataset.predictionHistory.map((entry) => (
                <tr key={entry.id} className="hover:bg-slate-50">
                  <td className="px-3.5 py-2 font-mono text-[11px] text-slate-600">
                    {entry.scoredAt}
                  </td>
                  <td className="px-3 py-2 font-semibold text-slate-900">{entry.hostname}</td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-semibold text-slate-900">
                        {(entry.failureProbability * 100).toFixed(0)}%
                      </span>
                      <StatusBadge variant={entry.riskLevel} />
                    </div>
                  </td>
                  <td className="px-3 py-2 font-mono text-slate-700">{entry.horizonHours}h</td>
                  <td className="px-3 py-2 text-slate-700">{entry.predictedMode}</td>
                  <td className="px-3.5 py-2 font-mono text-[11px] text-slate-500">
                    {entry.modelVersion}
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
