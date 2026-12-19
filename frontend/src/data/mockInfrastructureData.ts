import type {
  AlertRecord,
  AnomalyEvent,
  AnomalyScoreBucket,
  CalibrationPoint,
  ConfusionMatrixData,
  DatasetOverviewSummary,
  DatasetQualityIndicator,
  DateRangeOption,
  ExperimentRun,
  FailurePrediction,
  ForecastEvaluationMetric,
  ForecastHorizonOption,
  ForecastPoint,
  InfrastructureDataset,
  ModelEvaluationMetric,
  PlannedFailureScenario,
  PredictionHistoryEntry,
  RiskLevel,
  RocCurvePoint,
  SchemaTableDefinition,
  ServerEventRecord,
  ServerForecastBundle,
  ServerRecord,
  ServerShapExplanation,
  ServerStatus,
  ShapFeatureContribution,
  TelemetryPoint,
} from '../types/infrastructure';

function deriveRiskLevel(score: number): RiskLevel {
  if (score >= 0.78) return 'critical';
  if (score >= 0.55) return 'high';
  if (score >= 0.3) return 'medium';
  return 'low';
}

function deriveStatus(
  failureRiskScore: number,
  anomalyScore: number,
  cpuUtilization: number,
  memoryUtilization: number
): ServerStatus {
  if (failureRiskScore >= 0.75 || anomalyScore >= 0.82 || cpuUtilization >= 92 || memoryUtilization >= 92) {
    return 'critical';
  }
  if (failureRiskScore >= 0.45 || anomalyScore >= 0.55 || cpuUtilization >= 78 || memoryUtilization >= 80) {
    return 'warning';
  }
  return 'healthy';
}

interface RawServerSeed {
  id: string;
  hostname: string;
  ipAddress: string;
  region: string;
  availabilityZone: string;
  role: ServerRecord['role'];
  environment: ServerRecord['environment'];
  osVersion: string;
  vcpuCount: number;
  memoryTotalGb: number;
  diskTotalTb: number;
  uptimeHours: number;
  cpuUtilization: number;
  memoryUtilization: number;
  diskUtilization: number;
  networkTrafficMbps: number;
  responseTimeMs: number;
  errorRatePct: number;
  anomalyScore: number;
  failureRiskScore: number;
  predictedFailureMode: string;
  estimatedLeadTimeHours: number | null;
}

