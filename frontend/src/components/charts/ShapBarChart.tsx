import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ShapFeatureContribution } from '../../types/infrastructure';
import { EmptyState } from '../ui/StateViews';

interface ShapBarChartProps {
  features: ShapFeatureContribution[];
  mode: 'signed' | 'absolute';
  height?: number;
}

export function ShapBarChart({ features, mode, height = 290 }: ShapBarChartProps) {
  if (!features.length) {
    return (
      <EmptyState
        title="No SHAP feature attributions"
        description="Select a server to inspect feature-level risk contributions."
      />
    );
  }

  const chartData = features.map((f) => ({
    name: f.displayName,
    value: mode === 'signed' ? f.shapValue : f.absImportance,
    rawFeature: f.featureName,
    featureValue: f.featureValue,
    windowType: f.windowType,
  }));

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ top: 6, right: 20, left: 20, bottom: 4 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
          <XAxis
            type="number"
            tick={{ fontSize: 11, fill: '#64748b' }}
            tickLine={false}
            axisLine={{ stroke: '#cbd5e1' }}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={170}
            tick={{ fontSize: 11, fill: '#334155' }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#ffffff',
              borderColor: '#e2e8f0',
              borderRadius: '8px',
              fontSize: '12px',
              boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
            }}
          />
          {mode === 'signed' && <ReferenceLine x={0} stroke="#475569" strokeWidth={1} />}
          <Bar dataKey="value" name={mode === 'signed' ? 'SHAP Impact' : 'Mean |SHAP|'} radius={[0, 4, 4, 0]}>
            {chartData.map((entry) => (
              <Cell
                key={entry.rawFeature}
                fill={
                  mode === 'absolute'
                    ? '#2563eb'
                    : entry.value >= 0
                      ? '#dc2626'
                      : '#059669'
                }
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
