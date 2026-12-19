# AI-Driven Infrastructure Failure Prediction with Explainable Machine Learning & Interactive Power BI Dashboard

Repository: [https://github.com/angelvtony/power_bi_dashboard](https://github.com/angelvtony/power_bi_dashboard)

An M.Tech project combining modular infrastructure telemetry analytics, explainable failure-risk prediction (XGBoost + SHAP), capacity forecasting, and an interactive Power BI Desktop deliverable supported by a light-theme React + TypeScript frontend prototype.

---

## Project Scope & Deliverable Boundaries

| Component | Status | Role in Project |
| :--- | :--- | :--- |
| **Frontend Prototype (`frontend/`)** | **Implemented (Current Milestone)** | Supporting interactive React + TypeScript web UI across 8 pages using centralized synthetic `DEMO DATA` and typed service interfaces. |
| **Project Docs & Architecture (`docs/`)** | **Implemented (Current Milestone)** | Frontend architecture, mock data dictionary, API integration contract, and Power BI semantic model + dashboard plan. |
| **Python ML & Data Pipeline (`backend/`)** | **Planned (Next Milestone)** | Placeholder directory for strictly backward-looking feature engineering, scikit-learn / XGBoost / SHAP modeling, and PostgreSQL/CSV export. |
| **Power BI Desktop (`powerbi/`)** | **Planned (Primary Deliverable)** | Primary academic analytics deliverable (4-page report consuming `servers`, `telemetry`, `failures`, and `model_outputs`). |

> **Important Note on Demonstration Data:** All metrics, alerts, anomaly scores, failure probabilities, capacity forecasts, SHAP contributions, and model benchmark numbers currently shown in the frontend are **illustrative synthetic demonstration values (`DEMO DATA`)** for UI prototyping—not executed ML experiment results.

---

## What Has Been Implemented

### 1. Frontend Application (`frontend/`)
Built with **React 19**, **TypeScript**, **Vite 8**, **Tailwind CSS v4**, **React Router v7**, **Recharts v3**, and **Lucide React**:
- **Enterprise Light-Theme Design System**: White cards over light slate surfaces (`#F8FAFC`), deep navy typography (`#0F172A`), restrained blue accents (`#2563EB`), thin borders, tabular numerals, and responsive desktop/tablet/mobile layouts.
- **Persistent Application Shell (`AppLayout.tsx`)**:
  - Left navigation sidebar with active route highlights and a responsive slide-over drawer for smaller screens.
  - Top header with route breadcrumbs, `DEMO DATA` badge, quick server jump search, global region filter, global time-range switcher (`24h`, `7d`, `14d`, `30d`), refresh button, active alerts notification bell popover, and demo researcher profile badge.
  - Dedicated `DemoNoticeBanner`, `LoadingState`, `EmptyState`, and `ErrorState` components.
- **Reusable Chart & Table Components (Zero Duplication)**:
  - `TelemetryTimeSeriesChart` — Multi-series line/area chart with optional threshold lines (`CPU`, `Memory`, `Disk`, `Network`, `Latency`, `Error Rate`, `Anomaly`, `Failure Risk`).
  - `DistributionBarChart` — Categorical/bucket bar chart for fleet health distribution and anomaly score histograms.
  - `ForecastAreaChart` — Historical actuals vs. forward projections with 90% confidence band and 90% capacity ceiling reference line.
  - `ShapBarChart` — Horizontal bar chart supporting both global Mean `|SHAP|` importance and signed positive/negative local contributions.
  - `ComparisonLineChart` — Multi-model ROC and probability calibration curves.
  - `ServerTable` & `ServerDetailPanel` — Searchable, filterable, sortable 20-server inventory and 6-chart node inspector.

### 2. Centralized Mock Datasets (`frontend/src/data/`)
Deterministic synthetic demonstration datasets exported cleanly by domain from `frontend/src/data/mock/index.ts`:
- **20 Simulated Servers (`srv-01` to `srv-20`)** across 3 regions (`ap-south-1`, `us-east-1`, `eu-west-1`), 3 environments (`production`, `staging`, `analytics`), and 6 roles (`Application`, `Database`, `Cache`, `Message Broker`, `ML Compute`, `API Gateway`).
- **Fleet & Per-Server Telemetry** across `24h`, `7d`, `14d`, and `30d` windows.
- **Operational Alerts (`alerts`)** & **Per-Server Events (`serverEvents`)**.
- **Anomaly Detections (`anomalies`)** & **Score Distribution Histogram (`anomalyScoreDistribution`)**.
- **Failure Predictions (`failurePredictions`)** & **Batch Scoring History (`predictionHistory`)**.
- **Multi-Horizon Resource Forecasts (`forecastsByServer`)** for `7d`, `14d`, and `30d` horizons.
- **Global & Per-Server SHAP Explanations (`globalShapFeatures`, `localShapByServer`)** based on strictly backward-looking feature names (`mem_roll_slope_6h`, `cpu_roll_mean_6h`, `error_rate_lag_1h`, etc.).
- **Model & Forecast Evaluation Benchmarks (`modelEvaluations`, `forecastEvaluations`, `rocCurve`, `calibrationCurve`, `confusionMatrix`)**.
- **Schema Explorer (`servers`, `telemetry`, `failures`, `model_outputs`)**, **Dataset Quality Indicators**, **Experiment Registry**, and **4 Planned Failure Scenarios** (`Memory Leak`, `CPU Saturation`, `Disk Exhaustion`, `Network Spike`).

### 3. Typed Backend Service Interfaces (`frontend/src/services/`)
All UI pages are decoupled from data storage via typed async service contracts in `frontend/src/services/apiServices.ts` (`ServerTelemetryService`, `AlertService`, `AnomalyService`, `PredictionService`, `ForecastService`, `ExplainabilityService`, `ModelEvaluationService`, `ExperimentService`) and `infrastructureService.ts`, allowing future Python API integration without rewriting UI pages.

### 4. Architecture & Planning Documentation (`docs/`)
- [`docs/FRONTEND_ARCHITECTURE.md`](docs/FRONTEND_ARCHITECTURE.md) — Frontend folder structure, design principles, and component reuse.
- [`docs/MOCK_DATA_DICTIONARY.md`](docs/MOCK_DATA_DICTIONARY.md) — Complete field definitions for all demonstration datasets.
- [`docs/POWER_BI_DASHBOARD_PLAN.md`](docs/POWER_BI_DASHBOARD_PLAN.md) — Proposed star schema, DAX measures, slicers, visuals, and 4 planned Power BI pages (`Infrastructure Overview`, `Server Monitoring`, `Predictive Analytics`, `Explainable AI`).
- [`docs/API_INTEGRATION_PLAN.md`](docs/API_INTEGRATION_PLAN.md) — Endpoint mapping and migration steps for backend integration.

---

## How to Navigate and Use Every Feature

### Global Navigation & Header Controls (Available on Every Page)
- **Left Sidebar**: Click any of the 8 workspace sections to switch views. On tablet/mobile screens (`< 1024px`), click the hamburger menu icon in the top-left header to open the slide-over sidebar.
- **Quick Jump to Server** *(top header search box)*: Type a hostname (e.g., `prod-db`), server ID (`srv-01`), region, or role, then click a matching result to jump directly to **Server Monitoring** focused on that node.
- **Region Filter** *(top header dropdown)*: Filter fleet views to `All Regions (20)`, `ap-south-1`, `eu-west-1`, or `us-east-1`.
- **Time Range Selector** *(`24h` | `7d` | `14d` | `30d`)*: Switches the telemetry window rendered across fleet and node-level charts.
- **Notification Bell** *(top-right bell icon)*: Shows the active alert count badge; click to open the **Active Alerts (Demo)** popover and click any alert to jump straight to that server in **Server Monitoring**, or click **View Anomalies** to open **Anomaly Detection**.
- **Refresh Button**: Triggers a simulated async reload via the data provider.

---

### Page-by-Page Feature & Navigation Guide

#### 1. Infrastructure Overview (`/`)
- **What it shows**: 7 fleet KPI cards (`Total Servers`, `Healthy Servers`, `Anomalous Nodes`, `High-Risk Nodes`, `Active Alerts`, `Avg CPU Util.`, `Avg Memory Util.`), **Resource Utilization Trends**, **Infrastructure Health Distribution**, **Recent Alerts**, and **Highest-Risk Servers**.
- **How to use it**:
  - Change the header **Region Filter** or **Time Range** (`24h`–`30d`) to slice fleet metrics and trends.
  - Click any card in **Recent Alerts** or any row in **Highest-Risk Servers** to open that exact server in **Server Monitoring**.
  - Use the search box, status dropdown, role dropdown, or sortable column headers inside **Highest-Risk Servers** to filter and rank nodes.

#### 2. Server Monitoring (`/monitoring`)
- **What it shows**: Detailed hardware/OS/status summary for the selected node, resource meters (`CPU`, `Memory`, `Disk`), **6 individual time-series charts** (`CPU Utilization`, `Memory Utilization`, `Disk Utilization`, `Network Traffic`, `Response Time P95`, `Error Rate`), **Recent Server Events**, and the full 20-server inventory table.
- **How to use it**:
  - Use the **Active Node** dropdown in the page header—or click any row in **All Monitored Servers** at the bottom—to switch the inspected server and update all 6 charts and events immediately.
  - Filter the bottom table by typing in `Search hostname, IP, role, region...`, filtering by **Status** (`Critical`, `Warning`, `Healthy`) or **Role**, and clicking column headers (`CPU`, `Memory`, `Anomaly`, `Failure Risk`) to sort.
  - Click **Inspect SHAP** or **View Forecast** inside the node header to carry your currently selected server into **Explainable AI** or **Resource Forecasting**.

#### 3. Anomaly Detection (`/anomalies`)
- **What it shows**: Anomaly KPI cards (`Total Anomalies`, `Critical`, `High`, `Medium`), **Anomaly Timeline** for the selected server, **Anomaly Score Distribution** histogram across score bands, and the **Detected Anomaly Table**.
- **How to use it**:
  - Use the top-right server dropdown (or click any blue hostname link in the table) to plot that server's anomaly vs. failure-risk trajectory.
  - Filter the **Detected Anomaly Table** using the **Severity** (`Critical`, `High`, `Medium`) and **Server** dropdowns.
  - Click **Acknowledge** / **Acknowledged** on any row to toggle alert triage state and update the unacknowledged counter in real time.

#### 4. Failure Prediction (`/failure-prediction`)
- **What it shows**: Methodological notice distinguishing probability scores from guaranteed outages, summary KPIs, **Risk Trend Chart**, **Individual Prediction Details** card, **High-Risk Server Ranking** table, and **Prediction History**.
- **How to use it**:
  - Drag the **Min Probability** slider (`0%`–`85%`) above **High-Risk Server Ranking** to dynamically filter which servers exceed your risk cutoff and update the reference threshold line on the **Risk Trend Chart**.
  - Click any row in **High-Risk Server Ranking** (or use the chart dropdown) to inspect its **Individual Prediction Details** (estimated probability, confidence %, horizon, top SHAP driver, likely failure mode, and suggested mitigation).

#### 5. Resource Forecasting (`/forecasting`)
- **What it shows**: Illustrative 90% capacity threshold ETAs (`CPU`, `Memory`, `Disk`), primary **Utilization Projection** chart with 90% confidence intervals, side-by-side **Memory Forecast** and **Disk Forecast** charts, and the **Forecast Summary — Fleet Capacity Runway** table.
- **How to use it**:
  - Use the top-right **Server Dropdown** (or click any row in the **Forecast Summary** table) to inspect a server's projections.
  - Switch the **Horizon Selector** (`7d`, `14d`, `30d`) to extend or shorten the forward forecast window.
  - Toggle the **Metric Selector** (`CPU`, `MEMORY`, `DISK`) to focus the primary large projection chart on a specific resource.

#### 6. Explainable AI (`/explainability`)
- **What it shows**: Explicit causal-boundary callout (*SHAP values reflect model feature contributions, not proven causality*), KPI summary (`TreeSHAP`, top global feature, top local contributor, positive/negative split), **Individual Prediction Summary**, **Global SHAP Feature Importance**, **Positive & Negative Contributions** (signed local SHAP), and **Top Contributing Metrics** table.
- **How to use it**:
  - Select any node from the **Inspect Node** dropdown in the page header to recompute the **Individual Prediction Summary**, signed local SHAP bar chart (red = increases risk, green = reduces risk), and feature breakdown table for that server.

#### 7. Model Performance (`/model-performance`)
- **What it shows**: Illustrative demo metrics banner, 5 classification KPIs (`Precision`, `Recall`, `F1-Score`, `ROC-AUC`, `PR-AUC`), **ROC Curve Comparison**, **Probability Calibration Curve**, **Classification Model Comparison** table, **Confusion Matrix**, **Forecast Error Metrics (MAE & RMSE)** table, and **Experiment Evaluation History**.
- **How to use it**:
  - Compare candidate classifiers (`XGBoost`, `Random Forest`, `Logistic Regression`, `Isolation Forest`) across curves and tables, inspect calibration alignment against `y = x`, and review forecast regression errors (`MAE`, `RMSE`, `MAPE`) alongside planned vs. demo experiment runs.

#### 8. Data & Experiments (`/data-experiments`)
- **What it shows**: Dataset overview KPIs (`20` simulated servers, `57,600` records, `5 Minutes` sampling, `4` planned scenarios), the **4 Planned Failure Scenarios** (`1. Memory Leak`, `2. CPU Saturation`, `3. Disk Exhaustion`, `4. Network Spike` — explicitly marked `Planned (Not Executed)`), **Dataset Quality Indicators**, **Deliverable Boundary** card, **Canonical Table Schema Explorer**, and **Experiment History & Model Versions**.
- **How to use it**:
  - In **Canonical Table Schema Explorer**, click `servers`, `telemetry`, `failures`, or `model_outputs` to inspect table grain, primary keys, SQL types, and column constraints.
  - Use **Test Loading State** and **Test Error State** in the page header to verify the app's loading spinner and error recovery UI (`Retry Data Load`).

---

## Repository Structure

```text
power_bi_dashboard/
├── .antigravityrules               # Scope, allowed libraries, and anti-leakage guardrails
├── .gitignore
├── README.md
├── backend/                        # Placeholder for Python ML & data pipeline (next phase)
│   └── README.md
├── powerbi/                        # Placeholder for Power BI Desktop deliverable
│   └── README.md
├── docs/
│   ├── FRONTEND_ARCHITECTURE.md
│   ├── MOCK_DATA_DICTIONARY.md
│   ├── POWER_BI_DASHBOARD_PLAN.md
│   └── API_INTEGRATION_PLAN.md
└── frontend/                       # React + TypeScript + Vite + Tailwind + Recharts app
    ├── package.json
    ├── vite.config.ts
    └── src/
        ├── components/             # Layout, charts, cards, tables, state views
        ├── context/                # Global filters, server selection & async state
        ├── data/                   # Centralized mock data & domain exports
        ├── lib/                    # Formatting utilities
        ├── pages/                  # 8 application pages
        ├── services/               # Typed service interfaces (mock implementations)
        └── types/                  # Shared TypeScript interfaces
```

---

## Setup & Execution Commands

### Prerequisites
- **Node.js** `>= 20.x`
- **npm** `>= 10.x`

### Install Dependencies
```bash
cd frontend
npm install
```

### Start Development Server
```bash
cd frontend
npm run dev
```
Open `http://localhost:5173` in your browser.

### Typecheck, Lint & Production Build
```bash
cd frontend
npx tsc -b --noEmit
npm run build
npm run lint
```
