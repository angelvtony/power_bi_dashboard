# Power BI Desktop Dashboard Plan

Power BI Desktop is the **primary academic analytics deliverable** for this M.Tech project. The React application serves only as a supporting interactive prototype and does not replace Power BI.

## 1. Proposed Star Schema Data Model

### Dimension Table
- **`servers`** (Grain: 1 row per `server_id`, Primary Key: `server_id`)
  - Columns: `server_id`, `hostname`, `region`, `availability_zone`, `role`, `environment`, `os_version`, `vcpu_count`, `memory_total_gb`, `disk_total_tb`

### Fact Tables
- **`telemetry`** (Grain: 1 row per `(server_id, timestamp)`)
  - Columns: `server_id` (FK), `timestamp`, `cpu_utilization`, `memory_utilization`, `disk_utilization`, `network_mbps`, `response_time_ms`, `error_rate_pct`
- **`failures`** (Grain: 1 row per `incident_id`)
  - Columns: `incident_id` (PK), `server_id` (FK), `failure_start_ts`, `failure_mode`, `severity`, `mttr_minutes`
- **`model_outputs`** (Grain: 1 row per `(server_id, scored_at, model_version)`)
  - Columns: `server_id` (FK), `scored_at`, `anomaly_score`, `failure_risk_score`, `predicted_failure_mode`, `top_shap_feature`, `top_shap_value`, `model_version`

### Relationships
- `servers[server_id]` `1 -> *` `telemetry[server_id]` (Single cross-filter direction)
- `servers[server_id]` `1 -> *` `failures[server_id]` (Single cross-filter direction)
- `servers[server_id]` `1 -> *` `model_outputs[server_id]` (Single cross-filter direction)
- Dedicated **`Date/Time`** dimension linked to `telemetry[timestamp]`, `failures[failure_start_ts]`, and `model_outputs[scored_at]`.

---

## 2. Core Metrics & KPI Definitions
- **Total Monitored Servers**: Distinct count of `servers[server_id]`.
- **High-Risk Server Count**: Count of servers whose latest `model_outputs[failure_risk_score] >= 0.55`.
- **Anomalous Server Count**: Count of servers whose latest `model_outputs[anomaly_score] >= 0.60`.
- **Mean CPU / Memory / Disk Utilization**: Average across selected time window and region slicer.
- **Incident MTTR (Hours)**: Mean `failures[mttr_minutes] / 60`.

---

## 3. Sample DAX Measures

```dax
Total Servers = DISTINCTCOUNT(servers[server_id])

Avg CPU Utilization = AVERAGE(telemetry[cpu_utilization])

Avg Memory Utilization = AVERAGE(telemetry[memory_utilization])

Latest Failure Risk Score =
VAR MaxScoredAt = MAX(model_outputs[scored_at])
RETURN
CALCULATE(
    AVERAGE(model_outputs[failure_risk_score]),
    model_outputs[scored_at] = MaxScoredAt
)

High Risk Server Count =
COUNTROWS(
    FILTER(
        VALUES(servers[server_id]),
        [Latest Failure Risk Score] >= 0.55
    )
)

Active Anomaly Count =
COUNTROWS(
    FILTER(
        VALUES(servers[server_id]),
        CALCULATE(MAX(model_outputs[anomaly_score])) >= 0.60
    )
)

Mean MTTR Hours = DIVIDE(AVERAGE(failures[mttr_minutes]), 60, 0)
```

---

## 4. Planned Power BI Pages (4 Report Pages)

### Page 1: Infrastructure Overview
- **KPI Cards**: Total Servers, Healthy %, High-Risk Servers, Active Anomalies, Avg CPU %, Avg Memory %.
- **Visuals**:
  - Clustered Bar Chart: Health & Risk Distribution by Role / Region.
  - Multi-Line Chart: Fleet Avg CPU & Memory Utilization over Time.
  - Summary Matrix: Top High-Risk Servers sorted by `[Latest Failure Risk Score]`.
- **Slicers**: `Region`, `Environment`, `Role`, `Date Range`.

### Page 2: Server Monitoring
- **KPI Cards**: Selected Server CPU %, Memory %, Disk %, P95 Latency (ms), Error Rate (%).
- **Visuals**:
  - Synchronized Line Charts: CPU, Memory, Disk, Network Mbps, Latency, and Error Rate for the selected node.
  - Incident Table: Historical records from `failures` for drill-through analysis.
- **Slicers**: `Hostname` (Single-select or dropdown), `Region`, `Date/Time`.

### Page 3: Predictive Analytics
- **KPI Cards**: Critical Risk Nodes, High Risk Nodes, Mean Failure Probability, Historical Incidents Count.
- **Visuals**:
  - Scatter Plot: `anomaly_score` (X) vs `failure_risk_score` (Y) sized by `vcpu_count` and colored by `role`.
  - Line Chart: Rolling Failure Risk Trajectory by `model_version`.
  - Conditional-Formatted Table: Server Failure Risk Ranking with `predicted_failure_mode`.
- **Slicers**: `Risk Band`, `Model Version`, `Region`, `Date Range`.

### Page 4: Explainable AI
- **KPI Cards**: Top Global Driver, Selected Node Predicted Risk, Positive Drivers Count.
- **Visuals**:
  - Horizontal Bar Chart: Global Feature Importance (`Mean |SHAP|` across `model_outputs`).
  - Tornado / Diverging Bar Chart: Server-level SHAP Feature Contributions (positive vs negative impact).
  - Reference Table: Backward-looking feature definitions (`_roll_mean_6h`, `_lag_1h`, `_slope_6h`) paired with observed values.
- **Slicers**: `Hostname`, `Model Version`, `Scored Date`.
