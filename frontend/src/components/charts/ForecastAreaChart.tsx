import {
  Area,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ForecastPoint } from '../../types/infrastructure';
import { EmptyState } from '../ui/StateViews';

interface ForecastAreaChartProps {
  data: ForecastPoint[];
  metricLabel: string;
  height?: number;
}

export function ForecastAreaChart({
  data,
  metricLabel,
  height = 300,
}: ForecastAreaChartProps) {
  if (!data.length) {
    return (
      <EmptyState
        title="No forecast data available"
        description="Select a server with active telemetry history to view resource projections."
      />
    );
  }

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 10, right: 12, left: -8, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis
            dataKey="dateLabel"
            tick={{ fontSize: 11, fill: '#64748b' }}
            tickLine={false}
            axisLine={{ stroke: '#cbd5e1' }}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fontSize: 11, fill: '#64748b' }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `${v}%`}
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
          <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
          <ReferenceLine
            y={90}
            stroke="#dc2626"
            strokeDasharray="4 4"
            label={{
              value: 'Capacity Threshold (90%)',
              position: 'insideTopRight',
              fill: '#dc2626',
              fontSize: 11,
            }}
          />
          <ReferenceLine
            x="D0"
            stroke="#64748b"
            strokeDasharray="3 3"
            label={{
              value: 'Forecast Origin',
              position: 'insideTopLeft',
              fill: '#475569',
              fontSize: 11,
            }}
          />
          <Area
            type="monotone"
            dataKey="upperBound"
            name="Upper 90% Band"
            stroke="none"
            fill="#93c5fd"
            fillOpacity={0.25}
            dot={false}
          />
          <Area
            type="monotone"
            dataKey="lowerBound"
            name="Lower 90% Band"
            stroke="none"
            fill="#ffffff"
            fillOpacity={0.9}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="actual"
            name={`Observed ${metricLabel}`}
            stroke="#0f172a"
            strokeWidth={2.2}
            dot={{ r: 2.5 }}
            connectNulls={false}
          />
          <Line
            type="monotone"
            dataKey="forecast"
            name={`Projected ${metricLabel}`}
            stroke="#2563eb"
            strokeWidth={2.2}
            strokeDasharray="5 4"
            dot={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
