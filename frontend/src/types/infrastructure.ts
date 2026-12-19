export type ServerStatus = 'healthy' | 'warning' | 'critical';

export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';

export type EnvironmentType = 'production' | 'staging' | 'analytics';

export type ServerRole =
  | 'Application'
  | 'Database'
  | 'Cache'
  | 'Message Broker'
  | 'ML Compute'
  | 'API Gateway';

export type DateRangeOption = '24h' | '7d' | '14d' | '30d';

export type ForecastHorizonOption = '7d' | '14d' | '30d';

export interface ServerRecord {
  id: string;
  hostname: string;
  ipAddress: string;
  region: string;
  availabilityZone: string;
  role: ServerRole;
  environment: EnvironmentType;
  osVersion: string;
  vcpuCount: number;
  memoryTotalGb: number;
  diskTotalTb: number;
  status: ServerStatus;
  riskLevel: RiskLevel;
  uptimeHours: number;
  cpuUtilization: number;
  memoryUtilization: number;
  diskUtilization: number;
  networkTrafficMbps: number;
  responseTimeMs: number;
  errorRatePct: number;
  anomalyScore: number; // 0.00 - 1.00
  failureRiskScore: number; // 0.00 - 1.00
  predictedFailureMode: string;
  estimatedLeadTimeHours: number | null;
  lastHeartbeat: string;
}

export interface TelemetryPoint {
  timestamp: string;
  label: string;
  cpuUtilization: number;
  memoryUtilization: number;
  diskUtilization: number;
  networkTrafficMbps: number;
  responseTimeMs: number;
  errorRatePct: number;
  anomalyScore: number;
  failureRiskScore: number;
}

export interface AlertRecord {
  id: string;
  serverId: string;
  hostname: string;
  title: string;
  category: 'Resource' | 'Anomaly' | 'Failure Risk' | 'Latency';
  severity: 'warning' | 'critical';
  timestamp: string;
  status: 'active' | 'acknowledged';
  metricValue: string;
}

export interface ServerEventRecord {
  id: string;
  serverId: string;
  timestamp: string;
  eventType: 'Telemetry Alert' | 'Threshold Crossing' | 'Config Sync' | 'Model Scoring';
  severity: 'info' | 'warning' | 'critical';
  message: string;
}

export interface AnomalyEvent {
  id: string;
  serverId: string;
  hostname: string;
  timestamp: string;
  metric: 'CPU' | 'Memory' | 'Disk I/O' | 'Response Time' | 'Error Rate' | 'Network';
  observedValue: string;
  expectedRange: string;
  anomalyScore: number;
  severity: 'medium' | 'high' | 'critical';
  detector: 'Isolation Forest' | 'Rolling Z-Score' | 'XGBoost Residual';
  acknowledged: boolean;
  summary: string;
}

export interface AnomalyScoreBucket {
  rangeLabel: string;
  count: number;
  severityBand: 'low' | 'medium' | 'high' | 'critical';
}

export interface FailurePrediction {
  serverId: string;
  hostname: string;
  role: ServerRole;
  region: string;
  failureRiskScore: number;
  riskLevel: RiskLevel;
  confidencePct: number;
  horizonHours: number;
  predictedMode: string;
  topDriver: string;
  recommendedAction: string;
  modelVersion: string;
}

export interface PredictionHistoryEntry {
  id: string;
  scoredAt: string;
  serverId: string;
  hostname: string;
  horizonHours: number;
  failureProbability: number;
  riskLevel: RiskLevel;
  predictedMode: string;
  modelVersion: string;
}

export interface ForecastPoint {
  dateLabel: string;
  actual?: number;
  forecast?: number;
  lowerBound?: number;
  upperBound?: number;
  capacityThreshold: number;
}

export interface ServerForecastBundle {
  serverId: string;
  hostname: string;
  cpuCapacityEtaDays: number | null;
  memoryCapacityEtaDays: number | null;
  diskCapacityEtaDays: number | null;
  cpuByHorizon: Record<ForecastHorizonOption, ForecastPoint[]>;
  memoryByHorizon: Record<ForecastHorizonOption, ForecastPoint[]>;
  diskByHorizon: Record<ForecastHorizonOption, ForecastPoint[]>;
}