const RAW_SERVER_SEEDS: RawServerSeed[] = [
  {
    id: 'srv-01',
    hostname: 'prod-db-pg-01',
    ipAddress: '10.24.10.11',
    region: 'ap-south-1',
    availabilityZone: 'ap-south-1a',
    role: 'Database',
    environment: 'production',
    osVersion: 'Ubuntu 22.04 LTS',
    vcpuCount: 32,
    memoryTotalGb: 128,
    diskTotalTb: 4.0,
    uptimeHours: 1420,
    cpuUtilization: 86.4,
    memoryUtilization: 91.2,
    diskUtilization: 84.6,
    networkTrafficMbps: 742,
    responseTimeMs: 148,
    errorRatePct: 2.84,
    anomalyScore: 0.87,
    failureRiskScore: 0.86,
    predictedFailureMode: 'Memory Exhaustion / OOM Thrashing',
    estimatedLeadTimeHours: 14,
  },
  {
    id: 'srv-02',
    hostname: 'prod-api-gw-01',
    ipAddress: '10.24.12.21',
    region: 'ap-south-1',
    availabilityZone: 'ap-south-1b',
    role: 'API Gateway',
    environment: 'production',
    osVersion: 'Ubuntu 22.04 LTS',
    vcpuCount: 16,
    memoryTotalGb: 64,
    diskTotalTb: 1.0,
    uptimeHours: 980,
    cpuUtilization: 79.8,
    memoryUtilization: 74.1,
    diskUtilization: 58.3,
    networkTrafficMbps: 1180,
    responseTimeMs: 215,
    errorRatePct: 3.42,
    anomalyScore: 0.79,
    failureRiskScore: 0.77,
    predictedFailureMode: 'Socket Saturation / Latency Cascade',
    estimatedLeadTimeHours: 19,
  },
  {
    id: 'srv-03',
    hostname: 'prod-ml-gpu-02',
    ipAddress: '10.24.18.42',
    region: 'us-east-1',
    availabilityZone: 'us-east-1a',
    role: 'ML Compute',
    environment: 'analytics',
    osVersion: 'Ubuntu 22.04 LTS',
    vcpuCount: 64,
    memoryTotalGb: 256,
    diskTotalTb: 8.0,
    uptimeHours: 612,
    cpuUtilization: 93.1,
    memoryUtilization: 87.6,
    diskUtilization: 76.2,
    networkTrafficMbps: 615,
    responseTimeMs: 192,
    errorRatePct: 1.76,
    anomalyScore: 0.84,
    failureRiskScore: 0.81,
    predictedFailureMode: 'Thermal Throttling & Worker Timeout',
    estimatedLeadTimeHours: 11,
  },
  {
    id: 'srv-04',
    hostname: 'prod-cache-redis-01',
    ipAddress: '10.24.14.15',
    region: 'ap-south-1',
    availabilityZone: 'ap-south-1a',
    role: 'Cache',
    environment: 'production',
    osVersion: 'Debian 12',
    vcpuCount: 16,
    memoryTotalGb: 128,
    diskTotalTb: 0.5,
    uptimeHours: 2140,
    cpuUtilization: 62.5,
    memoryUtilization: 88.9,
    diskUtilization: 42.1,
    networkTrafficMbps: 930,
    responseTimeMs: 34,
    errorRatePct: 0.94,
    anomalyScore: 0.68,
    failureRiskScore: 0.64,
    predictedFailureMode: 'Eviction Spike / Replication Lag',
    estimatedLeadTimeHours: 36,
  },
  {
    id: 'srv-05',
    hostname: 'prod-mq-kafka-01',
    ipAddress: '10.24.15.31',
    region: 'us-east-1',
    availabilityZone: 'us-east-1b',
    role: 'Message Broker',
    environment: 'production',
    osVersion: 'RHEL 9.2',
    vcpuCount: 24,
    memoryTotalGb: 96,
    diskTotalTb: 6.0,
    uptimeHours: 1675,
    cpuUtilization: 71.2,
    memoryUtilization: 73.4,
    diskUtilization: 89.4,
    networkTrafficMbps: 884,
    responseTimeMs: 88,
    errorRatePct: 1.25,
    anomalyScore: 0.64,
    failureRiskScore: 0.69,
    predictedFailureMode: 'Disk Saturation / Log Segment Stall',
    estimatedLeadTimeHours: 28,
  },
  {
    id: 'srv-06',
    hostname: 'prod-app-core-01',
    ipAddress: '10.24.11.101',
    region: 'ap-south-1',
    availabilityZone: 'ap-south-1a',
    role: 'Application',
    environment: 'production',
    osVersion: 'Ubuntu 22.04 LTS',
    vcpuCount: 16,
    memoryTotalGb: 64,
    diskTotalTb: 1.5,
    uptimeHours: 1120,
    cpuUtilization: 68.4,
    memoryUtilization: 66.2,
    diskUtilization: 54.0,
    networkTrafficMbps: 495,
    responseTimeMs: 74,
    errorRatePct: 0.81,
    anomalyScore: 0.49,
    failureRiskScore: 0.46,
    predictedFailureMode: 'Thread Pool Contention',
    estimatedLeadTimeHours: 54,
  },
  {
    id: 'srv-07',
    hostname: 'prod-app-core-02',
    ipAddress: '10.24.11.102',
    region: 'ap-south-1',
    availabilityZone: 'ap-south-1b',
    role: 'Application',
    environment: 'production',
    osVersion: 'Ubuntu 22.04 LTS',
    vcpuCount: 16,
    memoryTotalGb: 64,
    diskTotalTb: 1.5,
    uptimeHours: 1120,
    cpuUtilization: 54.1,
    memoryUtilization: 58.7,
    diskUtilization: 49.5,
    networkTrafficMbps: 410,
    responseTimeMs: 42,
    errorRatePct: 0.24,
    anomalyScore: 0.21,
    failureRiskScore: 0.18,
    predictedFailureMode: 'Nominal Operation',
    estimatedLeadTimeHours: null,
  },
  {
    id: 'srv-08',
    hostname: 'prod-db-pg-02',
    ipAddress: '10.24.10.12',
    region: 'ap-south-1',
    availabilityZone: 'ap-south-1b',
    role: 'Database',
    environment: 'production',
    osVersion: 'Ubuntu 22.04 LTS',
    vcpuCount: 32,
    memoryTotalGb: 128,
    diskTotalTb: 4.0,
    uptimeHours: 1420,
    cpuUtilization: 58.9,
    memoryUtilization: 69.3,
    diskUtilization: 72.1,
    networkTrafficMbps: 520,
    responseTimeMs: 49,
    errorRatePct: 0.31,
    anomalyScore: 0.34,
    failureRiskScore: 0.32,
    predictedFailureMode: 'Checkpoint I/O Burst',
    estimatedLeadTimeHours: 96,
  },
  {
    id: 'srv-09',
    hostname: 'prod-app-billing-01',
    ipAddress: '10.24.11.115',
    region: 'eu-west-1',
    availabilityZone: 'eu-west-1a',
    role: 'Application',
    environment: 'production',
    osVersion: 'RHEL 9.2',
    vcpuCount: 16,
    memoryTotalGb: 64,
    diskTotalTb: 1.0,
    uptimeHours: 2490,
    cpuUtilization: 81.3,
    memoryUtilization: 79.5,
    diskUtilization: 61.2,
    networkTrafficMbps: 560,
    responseTimeMs: 118,
    errorRatePct: 1.48,
    anomalyScore: 0.61,
    failureRiskScore: 0.58,
    predictedFailureMode: 'Heap Fragmentation / GC Pause',
    estimatedLeadTimeHours: 42,
  },
  {
    id: 'srv-10',
    hostname: 'prod-api-gw-02',
    ipAddress: '10.24.12.22',
    region: 'eu-west-1',
    availabilityZone: 'eu-west-1b',
    role: 'API Gateway',
    environment: 'production',
    osVersion: 'Ubuntu 22.04 LTS',
    vcpuCount: 16,
    memoryTotalGb: 64,
    diskTotalTb: 1.0,
    uptimeHours: 1850,
    cpuUtilization: 46.7,
    memoryUtilization: 51.2,
    diskUtilization: 38.4,
    networkTrafficMbps: 675,
    responseTimeMs: 31,
    errorRatePct: 0.19,
    anomalyScore: 0.17,
    failureRiskScore: 0.14,
    predictedFailureMode: 'Nominal Operation',
    estimatedLeadTimeHours: null,
  },
  {
    id: 'srv-11',
    hostname: 'prod-ml-train-01',
    ipAddress: '10.24.18.41',
    region: 'us-east-1',
    availabilityZone: 'us-east-1a',
    role: 'ML Compute',
    environment: 'analytics',
    osVersion: 'Ubuntu 22.04 LTS',
    vcpuCount: 48,
    memoryTotalGb: 192,
    diskTotalTb: 6.0,
    uptimeHours: 510,
    cpuUtilization: 74.6,
    memoryUtilization: 71.8,
    diskUtilization: 65.4,
    networkTrafficMbps: 440,
    responseTimeMs: 95,
    errorRatePct: 0.42,
    anomalyScore: 0.39,
    failureRiskScore: 0.35,
    predictedFailureMode: 'Batch Memory Spike',
    estimatedLeadTimeHours: 88,
  },
  {
    id: 'srv-12',
    hostname: 'prod-cache-redis-02',
    ipAddress: '10.24.14.16',
    region: 'us-east-1',
    availabilityZone: 'us-east-1b',
    role: 'Cache',
    environment: 'production',
    osVersion: 'Debian 12',
    vcpuCount: 16,
    memoryTotalGb: 128,
    diskTotalTb: 0.5,
    uptimeHours: 2140,
    cpuUtilization: 39.2,
    memoryUtilization: 61.5,
    diskUtilization: 33.8,
    networkTrafficMbps: 612,
    responseTimeMs: 18,
    errorRatePct: 0.08,
    anomalyScore: 0.14,
    failureRiskScore: 0.11,
    predictedFailureMode: 'Nominal Operation',
    estimatedLeadTimeHours: null,
  },
  {
    id: 'srv-13',
    hostname: 'prod-db-analytics-01',
    ipAddress: '10.24.10.25',
    region: 'us-east-1',
    availabilityZone: 'us-east-1c',
    role: 'Database',
    environment: 'analytics',
    osVersion: 'Ubuntu 22.04 LTS',
    vcpuCount: 32,
    memoryTotalGb: 128,
    diskTotalTb: 10.0,
    uptimeHours: 890,
    cpuUtilization: 66.8,
    memoryUtilization: 81.4,
    diskUtilization: 79.3,
    networkTrafficMbps: 590,
    responseTimeMs: 112,
    errorRatePct: 0.67,
    anomalyScore: 0.56,
    failureRiskScore: 0.52,
    predictedFailureMode: 'Temp Tablespace Growth',
    estimatedLeadTimeHours: 48,
  },
  {
    id: 'srv-14',
    hostname: 'prod-app-auth-01',
    ipAddress: '10.24.11.130',
    region: 'eu-west-1',
    availabilityZone: 'eu-west-1a',
    role: 'Application',
    environment: 'production',
    osVersion: 'Ubuntu 22.04 LTS',
    vcpuCount: 8,
    memoryTotalGb: 32,
    diskTotalTb: 0.5,
    uptimeHours: 3100,
    cpuUtilization: 42.1,
    memoryUtilization: 48.9,
    diskUtilization: 41.0,
    networkTrafficMbps: 280,
    responseTimeMs: 29,
    errorRatePct: 0.15,
    anomalyScore: 0.19,
    failureRiskScore: 0.16,
    predictedFailureMode: 'Nominal Operation',
    estimatedLeadTimeHours: null,
  },
  {
    id: 'srv-15',
    hostname: 'prod-mq-kafka-02',
    ipAddress: '10.24.15.32',
    region: 'eu-west-1',
    availabilityZone: 'eu-west-1b',
    role: 'Message Broker',
    environment: 'production',
    osVersion: 'RHEL 9.2',
    vcpuCount: 24,
    memoryTotalGb: 96,
    diskTotalTb: 6.0,
    uptimeHours: 1675,
    cpuUtilization: 51.4,
    memoryUtilization: 59.8,
    diskUtilization: 64.7,
    networkTrafficMbps: 645,
    responseTimeMs: 44,
    errorRatePct: 0.22,
    anomalyScore: 0.26,
    failureRiskScore: 0.23,
    predictedFailureMode: 'Nominal Operation',
    estimatedLeadTimeHours: null,
  },
  {
    id: 'srv-16',
    hostname: 'stg-app-web-01',
    ipAddress: '10.24.30.14',
    region: 'ap-south-1',
    availabilityZone: 'ap-south-1c',
    role: 'Application',
    environment: 'staging',
    osVersion: 'Ubuntu 22.04 LTS',
    vcpuCount: 8,
    memoryTotalGb: 32,
    diskTotalTb: 0.5,
    uptimeHours: 410,
    cpuUtilization: 33.5,
    memoryUtilization: 44.0,
    diskUtilization: 36.2,
    networkTrafficMbps: 145,
    responseTimeMs: 37,
    errorRatePct: 0.29,
    anomalyScore: 0.18,
    failureRiskScore: 0.15,
    predictedFailureMode: 'Nominal Operation',
    estimatedLeadTimeHours: null,
  },
  {
    id: 'srv-17',
    hostname: 'stg-db-pg-01',
    ipAddress: '10.24.30.22',
    region: 'ap-south-1',
    availabilityZone: 'ap-south-1c',
    role: 'Database',
    environment: 'staging',
    osVersion: 'Ubuntu 22.04 LTS',
    vcpuCount: 16,
    memoryTotalGb: 64,
    diskTotalTb: 2.0,
    uptimeHours: 410,
    cpuUtilization: 47.8,
    memoryUtilization: 62.1,
    diskUtilization: 58.9,
    networkTrafficMbps: 210,
    responseTimeMs: 56,
    errorRatePct: 0.35,
    anomalyScore: 0.29,
    failureRiskScore: 0.27,
    predictedFailureMode: 'Nominal Operation',
    estimatedLeadTimeHours: null,
  },
  {
    id: 'srv-18',
    hostname: 'prod-app-ingest-01',
    ipAddress: '10.24.11.144',
    region: 'us-east-1',
    availabilityZone: 'us-east-1c',
    role: 'Application',
    environment: 'production',
    osVersion: 'Ubuntu 22.04 LTS',
    vcpuCount: 16,
    memoryTotalGb: 64,
    diskTotalTb: 2.0,
    uptimeHours: 1290,
    cpuUtilization: 76.2,
    memoryUtilization: 72.9,
    diskUtilization: 67.8,
    networkTrafficMbps: 710,
    responseTimeMs: 96,
    errorRatePct: 1.12,
    anomalyScore: 0.58,
    failureRiskScore: 0.54,
    predictedFailureMode: 'Backpressure Queue Growth',
    estimatedLeadTimeHours: 46,
  },
  {
    id: 'srv-19',
    hostname: 'prod-api-gw-03',
    ipAddress: '10.24.12.23',
    region: 'us-east-1',
    availabilityZone: 'us-east-1a',
    role: 'API Gateway',
    environment: 'production',
    osVersion: 'Ubuntu 22.04 LTS',
    vcpuCount: 16,
    memoryTotalGb: 64,
    diskTotalTb: 1.0,
    uptimeHours: 2305,
    cpuUtilization: 44.3,
    memoryUtilization: 49.6,
    diskUtilization: 40.5,
    networkTrafficMbps: 595,
    responseTimeMs: 28,
    errorRatePct: 0.14,
    anomalyScore: 0.16,
    failureRiskScore: 0.13,
    predictedFailureMode: 'Nominal Operation',
    estimatedLeadTimeHours: null,
  },
  {
    id: 'srv-20',
    hostname: 'analytics-bi-sync-01',
    ipAddress: '10.24.22.19',
    region: 'eu-west-1',
    availabilityZone: 'eu-west-1c',
    role: 'ML Compute',
    environment: 'analytics',
    osVersion: 'Ubuntu 22.04 LTS',
    vcpuCount: 16,
    memoryTotalGb: 64,
    diskTotalTb: 3.0,
    uptimeHours: 760,
    cpuUtilization: 52.8,
    memoryUtilization: 64.2,
    diskUtilization: 57.4,
    networkTrafficMbps: 340,
    responseTimeMs: 63,
    errorRatePct: 0.31,
    anomalyScore: 0.24,
    failureRiskScore: 0.21,
    predictedFailureMode: 'Nominal Operation',
    estimatedLeadTimeHours: null,
  },
];

