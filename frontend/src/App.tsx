import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { InfrastructureProvider } from './context/InfrastructureContext';
import { AnomalyDetectionPage } from './pages/AnomalyDetectionPage';
import { DataExperimentsPage } from './pages/DataExperimentsPage';
import { ExplainableAIPage } from './pages/ExplainableAIPage';
import { FailurePredictionPage } from './pages/FailurePredictionPage';
import { InfrastructureOverviewPage } from './pages/InfrastructureOverviewPage';
import { ModelPerformancePage } from './pages/ModelPerformancePage';
import { ResourceForecastingPage } from './pages/ResourceForecastingPage';
import { ServerMonitoringPage } from './pages/ServerMonitoringPage';

export function App() {
  return (
    <BrowserRouter>
      <InfrastructureProvider>
        <AppLayout>
          <Routes>
            <Route path="/" element={<InfrastructureOverviewPage />} />
            <Route path="/monitoring" element={<ServerMonitoringPage />} />
            <Route path="/anomalies" element={<AnomalyDetectionPage />} />
            <Route path="/failure-prediction" element={<FailurePredictionPage />} />
            <Route path="/forecasting" element={<ResourceForecastingPage />} />
            <Route path="/explainability" element={<ExplainableAIPage />} />
            <Route path="/model-performance" element={<ModelPerformancePage />} />
            <Route path="/data-experiments" element={<DataExperimentsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppLayout>
      </InfrastructureProvider>
    </BrowserRouter>
  );
}

export default App;