export interface ShapFeatureContribution {
  featureName: string;
  displayName: string;
  featureValue: string;
  shapValue: number; // signed impact on log-odds / risk
  absImportance: number;
  direction: 'increases_risk' | 'decreases_risk';
  windowType: string;
}

export interface ServerShapExplanation {
  serverId: string;
  hostname: string;
  baseValue: number;
  predictedRisk: number;
  contributions: ShapFeatureContribution[];
}

export interface ModelEvaluationMetric {
  modelId: string;
  modelName: string;
  modelFamily: string;
  isPrimary: boolean;
  rocAuc: number;
  prAuc: number;
  f1Score: number;
  precision: number;
  recall: number;
  brierScore: number;
  falseAlarmRate: number;
  avgLeadTimeHours: number;
  trainingWindow: string;
}

export interface ForecastEvaluationMetric {
  targetMetric: 'CPU Utilization' | 'Memory Utilization' | 'Disk Utilization';
  modelName: string;
  maePct: number;
  rmsePct: number;
  mapePct: number;
  horizonEvaluated: string;
}

export interface RocCurvePoint {
  fpr: number;
  xgboost: number;
  randomForest: number;
  logisticRegression: number;
}

export interface CalibrationPoint {
  predictedProb: number;
  observedFreq: number;
  ideal: number;
}

export interface ConfusionMatrixData {
  modelName: string;
  truePositive: number;
  falsePositive: number;
  trueNegative: number;
  falseNegative: number;
}

export interface SchemaTableDefinition {
  tableName: 'servers' | 'telemetry' | 'failures' | 'model_outputs';
  description: string;
  rowCountDemo: number;
  grain: string;
  primaryKey: string;
  columns: {
    name: string;
    type: string;
    notes: string;
  }[];
}

export interface PlannedFailureScenario {
  id: string;
  name: 'Memory Leak' | 'CPU Saturation' | 'Disk Exhaustion' | 'Network Spike';
  targetMetrics: string;
  injectionProfile: string;
  expectedLeadSignal: string;
  executionStatus: 'Planned (Not Executed)';
}

export interface DatasetOverviewSummary {
  simulatedServers: number;
  telemetryRecords: number;
  timeRangeLabel: string;
  samplingInterval: string;
  leakagePolicy: string;
}

export interface DatasetQualityIndicator {
  checkName: string;
  status: 'passed' | 'planned';
  valueLabel: string;
  notes: string;
}

export interface ExperimentRun {
  runId: string;
  timestamp: string;
  modelName: string;
  modelVersion: string;
  featureSetVersion: string;
  backwardWindowSpec: string;
  leakageCheckPassed: boolean;
  prAuc: number;
  rocAuc: number;
  status: 'planned' | 'completed_demo' | 'baseline_demo';
  notes: string;
}

export interface DemoDataNotice {
  isDemonstrationData: boolean;
  label: string;
  description: string;
  powerBiBoundaryNote: string;
}

export interface InfrastructureDataset {
  notice: DemoDataNotice;
  lastRefreshed: string;
  servers: ServerRecord[];
  alerts: AlertRecord[];
  serverEvents: ServerEventRecord[];
  fleetTelemetryByRange: Record<DateRangeOption, TelemetryPoint[]>;
  serverTelemetryMap: Record<string, Record<DateRangeOption, TelemetryPoint[]>>;
  anomalies: AnomalyEvent[];
  anomalyScoreDistribution: AnomalyScoreBucket[];
  failurePredictions: FailurePrediction[];
  predictionHistory: PredictionHistoryEntry[];
  forecastsByServer: Record<string, ServerForecastBundle>;
  globalShapFeatures: ShapFeatureContribution[];
  localShapByServer: Record<string, ServerShapExplanation>;
  modelEvaluations: ModelEvaluationMetric[];
  forecastEvaluations: ForecastEvaluationMetric[];
  rocCurve: RocCurvePoint[];
  calibrationCurve: CalibrationPoint[];
  confusionMatrix: ConfusionMatrixData;
  schemaTables: SchemaTableDefinition[];
  datasetOverview: DatasetOverviewSummary;
  datasetQuality: DatasetQualityIndicator[];
  plannedScenarios: PlannedFailureScenario[];
  experiments: ExperimentRun[];
}