const servers: ServerRecord[] = RAW_SERVER_SEEDS.map((seed, index) => ({
  ...seed,
  status: deriveStatus(
    seed.failureRiskScore,
    seed.anomalyScore,
    seed.cpuUtilization,
    seed.memoryUtilization
  ),
  riskLevel: deriveRiskLevel(seed.failureRiskScore),
  lastHeartbeat: `2026-12-04 19:${String(52 - (index % 5)).padStart(2, '0')} UTC`,
}));

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Number(value.toFixed(2))));
}

function generateTelemetrySeries(
  baseCpu: number,
  baseMem: number,
  baseDisk: number,
  baseNet: number,
  baseLatency: number,
  baseErr: number,
  baseAnomaly: number,
  baseRisk: number,
  range: DateRangeOption,
  seedOffset: number
): TelemetryPoint[] {
  const countMap: Record<DateRangeOption, number> = {
    '24h': 24,
    '7d': 28,
    '14d': 28,
    '30d': 30,
  };
  const count = countMap[range];
  const points: TelemetryPoint[] = [];

  for (let i = 0; i < count; i++) {
    const progress = i / Math.max(1, count - 1);
    const wave = Math.sin((i + seedOffset) * 0.55) * 4.8 + Math.cos((i + seedOffset) * 0.27) * 2.6;
    const drift = (progress - 0.5) * (baseRisk > 0.55 ? 11.5 : 3.2);
    const spike = baseAnomaly > 0.65 && i >= count - 5 ? (i - (count - 6)) * 2.2 : 0;

    const cpu = clamp(baseCpu - 5 + wave + drift + spike * 0.8, 12, 98);
    const mem = clamp(baseMem - 4 + wave * 0.55 + drift * 0.9 + spike * 0.6, 18, 97);
    const disk = clamp(baseDisk - 2.5 + progress * 4.5 + Math.sin(i * 0.2) * 0.9, 15, 96);
    const net = clamp(baseNet + wave * 18 + drift * 9, 60, 1600);
    const latency = clamp(baseLatency + wave * 3.1 + spike * 11, 12, 340);
    const errRate = clamp(baseErr + Math.max(0, wave * 0.08) + spike * 0.28, 0.04, 6.5);
    const anomaly = clamp(baseAnomaly - 0.14 + progress * 0.14 + (spike > 0 ? spike * 0.015 : 0), 0.04, 0.96);
    const risk = clamp(baseRisk - 0.12 + progress * 0.12 + (spike > 0 ? spike * 0.014 : 0), 0.05, 0.95);

    let label = '';
    if (range === '24h') {
      label = `${String(i).padStart(2, '0')}:00`;
    } else if (range === '7d') {
      const day = Math.floor(i / 4) + 1;
      const slot = (i % 4) * 6;
      label = `D${day} ${String(slot).padStart(2, '0')}h`;
    } else if (range === '14d') {
      const day = Math.floor(i / 2) + 1;
      label = i % 2 === 0 ? `Nov ${20 + day}` : `Nov ${20 + day}p`;
    } else {
      label = `D-${count - i}`;
    }

    points.push({
      timestamp: `2026-12-04T${String(i % 24).padStart(2, '0')}:00:00Z`,
      label,
      cpuUtilization: cpu,
      memoryUtilization: mem,
      diskUtilization: disk,
      networkTrafficMbps: Math.round(net),
      responseTimeMs: Math.round(latency),
      errorRatePct: errRate,
      anomalyScore: anomaly,
      failureRiskScore: risk,
    });
  }
  return points;
}

const serverTelemetryMap: Record<string, Record<DateRangeOption, TelemetryPoint[]>> = {};
servers.forEach((srv, idx) => {
  serverTelemetryMap[srv.id] = {
    '24h': generateTelemetrySeries(
      srv.cpuUtilization,
      srv.memoryUtilization,
      srv.diskUtilization,
      srv.networkTrafficMbps,
      srv.responseTimeMs,
      srv.errorRatePct,
      srv.anomalyScore,
      srv.failureRiskScore,
      '24h',
      idx + 1
    ),
    '7d': generateTelemetrySeries(
      srv.cpuUtilization,
      srv.memoryUtilization,
      srv.diskUtilization,
      srv.networkTrafficMbps,
      srv.responseTimeMs,
      srv.errorRatePct,
      srv.anomalyScore,
      srv.failureRiskScore,
      '7d',
      idx + 3
    ),
    '14d': generateTelemetrySeries(
      srv.cpuUtilization,
      srv.memoryUtilization,
      srv.diskUtilization,
      srv.networkTrafficMbps,
      srv.responseTimeMs,
      srv.errorRatePct,
      srv.anomalyScore,
      srv.failureRiskScore,
      '14d',
      idx + 5
    ),
    '30d': generateTelemetrySeries(
      srv.cpuUtilization,
      srv.memoryUtilization,
      srv.diskUtilization,
      srv.networkTrafficMbps,
      srv.responseTimeMs,
      srv.errorRatePct,
      srv.anomalyScore,
      srv.failureRiskScore,
      '30d',
      idx + 7
    ),
  };
});

