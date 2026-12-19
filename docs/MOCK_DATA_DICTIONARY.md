# Mock Data Dictionary

All data rendered in the frontend prototype is synthetic demonstration data stored centrally in `frontend/src/data/mockInfrastructureData.ts` and exported by domain from `frontend/src/data/mock/index.ts`.

## 1. Simulated Servers (`servers` — 20 Nodes)
| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | `string` | Canonical identifier (`srv-01` .. `srv-20`) |
| `hostname` | `string` | Hostname across `Application`, `Database`, `Cache`, `Message Broker`, `ML Compute`, `API Gateway` roles |
| `environment` | `'production' \| 'staging' \| 'analytics'` | Deployment environment |
| `region` | `string` | `ap-south-1`, `us-east-1`, `eu-west-1` |
| `cpuUtilization` | `number` | Current CPU % `[0..100]` |
| `memoryUtilization` | `number` | Current RAM % `[0..100]` |
| `diskUtilization` | `number` | Current Disk % `[0..100]` |
| `networkTrafficMbps` | `number` | Combined ingress/egress throughput (Mbps) |
| `responseTimeMs` | `number` | P95 service latency (ms) |
| `errorRatePct` | `number` | HTTP 5xx / failure rate (%) |
| `status` | `'healthy' \| 'warning' \| 'critical'` | Derived operational state |
| `anomalyScore` | `number` | Normalized unsupervised anomaly score `[0..1]` |
| `failureRiskScore` | `number` | Illustrative failure probability `[0..1]` |

## 2. Time-Series Telemetry (`fleetTelemetryByRange` & `serverTelemetryMap`)
- Deterministic series generated across `'24h'`, `'7d'`, `'14d'`, and `'30d'` ranges.
- Contains `cpuUtilization`, `memoryUtilization`, `diskUtilization`, `networkTrafficMbps`, `responseTimeMs`, `errorRatePct`, `anomalyScore`, and `failureRiskScore`.

## 3. Alerts (`alerts`) & Server Events (`serverEvents`)
- `alerts`: 6 fleet alerts (`active` / `acknowledged`) surfaced in the header notification popover and Infrastructure Overview.
- `serverEvents`: 3 recent operational/model-scoring events per server (`60` records total) surfaced on Server Monitoring.

## 4. Anomalies (`anomalies` & `anomalyScoreDistribution`)
- 8 detected anomaly events across `Isolation Forest`, `Rolling Z-Score`, and `XGBoost Residual` detectors with `medium`, `high`, and `critical` severity levels.
- `anomalyScoreDistribution`: 4-bucket histogram across `[0.00–0.29, 0.30–0.49, 0.50–0.69, 0.70–1.00]`.

## 5. Failure Predictions & History (`failurePredictions`, `predictionHistory`)
- Ranked risk table with `confidencePct`, `horizonHours`, `predictedMode`, `topDriver`, and `recommendedAction`.
- `predictionHistory`: Historical batch scoring snapshots (`scoredAt`, `failureProbability`, `modelVersion`).

## 6. Resource Forecasts (`forecastsByServer`)
- Per-server `cpuByHorizon`, `memoryByHorizon`, and `diskByHorizon` across `'7d'`, `'14d'`, and `'30d'` horizons, including historical baseline (`D-6`..`D0`), projected values, 90% confidence bounds (`lowerBound`, `upperBound`), and 90% capacity threshold ETAs.

## 7. Explainable AI (`globalShapFeatures`, `localShapByServer`)
- Global Mean `|SHAP|` ranking and per-server signed local SHAP contributions (`mem_roll_slope_6h`, `cpu_roll_mean_6h`, `error_rate_lag_1h`, `p95_latency_roll_max_3h`, `disk_util_lag_1h`, `anomaly_score_roll_mean_3h`).
- All engineered feature names represent strictly backward-looking rolling windows or lags.

## 8. Model Evaluation & Planned Scenarios (`modelEvaluations`, `forecastEvaluations`, `plannedScenarios`, `experiments`)
- Classification demo metrics (`ROC-AUC`, `PR-AUC`, `F1`, `Precision`, `Recall`, `Brier Score`, `Confusion Matrix`).
- Forecast regression demo metrics (`MAE`, `RMSE`, `MAPE` for CPU, Memory, Disk).
- 4 planned failure scenarios (`Memory Leak`, `CPU Saturation`, `Disk Exhaustion`, `Network Spike`) marked as `Planned (Not Executed)`.
