import {
  MOCK_INFRASTRUCTURE_DATASET,
  mockAlerts,
  mockAnomalies,
  mockExperiments,
  mockFailurePredictions,
  mockFleetTelemetry,
  mockForecastEvaluations,
  mockForecasts,
  mockGlobalShap,
  mockLocalShap,
  mockModelEvaluations,
  mockPlannedScenarios,
  mockPredictionHistory,
  mockServerEvents,
  mockServers,
  mockServerTelemetry,
} from '../data/mock';
import type {
  AlertRecord,
  AnomalyEvent,
  DateRangeOption,
  ExperimentRun,
  FailurePrediction,
  ForecastEvaluationMetric,
  ModelEvaluationMetric,
  PlannedFailureScenario,
  PredictionHistoryEntry,
  ServerEventRecord,
  ServerForecastBundle,
  ServerRecord,
  ServerShapExplanation,
  ShapFeatureContribution,
  TelemetryPoint,
} from '../types/infrastructure';

export interface ServerTelemetryService {
  listServers(): Promise<ServerRecord[]>;
  getServerById(serverId: string): Promise<ServerRecord | null>;
  getFleetTelemetry(range: DateRangeOption): Promise<TelemetryPoint[]>;
  getServerTelemetry(serverId: string, range: DateRangeOption): Promise<TelemetryPoint[]>;
  getServerEvents(serverId: string): Promise<ServerEventRecord[]>;
}

export interface AlertService {
  listAlerts(): Promise<AlertRecord[]>;
}

export interface AnomalyService {
  listAnomalies(serverId?: string): Promise<AnomalyEvent[]>;
}

export interface PredictionService {
  listFailurePredictions(): Promise<FailurePrediction[]>;
  listPredictionHistory(serverId?: string): Promise<PredictionHistoryEntry[]>;
}

export interface ForecastService {
  getServerForecast(serverId: string): Promise<ServerForecastBundle | null>;
}

export interface ExplainabilityService {
  getGlobalShapImportance(): Promise<ShapFeatureContribution[]>;
  getLocalShapExplanation(serverId: string): Promise<ServerShapExplanation | null>;
}

export interface ModelEvaluationService {
  listModelMetrics(): Promise<ModelEvaluationMetric[]>;
  listForecastMetrics(): Promise<ForecastEvaluationMetric[]>;
}

export interface ExperimentService {
  listExperiments(): Promise<ExperimentRun[]>;
  listPlannedScenarios(): Promise<PlannedFailureScenario[]>;
}

export interface InfrastructureServiceRegistry {
  telemetry: ServerTelemetryService;
  alerts: AlertService;
  anomalies: AnomalyService;
  predictions: PredictionService;
  forecasts: ForecastService;
  explainability: ExplainabilityService;
  modelEvaluation: ModelEvaluationService;
  experiments: ExperimentService;
}

export const mockApiServices: InfrastructureServiceRegistry = {
  telemetry: {
    listServers: async () => Promise.resolve(mockServers),
    getServerById: async (serverId) =>
      Promise.resolve(mockServers.find((s) => s.id === serverId) ?? null),
    getFleetTelemetry: async (range) => Promise.resolve(mockFleetTelemetry[range]),
    getServerTelemetry: async (serverId, range) =>
      Promise.resolve(mockServerTelemetry[serverId]?.[range] ?? mockFleetTelemetry[range]),
    getServerEvents: async (serverId) =>
      Promise.resolve(mockServerEvents.filter((e) => e.serverId === serverId)),
  },
  alerts: {
    listAlerts: async () => Promise.resolve(mockAlerts),
  },
  anomalies: {
    listAnomalies: async (serverId) =>
      Promise.resolve(
        serverId && serverId !== 'all'
          ? mockAnomalies.filter((a) => a.serverId === serverId)
          : mockAnomalies
      ),
  },
  predictions: {
    listFailurePredictions: async () => Promise.resolve(mockFailurePredictions),
    listPredictionHistory: async (serverId) =>
      Promise.resolve(
        serverId && serverId !== 'all'
          ? mockPredictionHistory.filter((p) => p.serverId === serverId)
          : mockPredictionHistory
      ),
  },
  forecasts: {
    getServerForecast: async (serverId) => Promise.resolve(mockForecasts[serverId] ?? null),
  },
  explainability: {
    getGlobalShapImportance: async () => Promise.resolve(mockGlobalShap),
    getLocalShapExplanation: async (serverId) =>
      Promise.resolve(mockLocalShap[serverId] ?? null),
  },
  modelEvaluation: {
    listModelMetrics: async () => Promise.resolve(mockModelEvaluations),
    listForecastMetrics: async () => Promise.resolve(mockForecastEvaluations),
  },
  experiments: {
    listExperiments: async () => Promise.resolve(mockExperiments),
    listPlannedScenarios: async () => Promise.resolve(mockPlannedScenarios),
  },
};

export function getDemoDatasetSnapshot() {
  return MOCK_INFRASTRUCTURE_DATASET;
}