function aggregateFleetTelemetry(range: DateRangeOption): TelemetryPoint[] {
  const sample = serverTelemetryMap[servers[0].id][range];
  return sample.map((pt, idx) => {
    const totals = servers.reduce(
      (acc, srv) => {
        const sPt = serverTelemetryMap[srv.id][range][idx];
        acc.cpu += sPt.cpuUtilization;
        acc.mem += sPt.memoryUtilization;
        acc.disk += sPt.diskUtilization;
        acc.net += sPt.networkTrafficMbps;
        acc.lat += sPt.responseTimeMs;
        acc.err += sPt.errorRatePct;
        acc.anom += sPt.anomalyScore;
        acc.risk += sPt.failureRiskScore;
        return acc;
      },
      { cpu: 0, mem: 0, disk: 0, net: 0, lat: 0, err: 0, anom: 0, risk: 0 }
    );
    const n = servers.length;
    return {
      timestamp: pt.timestamp,
      label: pt.label,
      cpuUtilization: Number((totals.cpu / n).toFixed(1)),
      memoryUtilization: Number((totals.mem / n).toFixed(1)),
      diskUtilization: Number((totals.disk / n).toFixed(1)),
      networkTrafficMbps: Math.round(totals.net / n),
      responseTimeMs: Math.round(totals.lat / n),
      errorRatePct: Number((totals.err / n).toFixed(2)),
      anomalyScore: Number((totals.anom / n).toFixed(2)),
      failureRiskScore: Number((totals.risk / n).toFixed(2)),
    };
  });
}

const fleetTelemetryByRange: Record<DateRangeOption, TelemetryPoint[]> = {
  '24h': aggregateFleetTelemetry('24h'),
  '7d': aggregateFleetTelemetry('7d'),
  '14d': aggregateFleetTelemetry('14d'),
  '30d': aggregateFleetTelemetry('30d'),
};

const anomalies: AnomalyEvent[] = [
  {
    id: 'anom-101',
    serverId: 'srv-01',
    hostname: 'prod-db-pg-01',
    timestamp: '2026-12-04 19:38 UTC',
    metric: 'Memory',
    observedValue: '91.2%',
    expectedRange: '64.0% - 76.0%',
    anomalyScore: 0.87,
    severity: 'critical',
    detector: 'Isolation Forest',
    acknowledged: false,
    summary: 'Sustained 6h upward memory slope with elevated page-cache swap activity.',
  },
  {
    id: 'anom-102',
    serverId: 'srv-03',
    hostname: 'prod-ml-gpu-02',
    timestamp: '2026-12-04 19:24 UTC',
    metric: 'CPU',
    observedValue: '93.1%',
    expectedRange: '58.0% - 78.0%',
    anomalyScore: 0.84,
    severity: 'critical',
    detector: 'XGBoost Residual',
    acknowledged: false,
    summary: 'CPU saturation persisted across 3 consecutive 15m rolling windows.',
  },
  {
    id: 'anom-103',
    serverId: 'srv-02',
    hostname: 'prod-api-gw-01',
    timestamp: '2026-12-04 19:10 UTC',
    metric: 'Response Time',
    observedValue: '215 ms',
    expectedRange: '28 ms - 65 ms',
    anomalyScore: 0.79,
    severity: 'critical',
    detector: 'Rolling Z-Score',
    acknowledged: false,
    summary: 'P95 response time exceeded +3.8σ baseline alongside 3.42% HTTP 5xx rate.',
  },
  {
    id: 'anom-104',
    serverId: 'srv-04',
    hostname: 'prod-cache-redis-01',
    timestamp: '2026-12-04 18:45 UTC',
    metric: 'Memory',
    observedValue: '88.9%',
    expectedRange: '60.0% - 74.0%',
    anomalyScore: 0.68,
    severity: 'high',
    detector: 'Isolation Forest',
    acknowledged: true,
    summary: 'Key eviction rate surged 2.4x over 12h trailing median.',
  },
  {
    id: 'anom-105',
    serverId: 'srv-05',
    hostname: 'prod-mq-kafka-01',
    timestamp: '2026-12-04 18:12 UTC',
    metric: 'Disk I/O',
    observedValue: '89.4%',
    expectedRange: '52.0% - 70.0%',
    anomalyScore: 0.64,
    severity: 'high',
    detector: 'Rolling Z-Score',
    acknowledged: false,
    summary: 'Log segment retention approaching volume threshold with rising write wait.',
  },
  {
    id: 'anom-106',
    serverId: 'srv-09',
    hostname: 'prod-app-billing-01',
    timestamp: '2026-12-04 17:40 UTC',
    metric: 'Error Rate',
    observedValue: '1.48%',
    expectedRange: '0.10% - 0.45%',
    anomalyScore: 0.61,
    severity: 'high',
    detector: 'XGBoost Residual',
    acknowledged: true,
    summary: 'Elevated upstream timeout exceptions correlated with GC pause durations.',
  },
  {
    id: 'anom-107',
    serverId: 'srv-18',
    hostname: 'prod-app-ingest-01',
    timestamp: '2026-12-04 16:55 UTC',
    metric: 'Network',
    observedValue: '710 Mbps',
    expectedRange: '310 - 520 Mbps',
    anomalyScore: 0.58,
    severity: 'medium',
    detector: 'Isolation Forest',
    acknowledged: true,
    summary: 'Ingress burst triggered consumer lag and elevated queue depth.',
  },
  {
    id: 'anom-108',
    serverId: 'srv-13',
    hostname: 'prod-db-analytics-01',
    timestamp: '2026-12-04 15:20 UTC',
    metric: 'Memory',
    observedValue: '81.4%',
    expectedRange: '55.0% - 72.0%',
    anomalyScore: 0.56,
    severity: 'medium',
    detector: 'Rolling Z-Score',
    acknowledged: false,
    summary: 'Long-running analytical joins increased shared buffer pressure.',
  },
];

const recommendedActionMap: Record<string, string> = {
  'Memory Exhaustion / OOM Thrashing': 'Inspect active PostgreSQL connections, increase work_mem ceiling guard, and prepare read-replica failover.',
  'Socket Saturation / Latency Cascade': 'Increase upstream worker pool, verify keepalive timeouts, and shift 25% traffic to prod-api-gw-02.',
  'Thermal Throttling & Worker Timeout': 'Reduce concurrent batch workers and verify node cooling / GPU fan profile.',
  'Eviction Spike / Replication Lag': 'Audit TTL policies on hot key prefixes and expand Redis cluster shard capacity.',
  'Disk Saturation / Log Segment Stall': 'Prune expired Kafka topic segments and expand EBS volume before 92% threshold.',
  'Thread Pool Contention': 'Profile blocking I/O calls and tune max worker threads on application pool.',
  'Heap Fragmentation / GC Pause': 'Schedule rolling restart during maintenance window and capture heap allocation profile.',
  'Temp Tablespace Growth': 'Identify unindexed analytical queries and clean orphaned temp spill files.',
  'Backpressure Queue Growth': 'Scale consumer concurrency and throttle non-critical batch ingestion.',
  'Checkpoint I/O Burst': 'Stagger checkpoint completion target and monitor WAL write latency.',
  'Batch Memory Spike': 'Cap parallel dataframe partitions during scheduled feature jobs.',
  'Nominal Operation': 'No immediate intervention required; continue passive telemetry monitoring.',
};

const topDriverMap: Record<string, string> = {
  'srv-01': 'mem_roll_slope_6h (+0.31 SHAP)',
  'srv-02': 'p95_latency_lag_1h (+0.28 SHAP)',
  'srv-03': 'cpu_roll_mean_6h (+0.34 SHAP)',
  'srv-04': 'mem_roll_max_12h (+0.24 SHAP)',
  'srv-05': 'disk_util_lag_1h (+0.29 SHAP)',
  'srv-09': 'error_rate_roll_std_6h (+0.21 SHAP)',
  'srv-18': 'net_retrans_roll_mean_3h (+0.19 SHAP)',
  'srv-13': 'mem_roll_mean_12h (+0.18 SHAP)',
};

