# API Integration Plan

## Purpose
The React frontend isolates all data access behind typed service interfaces defined in `frontend/src/services/apiServices.ts` and `frontend/src/services/infrastructureService.ts`. Today, every service uses deterministic mock implementations (`mockApiServices`). When the backend data/ML layer is implemented, these implementations can be swapped for HTTP/JSON clients without rewriting UI pages or chart components.

## Service Interfaces & Planned Endpoints

| Frontend Interface | Method | Planned Endpoint | Source Table(s) |
| :--- | :--- | :--- | :--- |
| `ServerTelemetryService` | `listServers()` | `GET /api/v1/servers` | `servers`, latest `telemetry`, `model_outputs` |
| `ServerTelemetryService` | `getServerById(id)` | `GET /api/v1/servers/{id}` | `servers`, `telemetry` |
| `ServerTelemetryService` | `getServerTelemetry(id, range)` | `GET /api/v1/servers/{id}/telemetry?range={range}` | `telemetry` |
| `ServerTelemetryService` | `getServerEvents(id)` | `GET /api/v1/servers/{id}/events` | `failures`, `model_outputs` |
| `AlertService` | `listAlerts()` | `GET /api/v1/alerts` | `model_outputs`, threshold rules |
| `AnomalyService` | `listAnomalies(serverId?)` | `GET /api/v1/anomalies?server_id={id}` | `model_outputs` |
| `PredictionService` | `listFailurePredictions()` | `GET /api/v1/predictions` | `model_outputs` |
| `PredictionService` | `listPredictionHistory(serverId?)` | `GET /api/v1/predictions/history` | `model_outputs` |
| `ForecastService` | `getServerForecast(id)` | `GET /api/v1/forecasts/{id}` | `model_outputs` |
| `ExplainabilityService` | `getGlobalShapImportance()` | `GET /api/v1/explainability/global` | `model_outputs` (aggregated SHAP) |
| `ExplainabilityService` | `getLocalShapExplanation(id)` | `GET /api/v1/explainability/servers/{id}` | `model_outputs` (SHAP JSON) |
| `ModelEvaluationService` | `listModelMetrics()` | `GET /api/v1/models/evaluation` | Offline evaluation artifacts |
| `ModelEvaluationService` | `listForecastMetrics()` | `GET /api/v1/models/forecast-evaluation` | Offline evaluation artifacts |
| `ExperimentService` | `listExperiments()` | `GET /api/v1/experiments` | Experiment metadata registry |
| `ExperimentService` | `listPlannedScenarios()` | `GET /api/v1/experiments/scenarios` | Simulation configuration |

## Migration Steps for Backend Integration
1. Implement an `httpApiServices` object adhering to `InfrastructureServiceRegistry` in `frontend/src/services/apiServices.ts` using `fetch` with a configurable `VITE_API_BASE_URL` environment variable.
2. Validate JSON payloads against the TypeScript types in `frontend/src/types/infrastructure.ts`.
3. Switch the exported provider in `InfrastructureContext.tsx` / `infrastructureService.ts` from `mockApiServices` to `httpApiServices` (with optional fallback toggle).
4. Ensure all backend feature engineering remains strictly backward-looking (no future leakage) and writes canonical outputs to `servers`, `telemetry`, `failures`, and `model_outputs`.
