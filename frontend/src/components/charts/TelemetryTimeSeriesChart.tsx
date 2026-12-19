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
import type { TelemetryPoint } from '../../types/infrastructure';
import { EmptyState } from '../ui/StateViews';

export interface SeriesConfig {
  key: keyof TelemetryPoint;
  label: string;
  color: string;
  unit?: string;
  type?: 'line' | 'area';
  dashed?: boolean;
}

interface TelemetryTimeSeriesChartProps {
  data: TelemetryPoint[];
  series: SeriesConfig[];
  height?: number;
  yDomain?: [number | 'auto', number | 'auto'];
  yUnit?: string;
  thresholdValue?: number;
  thresholdLabel?: string;
}

export function TelemetryTimeSeriesChart({
  data,
  series,
  height = 280,
  yDomain = [0, 100],
  yUnit = '%',
  thresholdValue,
  thresholdLabel,
}: TelemetryTimeSeriesChartProps) {
  if (!data.length) {
    return (
      <EmptyState
        title="No telemetry points available"
        description="Adjust the selected server or time window to inspect telemetry trends."
      />
    );
  }

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 10, right: 12, left: -8, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: '#64748b' }}
            tickLine={false}
            axisLine={{ stroke: '#cbd5e1' }}
            minTickGap={20}
          />
          <YAxis
            domain={yDomain}
            tick={{ fontSize: 11, fill: '#64748b' }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `${v}${yUnit}`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#ffffff',
              borderColor: '#e2e8f0',
              borderRadius: '8px',
              fontSize: '12px',
              boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
            }}
            labelStyle={{ color: '#0f172a', fontWeight: 600, marginBottom: '4px' }}
          />
          <Legend
            wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
            iconType="circle"
            iconSize={8}
          />
          {thresholdValue !== undefined && (
            <ReferenceLine
              y={thresholdValue}
              stroke="#dc2626"
              strokeDasharray="4 4"
              label={
                thresholdLabel
                  ? {
                      value: thresholdLabel,
                      position: 'insideTopRight',
                      fill: '#dc2626',
                      fontSize: 11,
                    }
                  : undefined
              }
            />
          )}
          {series.map((s) =>
            s.type === 'area' ? (
              <Area
                key={String(s.key)}
                type="monotone"
                dataKey={s.key}
                name={s.label}
                stroke={s.color}
                fill={s.color}
                fillOpacity={0.1}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
            ) : (
              <Line
                key={String(s.key)}
                type="monotone"
                dataKey={s.key}
                name={s.label}
                stroke={s.color}
                strokeWidth={2}
                strokeDasharray={s.dashed ? '5 4' : undefined}
                dot={false}
                activeDot={{ r: 4 }}
              />
            )
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