const alerts: AlertRecord[] = [
  {
    id: 'alt-01',
    serverId: 'srv-01',
    hostname: 'prod-db-pg-01',
    title: 'Memory pressure exceeding 90% threshold',
    category: 'Resource',
    severity: 'critical',
    timestamp: '2026-12-04 19:41 UTC',
    status: 'active',
    metricValue: '91.2% RAM',
  },
  {
    id: 'alt-02',
    serverId: 'srv-03',
    hostname: 'prod-ml-gpu-02',
    title: 'Sustained CPU saturation across 3 trailing windows',
    category: 'Resource',
    severity: 'critical',
    timestamp: '2026-12-04 19:33 UTC',
    status: 'active',
    metricValue: '93.1% CPU',
  },
  {
    id: 'alt-03',
    serverId: 'srv-02',
    hostname: 'prod-api-gw-01',
    title: 'Elevated HTTP 5xx error rate & P95 latency spike',
    category: 'Latency',
    severity: 'critical',
    timestamp: '2026-12-04 19:18 UTC',
    status: 'active',
    metricValue: '215 ms · 3.42%',
  },
  {
    id: 'alt-04',
    serverId: 'srv-05',
    hostname: 'prod-mq-kafka-01',
    title: 'Disk utilization approaching 90% ceiling',
    category: 'Failure Risk',
    severity: 'warning',
    timestamp: '2026-12-04 18:52 UTC',
    status: 'active',
    metricValue: '89.4% Disk',
  },
  {
    id: 'alt-05',
    serverId: 'srv-04',
    hostname: 'prod-cache-redis-01',
    title: 'Isolation Forest anomaly score exceeded 0.65',
    category: 'Anomaly',
    severity: 'warning',
    timestamp: '2026-12-04 18:30 UTC',
    status: 'acknowledged',
    metricValue: '0.68 score',
  },
  {
    id: 'alt-06',
    serverId: 'srv-09',
    hostname: 'prod-app-billing-01',
    title: 'GC pause latency correlated with elevated failure risk',
    category: 'Failure Risk',
    severity: 'warning',
    timestamp: '2026-12-04 17:48 UTC',
    status: 'acknowledged',
    metricValue: '58% risk',
  },
];

const serverEvents: ServerEventRecord[] = servers.flatMap((srv, idx) => [
  {
    id: `evt-${srv.id}-1`,
    serverId: srv.id,
    timestamp: `2026-12-04 19:${String(45 - (idx % 12)).padStart(2, '0')} UTC`,
    eventType: 'Model Scoring',
    severity: srv.failureRiskScore >= 0.75 ? 'critical' : srv.failureRiskScore >= 0.45 ? 'warning' : 'info',
    message: `Batch scoring completed (demo): failure probability ${(srv.failureRiskScore * 100).toFixed(0)}%, anomaly score ${srv.anomalyScore.toFixed(2)}.`,
  },
  {
    id: `evt-${srv.id}-2`,
    serverId: srv.id,
    timestamp: `2026-12-04 18:${String(50 - (idx % 20)).padStart(2, '0')} UTC`,
    eventType: srv.cpuUtilization >= 80 || srv.memoryUtilization >= 85 ? 'Threshold Crossing' : 'Telemetry Alert',
    severity: srv.status === 'critical' ? 'critical' : srv.status === 'warning' ? 'warning' : 'info',
    message:
      srv.status === 'healthy'
        ? `Routine 5-minute telemetry checkpoint synced (${srv.cpuUtilization.toFixed(1)}% CPU, ${srv.memoryUtilization.toFixed(1)}% RAM).`
        : `Resource elevation observed: ${srv.predictedFailureMode} (${srv.responseTimeMs} ms P95 latency).`,
  },
  {
    id: `evt-${srv.id}-3`,
    serverId: srv.id,
    timestamp: `2026-12-04 17:${String(35 - (idx % 15)).padStart(2, '0')} UTC`,
    eventType: 'Config Sync',
    severity: 'info',
    message: `Backward-looking feature window verified (1h lag + 6h/12h/24h trailing aggregates).`,
  },
]);

const anomalyScoreDistribution: AnomalyScoreBucket[] = [
  {
    rangeLabel: '0.00 – 0.29',
    count: servers.filter((s) => s.anomalyScore < 0.3).length,
    severityBand: 'low',
  },
  {
    rangeLabel: '0.30 – 0.49',
    count: servers.filter((s) => s.anomalyScore >= 0.3 && s.anomalyScore < 0.5).length,
    severityBand: 'medium',
  },
  {
    rangeLabel: '0.50 – 0.69',
    count: servers.filter((s) => s.anomalyScore >= 0.5 && s.anomalyScore < 0.7).length,
    severityBand: 'high',
  },
  {
    rangeLabel: '0.70 – 1.00',
    count: servers.filter((s) => s.anomalyScore >= 0.7).length,
    severityBand: 'critical',
  },
];

const failurePredictions: FailurePrediction[] = servers
  .map((srv) => ({
    serverId: srv.id,
    hostname: srv.hostname,
    role: srv.role,
    region: srv.region,
    failureRiskScore: srv.failureRiskScore,
    riskLevel: srv.riskLevel,
    confidencePct: Math.round(78 + srv.failureRiskScore * 18),
    horizonHours: srv.estimatedLeadTimeHours ?? 72,
    predictedMode: srv.predictedFailureMode,
    topDriver: topDriverMap[srv.id] ?? 'cpu_roll_mean_6h (baseline)',
    recommendedAction:
      recommendedActionMap[srv.predictedFailureMode] ??
      'Continue standard monitoring and verify automated health checks.',
    modelVersion: 'xgb-v2.4-demo',
  }))
  .sort((a, b) => b.failureRiskScore - a.failureRiskScore);

const predictionHistory: PredictionHistoryEntry[] = [
  {
    id: 'pred-h-01',
    scoredAt: '2026-12-04 19:00 UTC',
    serverId: 'srv-01',
    hostname: 'prod-db-pg-01',
    horizonHours: 14,
    failureProbability: 0.86,
    riskLevel: 'critical',
    predictedMode: 'Memory Exhaustion / OOM Thrashing',
    modelVersion: 'xgb-v2.4-demo',
  },
  {
    id: 'pred-h-02',
    scoredAt: '2026-12-04 16:00 UTC',
    serverId: 'srv-01',
    hostname: 'prod-db-pg-01',
    horizonHours: 18,
    failureProbability: 0.79,
    riskLevel: 'critical',
    predictedMode: 'Memory Exhaustion / OOM Thrashing',
    modelVersion: 'xgb-v2.4-demo',
  },
  {
    id: 'pred-h-03',
    scoredAt: '2026-12-04 19:00 UTC',
    serverId: 'srv-03',
    hostname: 'prod-ml-gpu-02',
    horizonHours: 11,
    failureProbability: 0.81,
    riskLevel: 'critical',
    predictedMode: 'Thermal Throttling & Worker Timeout',
    modelVersion: 'xgb-v2.4-demo',
  },
  {
    id: 'pred-h-04',
    scoredAt: '2026-12-04 19:00 UTC',
    serverId: 'srv-02',
    hostname: 'prod-api-gw-01',
    horizonHours: 19,
    failureProbability: 0.77,
    riskLevel: 'high',
    predictedMode: 'Socket Saturation / Latency Cascade',
    modelVersion: 'xgb-v2.4-demo',
  },
  {
    id: 'pred-h-05',
    scoredAt: '2026-12-04 13:00 UTC',
    serverId: 'srv-05',
    hostname: 'prod-mq-kafka-01',
    horizonHours: 32,
    failureProbability: 0.65,
    riskLevel: 'high',
    predictedMode: 'Disk Saturation / Log Segment Stall',
    modelVersion: 'xgb-v2.4-demo',
  },
  {
    id: 'pred-h-06',
    scoredAt: '2026-12-04 10:00 UTC',
    serverId: 'srv-04',
    hostname: 'prod-cache-redis-01',
    horizonHours: 40,
    failureProbability: 0.61,
    riskLevel: 'high',
    predictedMode: 'Eviction Spike / Replication Lag',
    modelVersion: 'xgb-v2.4-demo',
  },
  {
    id: 'pred-h-07',
    scoredAt: '2026-12-04 10:00 UTC',
    serverId: 'srv-09',
    hostname: 'prod-app-billing-01',
    horizonHours: 48,
    failureProbability: 0.54,
    riskLevel: 'medium',
    predictedMode: 'Heap Fragmentation / GC Pause',
    modelVersion: 'xgb-v2.4-demo',
  },
];

