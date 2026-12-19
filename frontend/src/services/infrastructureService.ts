import { MOCK_INFRASTRUCTURE_DATASET } from '../data/mockInfrastructureData';
import type {
  AnomalyEvent,
  DateRangeOption,
  FailurePrediction,
  InfrastructureDataset,
  ModelEvaluationMetric,
  ServerForecastBundle,
  ServerRecord,
  ServerShapExplanation,
  TelemetryPoint,
} from '../types/infrastructure';

export interface ServerQueryParams {
  search?: string;
  region?: string;
  role?: string;
  status?: string;
}

export interface InfrastructureApiService {
  readonly mode: 'mock' | 'api';
  getDashboardDataset(): Promise<InfrastructureDataset>;
  getServers(params?: ServerQueryParams): Promise<ServerRecord[]>;
  getServerById(serverId: string): Promise<ServerRecord | null>;
  getTelemetry(serverId: string | 'fleet', range: DateRangeOption): Promise<TelemetryPoint[]>;
  getAnomalies(serverId?: string): Promise<AnomalyEvent[]>;
  getFailurePredictions(serverId?: string): Promise<FailurePrediction[]>;
  getForecast(serverId: string): Promise<ServerForecastBundle | null>;
  getLocalShap(serverId: string): Promise<ServerShapExplanation | null>;
  getModelEvaluations(): Promise<ModelEvaluationMetric[]>;
}

/**
 * Demonstration service implementation backed by centralized mock data.
 * Designed so tomorrow's Python / PostgreSQL / JSON data layer can implement
 * `InfrastructureApiService` without modifying page or chart components.
 */
class MockInfrastructureService implements InfrastructureApiService {
  readonly mode = 'mock' as const;

  async getDashboardDataset(): Promise<InfrastructureDataset> {
    return Promise.resolve(MOCK_INFRASTRUCTURE_DATASET);
  }

  async getServers(params?: ServerQueryParams): Promise<ServerRecord[]> {
    let list = MOCK_INFRASTRUCTURE_DATASET.servers;
    if (params?.region && params.region !== 'all') {
      list = list.filter((s) => s.region === params.region);
    }
    if (params?.role && params.role !== 'all') {
      list = list.filter((s) => s.role === params.role);
    }
    if (params?.status && params.status !== 'all') {
      list = list.filter((s) => s.status === params.status);
    }
    if (params?.search && params.search.trim()) {
      const q = params.search.trim().toLowerCase();
      list = list.filter(
        (s) =>
          s.hostname.toLowerCase().includes(q) ||
          s.id.toLowerCase().includes(q) ||
          s.ipAddress.toLowerCase().includes(q) ||
          s.region.toLowerCase().includes(q) ||
          s.role.toLowerCase().includes(q)
      );
    }
    return Promise.resolve(list);
  }

  async getServerById(serverId: string): Promise<ServerRecord | null> {
    const match = MOCK_INFRASTRUCTURE_DATASET.servers.find((s) => s.id === serverId);
    return Promise.resolve(match ?? null);
  }

  async getTelemetry(serverId: string | 'fleet', range: DateRangeOption): Promise<TelemetryPoint[]> {
    if (serverId === 'fleet') {
      return Promise.resolve(MOCK_INFRASTRUCTURE_DATASET.fleetTelemetryByRange[range]);
    }
    return Promise.resolve(
      MOCK_INFRASTRUCTURE_DATASET.serverTelemetryMap[serverId]?.[range] ??
        MOCK_INFRASTRUCTURE_DATASET.fleetTelemetryByRange[range]
    );
  }

  async getAnomalies(serverId?: string): Promise<AnomalyEvent[]> {
    const all = MOCK_INFRASTRUCTURE_DATASET.anomalies;
    if (!serverId || serverId === 'all') {
      return Promise.resolve(all);
    }
    return Promise.resolve(all.filter((a) => a.serverId === serverId));
  }

  async getFailurePredictions(serverId?: string): Promise<FailurePrediction[]> {
    const all = MOCK_INFRASTRUCTURE_DATASET.failurePredictions;
    if (!serverId || serverId === 'all') {
      return Promise.resolve(all);
    }
    return Promise.resolve(all.filter((p) => p.serverId === serverId));
  }

  async getForecast(serverId: string): Promise<ServerForecastBundle | null> {
    return Promise.resolve(MOCK_INFRASTRUCTURE_DATASET.forecastsByServer[serverId] ?? null);
  }

  async getLocalShap(serverId: string): Promise<ServerShapExplanation | null> {
    return Promise.resolve(MOCK_INFRASTRUCTURE_DATASET.localShapByServer[serverId] ?? null);
  }

  async getModelEvaluations(): Promise<ModelEvaluationMetric[]> {
    return Promise.resolve(MOCK_INFRASTRUCTURE_DATASET.modelEvaluations);
  }
}

export const infrastructureService: InfrastructureApiService = new MockInfrastructureService();
