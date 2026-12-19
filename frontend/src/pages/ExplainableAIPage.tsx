import { AlertCircle, BrainCircuit, Layers, ShieldCheck, Sliders } from 'lucide-react';
import { ShapBarChart } from '../components/charts/ShapBarChart';
import { KpiCard } from '../components/ui/KpiCard';
import { PageHeader } from '../components/ui/PageHeader';
import { SectionCard } from '../components/ui/SectionCard';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useInfrastructure } from '../context/InfrastructureContext';

export function ExplainableAIPage() {
  const { dataset, selectedServerId, setSelectedServerId } = useInfrastructure();

  if (!dataset) return null;

  const activeServer =
    dataset.servers.find((s) => s.id === selectedServerId) ?? dataset.servers[0];
  const localExplanation = dataset.localShapByServer[activeServer.id];

  const topGlobal = dataset.globalShapFeatures[0];
  const topLocal = localExplanation.contributions[0];
  const positiveCount = localExplanation.contributions.filter((c) => c.shapValue >= 0).length;
  const negativeCount = localExplanation.contributions.filter((c) => c.shapValue < 0).length;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Explainable AI (SHAP)"
        description="Global feature importance and individual server SHAP feature contributions built on backward-looking engineered metrics."
        breadcrumbs={[
          { label: 'Workspace', to: '/' },
          { label: 'Explainable AI' },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <label htmlFor="shap-server-select" className="text-xs font-medium text-slate-600">
              Inspect Node:
            </label>
            <select
              id="shap-server-select"
              value={activeServer.id}
              onChange={(e) => setSelectedServerId(e.target.value)}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800"
            >
              {dataset.servers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.hostname} (Risk {(s.failureRiskScore * 100).toFixed(0)}%)
                </option>
              ))}
            </select>
          </div>
        }
      />

      {/* Explicit Causal Boundary Callout */}
      <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50/60 px-4 py-3 text-xs text-slate-800">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
        <p>
          <strong className="text-slate-900">Attribution Does Not Prove Causality:</strong> SHAP
          values quantify how much each backward-looking feature contributed to the model&apos;s
          predicted failure risk score relative to the baseline expectation. They reflect learned
          statistical associations rather than proven physical root cause.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Explainer Method"
          value="TreeSHAP"
          subtitle="Additive feature attribution"
          trend="XGBoost explainer (demo)"
          tone="blue"
          icon={BrainCircuit}
        />
        <KpiCard
          title="Top Global Feature"
          value={topGlobal.featureName}
          subtitle={topGlobal.displayName}
          trend={`Mean |SHAP| ${topGlobal.absImportance.toFixed(2)}`}
          tone="neutral"
          icon={Layers}
        />
        <KpiCard
          title="Top Local Contributor"
          value={topLocal.featureName}
          subtitle={`Node: ${activeServer.hostname}`}
          trend={`${topLocal.shapValue >= 0 ? '+' : ''}${topLocal.shapValue.toFixed(3)} contribution`}
          tone={topLocal.shapValue >= 0 ? 'rose' : 'emerald'}
          icon={Sliders}
        />
        <KpiCard
          title="Contribution Split"
          value={`+${positiveCount} / -${negativeCount}`}
          subtitle="Risk-increasing vs headroom"
          trend="Backward-only windows"
          tone="emerald"
          icon={ShieldCheck}
        />
      </div>

      {/* Individual Prediction Summary Card */}
      <SectionCard
        title={`Individual Prediction Summary — ${activeServer.hostname}`}
        subtitle="How baseline risk shifts to the node's predicted probability via positive and negative feature contributions"
        action={<StatusBadge variant={activeServer.riskLevel} />}
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
            <span className="text-[11px] font-medium uppercase text-slate-500">
              Model Base Value
            </span>
            <p className="mt-1 font-mono text-lg font-semibold text-slate-900">
              {(localExplanation.baseValue * 100).toFixed(0)}%
            </p>
            <span className="text-[11px] text-slate-500">Fleet prior expectation</span>
          </div>
          <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
            <span className="text-[11px] font-medium uppercase text-slate-500">
              Predicted Risk Score
            </span>
            <p className="mt-1 font-mono text-lg font-semibold text-blue-700">
              {(localExplanation.predictedRisk * 100).toFixed(0)}%
            </p>
            <span className="text-[11px] text-slate-500">Illustrative probability</span>
          </div>
          <div className="rounded-md border border-slate-200 bg-slate-50 p-3 md:col-span-2">
            <span className="text-[11px] font-medium uppercase text-slate-500">
              Plain-Language Explanation Summary
            </span>
            <p className="mt-1 text-xs leading-relaxed text-slate-700">
              For <strong>{activeServer.hostname}</strong>, the model&apos;s output is primarily
              shaped by <strong>{topLocal.displayName}</strong> ({topLocal.featureValue}), which
              shifts the risk score by{' '}
              <span className="font-mono font-semibold">
                {topLocal.shapValue >= 0 ? '+' : ''}
                {topLocal.shapValue.toFixed(3)}
              </span>
              . Suspected pattern: <em>{activeServer.predictedFailureMode}</em>.
            </p>
          </div>
        </div>
      </SectionCard>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <SectionCard
          title="Global SHAP Feature Importance (Mean |SHAP|)"
          subtitle="Average absolute contribution across the monitored server fleet"
        >
          <ShapBarChart
            features={dataset.globalShapFeatures}
            mode="absolute"
            height={310}
          />
        </SectionCard>

        <SectionCard
          title={`Positive & Negative Contributions — ${activeServer.hostname}`}
          subtitle="Red bars increase predicted failure risk; green bars offset risk via available headroom"
        >
          <ShapBarChart
            features={localExplanation.contributions}
            mode="signed"
            height={310}
          />
        </SectionCard>
      </div>

      <SectionCard
        title={`Top Contributing Metrics — ${activeServer.hostname}`}
        subtitle="Backward-looking window specifications, observed values, and signed model contributions"
      >
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-3.5 py-2.5 font-semibold">Feature Identifier</th>
                <th className="px-3 py-2.5 font-semibold">Metric Description</th>
                <th className="px-3 py-2.5 font-semibold">Backward Window</th>
                <th className="px-3 py-2.5 font-semibold">Observed Value</th>
                <th className="px-3 py-2.5 font-semibold">SHAP Contribution</th>
                <th className="px-3.5 py-2.5 font-semibold">Direction</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {localExplanation.contributions.map((feat) => (
                <tr key={feat.featureName} className="hover:bg-slate-50">
                  <td className="px-3.5 py-2.5 font-mono font-medium text-slate-900">
                    {feat.featureName}
                  </td>
                  <td className="px-3 py-2.5 text-slate-700">{feat.displayName}</td>
                  <td className="px-3 py-2.5 text-slate-600">{feat.windowType}</td>
                  <td className="px-3 py-2.5 font-mono tabular-nums text-slate-800">
                    {feat.featureValue}
                  </td>
                  <td
                    className={`px-3 py-2.5 font-mono font-semibold tabular-nums ${
                      feat.shapValue >= 0 ? 'text-rose-700' : 'text-emerald-700'
                    }`}
                  >
                    {feat.shapValue >= 0 ? '+' : ''}
                    {feat.shapValue.toFixed(3)}
                  </td>
                  <td className="px-3.5 py-2.5">
                    <StatusBadge
                      variant={feat.direction === 'increases_risk' ? 'warning' : 'healthy'}
                      label={
                        feat.direction === 'increases_risk'
                          ? 'Positive (+Risk)'
                          : 'Negative (-Risk)'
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
