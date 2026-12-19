import type { RiskLevel, ServerStatus } from '../../types/infrastructure';

type BadgeVariant = ServerStatus | RiskLevel | 'info' | 'neutral';

const VARIANT_STYLES: Record<BadgeVariant, { container: string; dot: string; label: string }> = {
  healthy: {
    container: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dot: 'bg-emerald-600',
    label: 'Healthy',
  },
  warning: {
    container: 'bg-amber-50 text-amber-800 border-amber-200',
    dot: 'bg-amber-500',
    label: 'Warning',
  },
  critical: {
    container: 'bg-rose-50 text-rose-800 border-rose-200',
    dot: 'bg-rose-600',
    label: 'Critical',
  },
  low: {
    container: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dot: 'bg-emerald-600',
    label: 'Low Risk',
  },
  medium: {
    container: 'bg-amber-50 text-amber-800 border-amber-200',
    dot: 'bg-amber-500',
    label: 'Medium',
  },
  high: {
    container: 'bg-orange-50 text-orange-800 border-orange-200',
    dot: 'bg-orange-500',
    label: 'High Risk',
  },
  info: {
    container: 'bg-blue-50 text-blue-800 border-blue-200',
    dot: 'bg-blue-600',
    label: 'Info',
  },
  neutral: {
    container: 'bg-slate-100 text-slate-700 border-slate-200',
    dot: 'bg-slate-500',
    label: 'Neutral',
  },
};

interface StatusBadgeProps {
  variant: BadgeVariant;
  label?: string;
}

export function StatusBadge({ variant, label }: StatusBadgeProps) {
  const style = VARIANT_STYLES[variant];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${style.container}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {label ?? style.label}
    </span>
  );
}
