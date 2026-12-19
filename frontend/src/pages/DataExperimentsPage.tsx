import {
  CheckCircle2,
  Clock,
  Database,
  FileSpreadsheet,
  FlaskConical,
  RefreshCw,
  Server,
} from 'lucide-react';
import { useState } from 'react';
import { KpiCard } from '../components/ui/KpiCard';
import { PageHeader } from '../components/ui/PageHeader';
import { SectionCard } from '../components/ui/SectionCard';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useInfrastructure } from '../context/InfrastructureContext';
import { formatCompactNumber } from '../lib/formatters';

export function DataExperimentsPage() {
  const { dataset, refreshData } = useInfrastructure();
  const [selectedTable, setSelectedTable] = useState<string>('servers');

  if (!dataset) return null;

  const activeSchema =
    dataset.schemaTables.find((t) => t.tableName === selectedTable) ?? dataset.schemaTables[0];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Data & Experiments"
        description="Simulated dataset specifications, planned failure injection scenarios, data quality checks, schema definitions, and experiment status."
        breadcrumbs={[
          { label: 'Workspace', to: '/' },
          { label: 'Data & Experiments' },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void refreshData(false)}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Test Loading State
            </button>
            <button
              type="button"
              onClick={() => void refreshData(true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-800 hover:bg-rose-100"
            >
              Test Error State
            </button>
          </div>
        }
      />

      {/* Dataset Overview KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Simulated Servers"
          value={dataset.datasetOverview.simulatedServers}
          subtitle="6 service roles · 3 regions"
          trend="Demo fleet"
          tone="blue"
          icon={Server}
        />
        <KpiCard
          title="Telemetry Records"
          value={formatCompactNumber(dataset.datasetOverview.telemetryRecords)}
          subtitle={dataset.datasetOverview.timeRangeLabel}
          trend="Demo volume"
          tone="neutral"
          icon={FileSpreadsheet}
        />
        <KpiCard
          title="Sampling Interval"
          value="5 Minutes"
          subtitle={dataset.datasetOverview.samplingInterval}
          trend="UTC aligned"
          tone="blue"
          icon={Clock}
        />
        <KpiCard
          title="Planned Scenarios"
          value={dataset.plannedScenarios.length}
          subtitle="Not yet executed"
          trend="Backend phase next"
          tone="amber"
          icon={FlaskConical}
        />
      </div>

      {/* Four Planned Failure Scenarios */}
      <SectionCard
        title="Planned Failure Scenario Configuration (Not Yet Executed)"
        subtitle="Four synthetic failure modes defined for the Python simulation pipeline — none of these experiments have been run yet"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {dataset.plannedScenarios.map((scenario, idx) => (
            <div
              key={scenario.id}
              className="rounded-lg border border-slate-200 bg-slate-50/60 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900">
                  {idx + 1}. {scenario.name}
                </h3>
                <StatusBadge variant="info" label={scenario.executionStatus} />
              </div>
              <p className="mt-2 text-xs text-slate-700">{scenario.injectionProfile}</p>
              <div className="mt-3 space-y-1 border-t border-slate-200/80 pt-2.5 text-[11px] text-slate-600">
                <div>
                  <span className="font-semibold text-slate-700">Target Metrics:</span>{' '}
                  <span className="font-mono">{scenario.targetMetrics}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-700">Expected Lead Signal:</span>{' '}
                  <span className="font-mono">{scenario.expectedLeadSignal}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Dataset Quality Indicators & Power BI Boundary */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <SectionCard
          title="Dataset Quality Indicators"
          subtitle="Structural and anti-leakage checks enforced across the data model"
        >
          <div className="space-y-2.5">
            {dataset.datasetQuality.map((q) => (
              <div
                key={q.checkName}
                className="flex items-start justify-between gap-3 rounded-md border border-slate-200 bg-white p-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <CheckCircle2
                      className={`h-4 w-4 shrink-0 ${
                        q.status === 'passed' ? 'text-emerald-600' : 'text-blue-600'
                      }`}
                    />
                    <span className="text-xs font-semibold text-slate-900">{q.checkName}</span>
                  </div>
                  <p className="mt-1 pl-6 text-xs text-slate-600">{q.notes}</p>
                </div>
                <StatusBadge
                  variant={q.status === 'passed' ? 'healthy' : 'info'}
                  label={q.valueLabel}
                />
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          title="Deliverable Boundary — Power BI Desktop & Python Pipeline"
          subtitle="Clear separation between the primary academic BI deliverable and supporting prototype"
        >
          <div className="space-y-3 text-xs">
            <div className="rounded-md border border-blue-200 bg-blue-50/50 p-3.5">
              <p className="font-semibold text-blue-950">Power BI Desktop (Primary Deliverable)</p>
              <p className="mt-1 leading-relaxed text-slate-700">
                Power BI Desktop remains the primary analytics deliverable (4 planned pages:
                Infrastructure Overview, Server Monitoring, Predictive Analytics, Explainable AI)
                connected to PostgreSQL / CSV tables.
              </p>
            </div>
            <div className="rounded-md border border-slate-200 bg-slate-50/70 p-3.5">
              <p className="font-semibold text-slate-900">React Application (Supporting Prototype)</p>
              <p className="mt-1 leading-relaxed text-slate-600">
                This frontend is a supporting interactive application prototype backed by isolated
                service interfaces (`src/services/apiServices.ts`) ready for future backend API
                integration.
              </p>
            </div>
            <div className="rounded-md border border-slate-200 bg-slate-50/70 p-3.5">
              <p className="font-semibold text-slate-900">Anti-Leakage Engineering Policy</p>
              <p className="mt-1 leading-relaxed text-slate-600">
                {dataset.datasetOverview.leakagePolicy}.
              </p>
            </div>
          </div>
        </SectionCard>
      </div>

      {/* Canonical Schema Explorer */}
      <SectionCard
        title="Canonical Table Schema Explorer"
        subtitle="Exact relational schemas shared between Python pipeline, PostgreSQL, and Power BI semantic model"
        action={
          <div className="flex flex-wrap gap-1.5">
            {dataset.schemaTables.map((t) => (
              <button
                key={t.tableName}
                type="button"
                onClick={() => setSelectedTable(t.tableName)}
                className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 font-mono text-xs font-medium transition-colors ${
                  activeSchema.tableName === t.tableName
                    ? 'border-blue-600 bg-blue-50 text-blue-800'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Database className="h-3 w-3" />
                {t.tableName}
              </button>
            ))}
          </div>
        }
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs">
          <div>
            <span className="font-mono font-semibold text-slate-900">{activeSchema.tableName}</span>{' '}
            <span className="text-slate-600">— {activeSchema.description}</span>
          </div>
          <div className="flex items-center gap-3 font-mono text-[11px] text-slate-600">
            <span>Grain: {activeSchema.grain}</span>
            <span>PK: {activeSchema.primaryKey}</span>
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-3.5 py-2.5 font-semibold">Column Name</th>
                <th className="px-3 py-2.5 font-semibold">SQL / Data Type</th>
                <th className="px-3.5 py-2.5 font-semibold">Description & Constraints</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {activeSchema.columns.map((col) => (
                <tr key={col.name} className="hover:bg-slate-50">
                  <td className="px-3.5 py-2 font-mono font-semibold text-slate-900">{col.name}</td>
                  <td className="px-3 py-2 font-mono text-blue-700">{col.type}</td>
                  <td className="px-3.5 py-2 text-slate-600">{col.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Experiment History & Model Versions */}
      <SectionCard
        title="Experiment History & Model Versions"
        subtitle="Tracks illustrative demo benchmarks alongside planned backend experiment runs"
      >
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-3.5 py-2.5 font-semibold">Run ID & Timestamp</th>
                <th className="px-3 py-2.5 font-semibold">Model & Version</th>
                <th className="px-3 py-2.5 font-semibold">Backward Window Spec</th>
                <th className="px-3 py-2.5 font-semibold">Status</th>
                <th className="px-3 py-2.5 font-semibold">PR-AUC / ROC-AUC</th>
                <th className="px-3.5 py-2.5 font-semibold">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {dataset.experiments.map((exp) => (
                <tr key={exp.runId} className="hover:bg-slate-50">
                  <td className="px-3.5 py-2.5">
                    <div className="font-mono font-semibold text-slate-900">{exp.runId}</div>
                    <div className="text-[11px] text-slate-500">{exp.timestamp}</div>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="font-medium text-slate-800">{exp.modelName}</div>
                    <div className="font-mono text-[11px] text-slate-500">
                      {exp.modelVersion} · {exp.featureSetVersion}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">{exp.backwardWindowSpec}</td>
                  <td className="px-3 py-2.5">
                    <StatusBadge
                      variant={exp.status === 'planned' ? 'info' : 'neutral'}
                      label={
                        exp.status === 'planned'
                          ? 'Planned (Not Executed)'
                          : exp.status === 'completed_demo'
                            ? 'Demo Benchmark'
                            : 'Demo Baseline'
                      }
                    />
                  </td>
                  <td className="px-3 py-2.5 font-mono tabular-nums text-slate-900">
                    {exp.status === 'planned'
                      ? 'Pending'
                      : `${exp.prAuc.toFixed(3)} / ${exp.rocAuc.toFixed(3)}`}
                  </td>
                  <td className="max-w-xs px-3.5 py-2.5 text-slate-600">{exp.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}
