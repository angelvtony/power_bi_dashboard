# Frontend Architecture

## Overview
The `frontend/` application is a React + TypeScript + Vite prototype built for **AI-Driven Infrastructure Failure Prediction with Explainable Machine Learning and an Interactive Power BI Dashboard**. It acts as the supporting interactive UI companion alongside the primary Power BI Desktop deliverable.

## Technology Stack
- **React 19** + **TypeScript** (`strict` / `verbatimModuleSyntax` / `erasableSyntaxOnly`)
- **Vite 8** + **Tailwind CSS v4** (`@tailwindcss/vite`)
- **React Router v7** (`react-router-dom`)
- **Recharts v3** for composable SVG charts
- **Lucide React** for monochrome enterprise iconography

## Directory Layout
```text
frontend/src/
├── components/
│   ├── charts/        # TelemetryTimeSeriesChart, ForecastAreaChart, ShapBarChart, ComparisonLineChart, DistributionBarChart
│   ├── layout/        # AppLayout (sidebar, top breadcrumbs, quick search, region/date filters, alerts popover, demo badge)
│   ├── servers/       # ServerTable (searchable/filterable/sortable) & ServerDetailPanel (6 metric charts + events)
│   └── ui/            # KpiCard, StatusBadge, SectionCard, PageHeader, StateViews (Loading/Empty/Error/DemoBanner)
├── context/           # InfrastructureContext (global server selection, region/date filters, alert ack state)
├── data/
│   ├── mockInfrastructureData.ts
│   └── mock/index.ts  # Domain-separated exports for servers, telemetry, alerts, anomalies, predictions, forecasts, SHAP, evals, experiments
├── lib/
│   └── formatters.ts  # Consistent percentage, probability, score, latency, throughput, and number formatting
├── pages/             # 8 route-level page modules
├── services/
│   ├── apiServices.ts         # 8 typed domain service interfaces + mock implementations
│   └── infrastructureService.ts
└── types/
    └── infrastructure.ts      # Shared domain TypeScript interfaces
```

## Design & Architectural Principles
1. **Light-Theme Enterprise Palette**: White (`#FFFFFF`) cards over `#F8FAFC` slate surfaces, deep navy `#0F172A` typography, restrained `#2563EB` accents, thin `border-slate-200` dividers, and `tabular-nums` alignment for numeric metrics.
2. **Zero Chart Duplication**: All time-series charts share `TelemetryTimeSeriesChart`, all forecasts share `ForecastAreaChart`, all SHAP plots share `ShapBarChart`, all evaluation curves share `ComparisonLineChart`, and all bucket distributions share `DistributionBarChart`.
3. **Strict Data/UI Separation**: Pages consume state via `InfrastructureContext` and typed service interfaces (`apiServices.ts`); no hardcoded mock arrays live inside page components.
4. **Honest Academic Framing**: Every screen visibly displays a `DEMO DATA` indicator and distinguishes probability scores from guaranteed failures, SHAP attributions from causality, and prototype React views from the Power BI deliverable.
