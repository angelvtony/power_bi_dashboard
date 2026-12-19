# Backend & ML Pipeline (Placeholder — Not Implemented Yet)

This directory is reserved for the Python data engineering and explainable ML pipeline to be implemented in the next milestone.

## Planned Architecture & Scope
Per `.antigravityrules` and the project design:
- Modular Python pipeline feeding PostgreSQL / CSV outputs (`servers`, `telemetry`, `failures`, `model_outputs`)
- Strictly backward-looking feature engineering windows/lags to prevent data leakage
- Libraries: `numpy`, `pandas`, `scikit-learn`, `xgboost`, `shap`, `psycopg2-binary`, `pyyaml`, `matplotlib`, `pytest`

No backend runtime code is implemented in Task 001.
