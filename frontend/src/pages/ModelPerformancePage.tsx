import { Award, CheckSquare, Gauge, Info, Timer } from 'lucide-react';
import { ComparisonLineChart } from '../components/charts/ComparisonLineChart';
import { KpiCard } from '../components/ui/KpiCard';
import { PageHeader } from '../components/ui/PageHeader';
import { SectionCard } from '../components/ui/SectionCard';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useInfrastructure } from '../context/InfrastructureContext';

export function ModelPerformancePage() {
  const { dataset } = useInfrastructure();

  if (!dataset) return null;

  const primary =
    dataset.modelEvaluations.find((m) => m.isPrimary) ?? dataset.modelEvaluations[0];
  const cm = dataset.confusionMatrix;
  const totalPreds =
    cm.truePositive + cm.falsePositive + cm.trueNegative + cm.falseNegative;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Model Performance"
        description="Illustrative classification and forecasting evaluation benchmarks across candidate models."
        breadcrumbs={[
          { label: 'Workspace', to: '/' },
          { label: 'Model Performance' },
        ]}
      />

      {/* Explicit Illustrative Benchmark Notice */}
      <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-slate-800">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
        <p>
          <strong className="text-slate-900">Illustrative Demo Metrics Only:</strong> All
          precision, recall, F1, ROC-AUC, PR-AUC, MAE, RMSE, and confusion matrix values shown on
          this page are placeholder demonstration scores until the Python ML experiments are
          executed.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <KpiCard
          title="Precision (Demo)"
          value={`${(primary.precision * 100).toFixed(1)}%`}
          subtitle={primary.modelName}
          tone="blue"
          icon={CheckSquare}
        />
        <KpiCard
          title="Recall (Demo)"
          value={`${(primary.recall * 100).toFixed(1)}%`}
          subtitle="Failure sensitivity"
          tone="blue"
          icon={Timer}
        />
        <KpiCard
          title="F1-Score (Demo)"
          value={primary.f1Score.toFixed(3)}
          subtitle={`Brier ${primary.brierScore.toFixed(3)}`}
          tone="neutral"
          icon={Gauge}
        />
        <KpiCard
          title="ROC-AUC (Demo)"
          value={primary.rocAuc.toFixed(3)}
          subtitle="90d Time-Split CV"
          tone="emerald"
          icon={Award}
        />
        <KpiCard
          title="PR-AUC (Demo)"
          value={primary.prAuc.toFixed(3)}
          subtitle="Imbalanced failure metric"
          tone="emerald"
          icon={Award}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <SectionCard
          title="ROC Curve Comparison (Illustrative)"
          subtitle="True Positive Rate vs False Positive Rate across candidate classifiers"
        >
          <ComparisonLineChart
            data={dataset.rocCurve as unknown as Record<string, number>[]}
            xKey="fpr"
            lines={[
              { key: 'xgboost', label: 'XGBoost (0.934 demo)', color: '#2563eb' },
              { key: 'randomForest', label: 'Random Forest (0.902 demo)', color: '#0f172a' },
              {
                key: 'logisticRegression',
                label: 'Logistic Regression (0.831 demo)',
                color: '#94a3b8',
                dashed: true,
              },
            ]}
          />
        </SectionCard>

        <SectionCard
          title="Probability Calibration Curve (Illustrative)"
          subtitle="Observed failure frequency vs predicted failure probability"
        >
          <ComparisonLineChart
            data={dataset.calibrationCurve as unknown as Record<string, number>[]}
            xKey="predictedProb"
            lines={[
              { key: 'observedFreq', label: 'XGBoost Observed Frequency', color: '#2563eb' },
              { key: 'ideal', label: 'Ideal Calibration (y = x)', color: '#64748b', dashed: true },
            ]}
          />
        </SectionCard>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <SectionCard
          title="Classification Model Comparison (Illustrative)"
          subtitle="Candidate failure classifiers benchmarked on time-ordered splits"
          className="xl:col-span-2"
        >
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-3.5 py-2.5 font-semibold">Model</th>
                  <th className="px-3 py-2.5 font-semibold">Precision</th>
                  <th className="px-3 py-2.5 font-semibold">Recall</th>
                  <th className="px-3 py-2.5 font-semibold">F1</th>
                  <th className="px-3 py-2.5 font-semibold">ROC-AUC</th>
                  <th className="px-3.5 py-2.5 font-semibold">PR-AUC</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {dataset.modelEvaluations.map((model) => (
                  <tr key={model.modelId} className={model.isPrimary ? 'bg-blue-50/50' : ''}>
                    <td className="px-3.5 py-2.5">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-900">{model.modelName}</span>
                        {model.isPrimary && <StatusBadge variant="info" label="Primary Candidate" />}
                      </div>
                      <div className="text-[11px] text-slate-500">{model.modelFamily}</div>
                    </td>
                    <td className="px-3 py-2.5 font-mono tabular-nums text-slate-800">
                      {(model.precision * 100).toFixed(1)}%
                    </td>
                    <td className="px-3 py-2.5 font-mono tabular-nums text-slate-800">
                      {(model.recall * 100).toFixed(1)}%
                    </td>
                    <td className="px-3 py-2.5 font-mono tabular-nums text-slate-800">
                      {model.f1Score.toFixed(3)}
                    </td>
                    <td className="px-3 py-2.5 font-mono font-semibold tabular-nums text-slate-900">
                      {model.rocAuc.toFixed(3)}
                    </td>
                    <td className="px-3.5 py-2.5 font-mono font-semibold tabular-nums text-slate-900">
                      {model.prAuc.toFixed(3)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>

        <SectionCard
          title="Confusion Matrix (Illustrative)"
          subtitle={`${cm.modelName} · n=${totalPreds}`}
        >
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-4">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800">
                True Positive
              </span>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-900">
                {cm.truePositive}
              </p>
              <span className="text-[11px] text-emerald-700">Predicted Fail / Actual Fail</span>
            </div>
            <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-4">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-800">
                False Positive
              </span>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-amber-900">
                {cm.falsePositive}
              </p>
              <span className="text-[11px] text-amber-700">False Alert</span>
            </div>
            <div className="rounded-lg border border-rose-200 bg-rose-50/70 p-4">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-rose-800">
                False Negative
              </span>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-rose-900">
                {cm.falseNegative}
              </p>
              <span className="text-[11px] text-rose-700">Missed Failure</span>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                True Negative
              </span>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900">
                {cm.trueNegative}
              </p>
              <span className="text-[11px] text-slate-500">Correct Healthy</span>
            </div>
          </div>
        </SectionCard>
      </div>

      {/* Forecast Error Metrics (MAE & RMSE) + Experiment Evaluation History */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <SectionCard
          title="Forecast Error Metrics (MAE & RMSE — Illustrative)"
          subtitle="Resource utilization regression accuracy across 14-day rolling validation"
        >
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-3.5 py-2.5 font-semibold">Target Metric</th>
                  <th className="px-3 py-2.5 font-semibold">Forecasting Model</th>
                  <th className="px-3 py-2.5 font-semibold">MAE</th>
                  <th className="px-3 py-2.5 font-semibold">RMSE</th>
                  <th className="px-3.5 py-2.5 font-semibold">MAPE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {dataset.forecastEvaluations.map((item) => (
                  <tr key={item.targetMetric}>
                    <td className="px-3.5 py-2.5 font-semibold text-slate-900">
                      {item.targetMetric}
                    </td>
                    <td className="px-3 py-2.5 text-slate-700">{item.modelName}</td>
                    <td className="px-3 py-2.5 font-mono tabular-nums text-slate-900">
                      {item.maePct.toFixed(2)}%
                    </td>
                    <td className="px-3 py-2.5 font-mono tabular-nums text-slate-900">
                      {item.rmsePct.toFixed(2)}%
                    </td>
                    <td className="px-3.5 py-2.5 font-mono tabular-nums text-slate-700">
                      {item.mapePct.toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>

        <SectionCard
          title="Experiment Evaluation History (Demo Log)"
          subtitle="Recorded and planned validation runs"
        >
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-3.5 py-2.5 font-semibold">Run / Version</th>
                  <th className="px-3 py-2.5 font-semibold">Model</th>
                  <th className="px-3 py-2.5 font-semibold">PR-AUC / ROC-AUC</th>
                  <th className="px-3.5 py-2.5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {dataset.experiments.map((exp) => (
                  <tr key={exp.runId}>
                    <td className="px-3.5 py-2.5">
                      <div className="font-mono font-semibold text-slate-900">{exp.runId}</div>
                      <div className="text-[11px] text-slate-500">{exp.modelVersion}</div>
                    </td>
                    <td className="px-3 py-2.5 text-slate-800">{exp.modelName}</td>
                    <td className="px-3 py-2.5 font-mono tabular-nums text-slate-800">
                      {exp.status === 'planned'
                        ? 'Pending'
                        : `${exp.prAuc.toFixed(3)} / ${exp.rocAuc.toFixed(3)}`}
                    </td>
                    <td className="px-3.5 py-2.5">
                      <StatusBadge
                        variant={exp.status === 'planned' ? 'info' : 'neutral'}
                        label={
                          exp.status === 'planned'
                            ? 'Planned'
                            : exp.status === 'completed_demo'
                              ? 'Demo Complete'
                              : 'Demo Baseline'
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
    </div>
  );
}