function buildForecastSeries(
  currentVal: number,
  slopePerDay: number,
  threshold: number,
  horizonDays: number,
  seed: number
): ForecastPoint[] {
  const points: ForecastPoint[] = [];
  for (let d = -6; d <= horizonDays; d++) {
    const wave = Math.sin((d + seed) * 0.7) * 1.8;
    const dateLabel = d <= 0 ? `D${d === 0 ? '0' : d}` : `+${d}d`;
    if (d <= 0) {
      const actual = clamp(currentVal + d * slopePerDay * 0.75 + wave, 10, 99);
      points.push({
        dateLabel,
        actual,
        forecast: d === 0 ? actual : undefined,
        capacityThreshold: threshold,
      });
    } else {
      const projected = clamp(currentVal + d * slopePerDay + wave * 0.4, 10, 99.5);
      const uncertainty = 1.6 + d * 0.42;
      points.push({
        dateLabel,
        forecast: projected,
        lowerBound: clamp(projected - uncertainty, 8, 99),
        upperBound: clamp(projected + uncertainty, 10, 100),
        capacityThreshold: threshold,
      });
    }
  }
  return points;
}

function buildHorizonRecord(
  currentVal: number,
  slopePerDay: number,
  threshold: number,
  seed: number
): Record<ForecastHorizonOption, ForecastPoint[]> {
  return {
    '7d': buildForecastSeries(currentVal, slopePerDay, threshold, 7, seed),
    '14d': buildForecastSeries(currentVal, slopePerDay, threshold, 14, seed),
    '30d': buildForecastSeries(currentVal, slopePerDay, threshold, 30, seed),
  };
}

function estimateDaysToThreshold(current: number, slopePerDay: number, threshold: number): number | null {
  if (current >= threshold) return 0;
  if (slopePerDay <= 0.08) return null;
  const days = Math.ceil((threshold - current) / slopePerDay);
  return days <= 45 ? days : null;
}

const forecastsByServer: Record<string, ServerForecastBundle> = {};
servers.forEach((srv, idx) => {
  const cpuSlope = srv.failureRiskScore > 0.55 ? 0.95 : 0.25;
  const memSlope = srv.failureRiskScore > 0.55 ? 0.85 : 0.3;
  const diskSlope = srv.role === 'Message Broker' || srv.role === 'Database' ? 0.9 : 0.35;

  forecastsByServer[srv.id] = {
    serverId: srv.id,
    hostname: srv.hostname,
    cpuCapacityEtaDays: estimateDaysToThreshold(srv.cpuUtilization, cpuSlope, 90),
    memoryCapacityEtaDays: estimateDaysToThreshold(srv.memoryUtilization, memSlope, 90),
    diskCapacityEtaDays: estimateDaysToThreshold(srv.diskUtilization, diskSlope, 90),
    cpuByHorizon: buildHorizonRecord(srv.cpuUtilization, cpuSlope, 90, idx + 1),
    memoryByHorizon: buildHorizonRecord(srv.memoryUtilization, memSlope, 90, idx + 4),
    diskByHorizon: buildHorizonRecord(srv.diskUtilization, diskSlope, 90, idx + 8),
  };
});

const globalShapFeatures: ShapFeatureContribution[] = [
  {
    featureName: 'mem_roll_slope_6h',
    displayName: 'Memory 6h Rolling Slope',
    featureValue: '+1.84 %/hr',
    shapValue: 0.31,
    absImportance: 0.31,
    direction: 'increases_risk',
    windowType: '6h trailing window',
  },
  {
    featureName: 'cpu_roll_mean_6h',
    displayName: 'CPU 6h Rolling Mean',
    featureValue: '84.2%',
    shapValue: 0.27,
    absImportance: 0.27,
    direction: 'increases_risk',
    windowType: '6h trailing window',
  },
  {
    featureName: 'error_rate_lag_1h',
    displayName: 'Error Rate (1h Lag)',
    featureValue: '2.41%',
    shapValue: 0.22,
    absImportance: 0.22,
    direction: 'increases_risk',
    windowType: '1h strict lag',
  },
  {
    featureName: 'p95_latency_roll_max_3h',
    displayName: 'P95 Latency 3h Rolling Max',
    featureValue: '198 ms',
    shapValue: 0.18,
    absImportance: 0.18,
    direction: 'increases_risk',
    windowType: '3h trailing window',
  },
  {
    featureName: 'disk_util_lag_1h',
    displayName: 'Disk Utilization (1h Lag)',
    featureValue: '81.0%',
    shapValue: 0.14,
    absImportance: 0.14,
    direction: 'increases_risk',
    windowType: '1h strict lag',
  },
  {
    featureName: 'net_retrans_roll_std_6h',
    displayName: 'Network Retransmit 6h StdDev',
    featureValue: '0.42 pkt/s',
    shapValue: 0.11,
    absImportance: 0.11,
    direction: 'increases_risk',
    windowType: '6h trailing window',
  },
  {
    featureName: 'uptime_since_restart_days',
    displayName: 'Uptime Since Last Restart',
    featureValue: '59.2 days',
    shapValue: 0.08,
    absImportance: 0.08,
    direction: 'increases_risk',
    windowType: 'Point-in-time backward',
  },
  {
    featureName: 'headroom_cpu_margin_24h',
    displayName: 'CPU 24h Headroom Margin',
    featureValue: '15.8%',
    shapValue: -0.09,
    absImportance: 0.09,
    direction: 'decreases_risk',
    windowType: '24h trailing window',
  },
];

const localShapByServer: Record<string, ServerShapExplanation> = {};
servers.forEach((srv) => {
  const isHigh = srv.failureRiskScore >= 0.55;
  const rawContributions: ShapFeatureContribution[] = [
    {
      featureName: 'mem_roll_slope_6h',
      displayName: 'Memory 6h Rolling Slope',
      featureValue: isHigh ? `+${(srv.memoryUtilization * 0.021).toFixed(2)} %/hr` : '+0.14 %/hr',
      shapValue: Number(((srv.memoryUtilization - 60) * 0.0085).toFixed(3)),
      absImportance: Math.abs(Number(((srv.memoryUtilization - 60) * 0.0085).toFixed(3))),
      direction: srv.memoryUtilization >= 60 ? 'increases_risk' : 'decreases_risk',
      windowType: '6h trailing window',
    },
    {
      featureName: 'cpu_roll_mean_6h',
      displayName: 'CPU 6h Rolling Mean',
      featureValue: `${srv.cpuUtilization.toFixed(1)}%`,
      shapValue: Number(((srv.cpuUtilization - 58) * 0.0075).toFixed(3)),
      absImportance: Math.abs(Number(((srv.cpuUtilization - 58) * 0.0075).toFixed(3))),
      direction: srv.cpuUtilization >= 58 ? 'increases_risk' : 'decreases_risk',
      windowType: '6h trailing window',
    },
    {
      featureName: 'error_rate_lag_1h',
      displayName: 'Error Rate (1h Lag)',
      featureValue: `${srv.errorRatePct.toFixed(2)}%`,
      shapValue: Number(((srv.errorRatePct - 0.5) * 0.072).toFixed(3)),
      absImportance: Math.abs(Number(((srv.errorRatePct - 0.5) * 0.072).toFixed(3))),
      direction: srv.errorRatePct >= 0.5 ? 'increases_risk' : 'decreases_risk',
      windowType: '1h strict lag',
    },
    {
      featureName: 'p95_latency_roll_max_3h',
      displayName: 'P95 Latency 3h Rolling Max',
      featureValue: `${srv.responseTimeMs} ms`,
      shapValue: Number(((srv.responseTimeMs - 65) * 0.0014).toFixed(3)),
      absImportance: Math.abs(Number(((srv.responseTimeMs - 65) * 0.0014).toFixed(3))),
      direction: srv.responseTimeMs >= 65 ? 'increases_risk' : 'decreases_risk',
      windowType: '3h trailing window',
    },
    {
      featureName: 'disk_util_lag_1h',
      displayName: 'Disk Utilization (1h Lag)',
      featureValue: `${srv.diskUtilization.toFixed(1)}%`,
      shapValue: Number(((srv.diskUtilization - 62) * 0.0048).toFixed(3)),
      absImportance: Math.abs(Number(((srv.diskUtilization - 62) * 0.0048).toFixed(3))),
      direction: srv.diskUtilization >= 62 ? 'increases_risk' : 'decreases_risk',
      windowType: '1h strict lag',
    },
    {
      featureName: 'anomaly_score_roll_mean_3h',
      displayName: 'Anomaly Score 3h Mean',
      featureValue: srv.anomalyScore.toFixed(2),
      shapValue: Number(((srv.anomalyScore - 0.35) * 0.36).toFixed(3)),
      absImportance: Math.abs(Number(((srv.anomalyScore - 0.35) * 0.36).toFixed(3))),
      direction: srv.anomalyScore >= 0.35 ? 'increases_risk' : 'decreases_risk',
      windowType: '3h trailing window',
    },
  ];
  const contributions = rawContributions.sort((a, b) => b.absImportance - a.absImportance);

  localShapByServer[srv.id] = {
    serverId: srv.id,
    hostname: srv.hostname,
    baseValue: 0.24,
    predictedRisk: srv.failureRiskScore,
    contributions,
  };
});

