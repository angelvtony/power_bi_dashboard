import type { LucideIcon } from 'lucide-react';

export type KpiTone = 'neutral' | 'blue' | 'emerald' | 'amber' | 'rose';

interface KpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: string;
  tone?: KpiTone;
  icon?: LucideIcon;
}

const TONE_CLASSES: Record<KpiTone, { iconBg: string; iconText: string; trendText: string }> = {
  neutral: {
    iconBg: 'bg-slate-100',
    iconText: 'text-slate-700',
    trendText: 'text-slate-600',
  },
  blue: {
    iconBg: 'bg-blue-50',
    iconText: 'text-blue-700',
    trendText: 'text-blue-700',
  },
  emerald: {
    iconBg: 'bg-emerald-50',
    iconText: 'text-emerald-700',
    trendText: 'text-emerald-700',
  },
  amber: {
    iconBg: 'bg-amber-50',
    iconText: 'text-amber-700',
    trendText: 'text-amber-700',
  },
  rose: {
    iconBg: 'bg-rose-50',
    iconText: 'text-rose-700',
    trendText: 'text-rose-700',
  },
};

export function KpiCard({
  title,
  value,
  subtitle,
  trend,
  tone = 'blue',
  icon: Icon,
}: KpiCardProps) {
  const classes = TONE_CLASSES[tone];
  const valueStr = String(value);
  const valueSizeClass = valueStr.length > 14 ? 'text-base sm:text-lg' : 'text-2xl';

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-xs transition-colors hover:border-slate-300">
      <div className="flex items-start justify-between gap-2.5">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[11px] font-medium uppercase tracking-wider text-slate-500">
            {title}
          </p>
          <p
            className={`mt-1.5 truncate font-semibold tracking-tight text-slate-900 tabular-nums ${valueSizeClass}`}
            title={valueStr}
          >
            {value}
          </p>
        </div>
        {Icon && (
          <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md ${classes.iconBg}`}>
            <Icon className={`h-4 w-4 ${classes.iconText}`} />
          </div>
        )}
      </div>
      {(subtitle || trend) && (
        <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
          {subtitle ? <span className="truncate text-slate-500">{subtitle}</span> : <span />}
          {trend && <span className={`shrink-0 font-medium tabular-nums ${classes.trendText}`}>{trend}</span>}
        </div>
      )}
    </div>
  );
}
