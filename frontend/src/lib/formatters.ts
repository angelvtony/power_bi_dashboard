export function formatPercent(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`;
}

export function formatProbabilityPct(score: number, decimals = 0): string {
  return `${(score * 100).toFixed(decimals)}%`;
}

export function formatScore(score: number, decimals = 2): string {
  return score.toFixed(decimals);
}

export function formatLatencyMs(ms: number): string {
  return `${Math.round(ms)} ms`;
}

export function formatThroughputMbps(mbps: number): string {
  return `${Math.round(mbps)} Mbps`;
}

export function formatCompactNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value);
}