const modelEvaluations: ModelEvaluationMetric[] = [
  {
    modelId: 'xgb-v24',
    modelName: 'XGBoost Classifier (v2.4)',
    modelFamily: 'Gradient Boosted Trees',
    isPrimary: true,
    rocAuc: 0.934,
    prAuc: 0.872,
    f1Score: 0.841,
    precision: 0.864,
    recall: 0.819,
    brierScore: 0.068,
    falseAlarmRate: 0.038,
    avgLeadTimeHours: 18.4,
    trainingWindow: '90d Time-Split CV',
  },
  {
    modelId: 'rf-v18',
    modelName: 'Random Forest Classifier',
    modelFamily: 'Bagged Decision Trees',
    isPrimary: false,
    rocAuc: 0.902,
    prAuc: 0.818,
    f1Score: 0.794,
    precision: 0.821,
    recall: 0.769,
    brierScore: 0.089,
    falseAlarmRate: 0.052,
    avgLeadTimeHours: 15.2,
    trainingWindow: '90d Time-Split CV',
  },
  {
    modelId: 'lr-v12',
    modelName: 'Regularized Logistic Regression',
    modelFamily: 'Linear Baseline (L2)',
    isPrimary: false,
    rocAuc: 0.831,
    prAuc: 0.704,
    f1Score: 0.712,
    precision: 0.735,
    recall: 0.690,
    brierScore: 0.124,
    falseAlarmRate: 0.081,
    avgLeadTimeHours: 11.6,
    trainingWindow: '90d Time-Split CV',
  },
  {
    modelId: 'if-anom',
    modelName: 'Isolation Forest (Unsupervised)',
    modelFamily: 'Tree Isolation Anomaly',
    isPrimary: false,
    rocAuc: 0.796,
    prAuc: 0.651,
    f1Score: 0.668,
    precision: 0.642,
    recall: 0.696,
    brierScore: 0.151,
    falseAlarmRate: 0.104,
    avgLeadTimeHours: 14.0,
    trainingWindow: 'Unlabeled Rolling 30d',
  },
];

const rocCurve: RocCurvePoint[] = [
  { fpr: 0.0, xgboost: 0.0, randomForest: 0.0, logisticRegression: 0.0 },
  { fpr: 0.03, xgboost: 0.62, randomForest: 0.51, logisticRegression: 0.36 },
  { fpr: 0.08, xgboost: 0.81, randomForest: 0.72, logisticRegression: 0.54 },
  { fpr: 0.15, xgboost: 0.89, randomForest: 0.83, logisticRegression: 0.68 },
  { fpr: 0.25, xgboost: 0.94, randomForest: 0.89, logisticRegression: 0.77 },
  { fpr: 0.4, xgboost: 0.97, randomForest: 0.93, logisticRegression: 0.85 },
  { fpr: 0.65, xgboost: 0.99, randomForest: 0.97, logisticRegression: 0.92 },
  { fpr: 1.0, xgboost: 1.0, randomForest: 1.0, logisticRegression: 1.0 },
];

const calibrationCurve: CalibrationPoint[] = [
  { predictedProb: 0.1, observedFreq: 0.09, ideal: 0.1 },
  { predictedProb: 0.25, observedFreq: 0.23, ideal: 0.25 },
  { predictedProb: 0.4, observedFreq: 0.39, ideal: 0.4 },
  { predictedProb: 0.55, observedFreq: 0.58, ideal: 0.55 },
  { predictedProb: 0.7, observedFreq: 0.72, ideal: 0.7 },
  { predictedProb: 0.85, observedFreq: 0.83, ideal: 0.85 },
  { predictedProb: 0.95, observedFreq: 0.93, ideal: 0.95 },
];

const confusionMatrix: ConfusionMatrixData = {
  modelName: 'XGBoost Classifier (v2.4) — Threshold 0.55',
  truePositive: 68,
  falsePositive: 11,
  trueNegative: 279,
  falseNegative: 15,
};

const schemaTables: SchemaTableDefinition[] = [
  {
    tableName: 'servers',
    description: 'Dimension table storing static host specifications, region topology, and service roles.',
    rowCountDemo: 20,
    grain: '1 row per server_id',
    primaryKey: 'server_id',
    columns: [
      { name: 'server_id', type: 'VARCHAR(32)', notes: 'Primary key (e.g., srv-01)' },
      { name: 'hostname', type: 'VARCHAR(64)', notes: 'Unique infrastructure hostname' },
      { name: 'region', type: 'VARCHAR(32)', notes: 'Cloud/DC availability region' },
      { name: 'role', type: 'VARCHAR(32)', notes: 'Database, Application, Cache, Gateway, etc.' },
      { name: 'vcpu_count', type: 'INTEGER', notes: 'Allocated virtual cores' },
      { name: 'memory_total_gb', type: 'INTEGER', notes: 'Physical/allocated RAM in GB' },
    ],
  },
  {
    tableName: 'telemetry',
    description: 'Time-series infrastructure metrics collected at fixed intervals for backward-looking feature engineering.',
    rowCountDemo: 57600,
    grain: '1 row per (server_id, timestamp)',
    primaryKey: '(server_id, timestamp)',
    columns: [
      { name: 'server_id', type: 'VARCHAR(32)', notes: 'Foreign key -> servers.server_id' },
      { name: 'timestamp', type: 'TIMESTAMP', notes: 'UTC observation timestamp' },
      { name: 'cpu_utilization', type: 'NUMERIC(5,2)', notes: 'Percentage [0..100]' },
      { name: 'memory_utilization', type: 'NUMERIC(5,2)', notes: 'Percentage [0..100]' },
      { name: 'disk_utilization', type: 'NUMERIC(5,2)', notes: 'Percentage [0..100]' },
      { name: 'network_mbps', type: 'NUMERIC(8,2)', notes: 'Combined throughput in Mbps' },
      { name: 'response_time_ms', type: 'NUMERIC(8,2)', notes: 'P95 service response latency' },
      { name: 'error_rate_pct', type: 'NUMERIC(5,3)', notes: '5xx / failed request percentage' },
    ],
  },
  {
    tableName: 'failures',
    description: 'Historical incident and outage records used to construct supervised future-horizon failure labels.',
    rowCountDemo: 142,
    grain: '1 row per incident_id',
    primaryKey: 'incident_id',
    columns: [
      { name: 'incident_id', type: 'VARCHAR(32)', notes: 'Unique failure event ID' },
      { name: 'server_id', type: 'VARCHAR(32)', notes: 'Foreign key -> servers.server_id' },
      { name: 'failure_start_ts', type: 'TIMESTAMP', notes: 'Verified incident onset timestamp' },
      { name: 'failure_mode', type: 'VARCHAR(64)', notes: 'Categorized root failure class' },
      { name: 'severity', type: 'VARCHAR(16)', notes: 'high | critical' },
      { name: 'mttr_minutes', type: 'INTEGER', notes: 'Mean time to recovery in minutes' },
    ],
  },
  {
    tableName: 'model_outputs',
    description: 'Persisted predictions, anomaly scores, forecast horizons, and serialized SHAP attributions consumed by Power BI.',
    rowCountDemo: 1440,
    grain: '1 row per (server_id, scored_at, model_version)',
    primaryKey: '(server_id, scored_at, model_version)',
    columns: [
      { name: 'server_id', type: 'VARCHAR(32)', notes: 'Foreign key -> servers.server_id' },
      { name: 'scored_at', type: 'TIMESTAMP', notes: 'Inference batch timestamp' },
      { name: 'anomaly_score', type: 'NUMERIC(4,3)', notes: 'Unsupervised anomaly score [0..1]' },
      { name: 'failure_risk_score', type: 'NUMERIC(4,3)', notes: 'Calibrated failure probability [0..1]' },
      { name: 'top_shap_feature', type: 'VARCHAR(64)', notes: 'Dominant backward-looking SHAP driver' },
      { name: 'model_version', type: 'VARCHAR(24)', notes: 'Model artifact identifier' },
    ],
  },
];

const forecastEvaluations: ForecastEvaluationMetric[] = [
  {
    targetMetric: 'CPU Utilization',
    modelName: 'Ridge Lag Regressor (Demo)',
    maePct: 2.84,
    rmsePct: 3.71,
    mapePct: 4.9,
    horizonEvaluated: '14-day rolling validation',
  },
  {
    targetMetric: 'Memory Utilization',
    modelName: 'Gradient Boosted Regressor (Demo)',
    maePct: 2.15,
    rmsePct: 2.94,
    mapePct: 3.4,
    horizonEvaluated: '14-day rolling validation',
  },
  {
    targetMetric: 'Disk Utilization',
    modelName: 'Holt-Winters Linear Trend (Demo)',
    maePct: 1.42,
    rmsePct: 1.88,
    mapePct: 2.3,
    horizonEvaluated: '14-day rolling validation',
  },
];

const datasetOverview: DatasetOverviewSummary = {
  simulatedServers: 20,
  telemetryRecords: 57600,
  timeRangeLabel: '90-Day Synthetic Window (Illustrative)',
  samplingInterval: '5 minutes (aggregated hourly in UI)',
  leakagePolicy: 'Strictly backward-looking rolling windows and lags only',
};

const datasetQuality: DatasetQualityIndicator[] = [
  {
    checkName: 'Schema Integrity (4 Canonical Tables)',
    status: 'passed',
    valueLabel: '100% Matched',
    notes: 'servers, telemetry, failures, and model_outputs columns validated.',
  },
  {
    checkName: 'Missing Timestamp Rate',
    status: 'passed',
    valueLabel: '0.00% (Demo)',
    notes: 'Uniform 5-minute UTC cadence across all 20 simulated servers.',
  },
  {
    checkName: 'Future Leakage Guardrail',
    status: 'passed',
    valueLabel: 'Verified Backward-Only',
    notes: 'No centered windows or forward-shifted features allowed in pipeline design.',
  },
  {
    checkName: 'Backend ML Pipeline Execution',
    status: 'planned',
    valueLabel: 'Scheduled Next Phase',
    notes: 'Synthetic scenario generation and model training will run in backend phase.',
  },
];

const plannedScenarios: PlannedFailureScenario[] = [
  {
    id: 'scen-01',
    name: 'Memory Leak',
    targetMetrics: 'memory_utilization, swap_io, response_time_ms',
    injectionProfile: 'Monotonic +0.8% to +1.5%/hr heap growth leading to OOM exhaustion',
    expectedLeadSignal: 'Positive mem_roll_slope_6h and rising mem_roll_min_12h',
    executionStatus: 'Planned (Not Executed)',
  },
  {
    id: 'scen-02',
    name: 'CPU Saturation',
    targetMetrics: 'cpu_utilization, response_time_ms, error_rate_pct',
    injectionProfile: 'Sustained >90% compute load spike causing thread-pool queuing',
    expectedLeadSignal: 'Elevated cpu_roll_mean_6h followed by p95_latency_roll_max_3h',
    executionStatus: 'Planned (Not Executed)',
  },
  {
    id: 'scen-03',
    name: 'Disk Exhaustion',
    targetMetrics: 'disk_utilization, disk_io_wait, error_rate_pct',
    injectionProfile: 'Steady log/wal volume accumulation crossing 90% write-stall threshold',
    expectedLeadSignal: 'Rising disk_util_lag_1h and sustained 24h positive disk slope',
    executionStatus: 'Planned (Not Executed)',
  },
  {
    id: 'scen-04',
    name: 'Network Spike',
    targetMetrics: 'network_mbps, packet_retransmits, error_rate_pct',
    injectionProfile: 'Abrupt ingress/egress burst inducing socket saturation & 5xx timeouts',
    expectedLeadSignal: 'Spike in net_retrans_roll_std_6h and error_rate_lag_1h',
    executionStatus: 'Planned (Not Executed)',
  },
];

const experiments: ExperimentRun[] = [
  {
    runId: 'exp-demo-xgb-24',
    timestamp: '2026-12-04 18:10 UTC',
    modelName: 'XGBoost Classifier',
    modelVersion: 'xgb-v2.4-demo',
    featureSetVersion: 'feat_v3_strict_backward',
    backwardWindowSpec: '1h lag + 3h / 6h / 12h / 24h trailing rolling stats',
    leakageCheckPassed: true,
    prAuc: 0.872,
    rocAuc: 0.934,
    status: 'completed_demo',
    notes: 'Illustrative demo metric only — isotonic calibration planned for backend ML phase.',
  },
  {
    runId: 'exp-demo-rf-18',
    timestamp: '2026-12-03 21:45 UTC',
    modelName: 'Random Forest Classifier',
    modelVersion: 'rf-v1.8-demo',
    featureSetVersion: 'feat_v3_strict_backward',
    backwardWindowSpec: '1h lag + 3h / 6h / 12h / 24h trailing rolling stats',
    leakageCheckPassed: true,
    prAuc: 0.818,
    rocAuc: 0.902,
    status: 'baseline_demo',
    notes: 'Illustrative tree ensemble benchmark on identical time-ordered split.',
  },
  {
    runId: 'exp-plan-xgb-real',
    timestamp: 'Scheduled Next Milestone',
    modelName: 'XGBoost + TreeSHAP (Production Run)',
    modelVersion: 'xgb-v1.0-pending',
    featureSetVersion: 'feat_v3_strict_backward',
    backwardWindowSpec: '1h lag + 3h / 6h / 12h / 24h trailing rolling stats',
    leakageCheckPassed: true,
    prAuc: 0.0,
    rocAuc: 0.0,
    status: 'planned',
    notes: 'Planned Python pipeline run on synthetic 4-scenario failure dataset (not yet executed).',
  },
];

export const MOCK_INFRASTRUCTURE_DATASET: InfrastructureDataset = {
  notice: {
    isDemonstrationData: true,
    label: 'DEMO DATA — Illustrative Prototype',
    description:
      'All telemetry, alerts, anomaly scores, failure probabilities, capacity forecasts, SHAP attributions, and model evaluation metrics shown here are synthetic demonstration values — not actual ML experiment results.',
    powerBiBoundaryNote:
      'Power BI Desktop remains the primary academic analytics deliverable. This React application is the supporting interactive prototype.',
  },
  lastRefreshed: '2026-12-04 19:52 UTC',
  servers,
  alerts,
  serverEvents,
  fleetTelemetryByRange,
  serverTelemetryMap,
  anomalies,
  anomalyScoreDistribution,
  failurePredictions,
  predictionHistory,
  forecastsByServer,
  globalShapFeatures,
  localShapByServer,
  modelEvaluations,
  forecastEvaluations,
  rocCurve,
  calibrationCurve,
  confusionMatrix,
  schemaTables,
  datasetOverview,
  datasetQuality,
  plannedScenarios,
  experiments,
};
