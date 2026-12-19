import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { infrastructureService } from '../services/infrastructureService';
import type { DateRangeOption, InfrastructureDataset } from '../types/infrastructure';

interface InfrastructureContextValue {
  dataset: InfrastructureDataset | null;
  loading: boolean;
  error: string | null;
  selectedServerId: string;
  setSelectedServerId: (serverId: string) => void;
  dateRange: DateRangeOption;
  setDateRange: (range: DateRangeOption) => void;
  selectedRegion: string;
  setSelectedRegion: (region: string) => void;
  acknowledgedAnomalyIds: Set<string>;
  toggleAcknowledgeAnomaly: (id: string) => void;
  refreshData: (simulateError?: boolean) => Promise<void>;
}

const InfrastructureContext = createContext<InfrastructureContextValue | null>(null);

export function InfrastructureProvider({ children }: { children: ReactNode }) {
  const [dataset, setDataset] = useState<InfrastructureDataset | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedServerId, setSelectedServerId] = useState<string>('srv-01');
  const [dateRange, setDateRange] = useState<DateRangeOption>('24h');
  const [selectedRegion, setSelectedRegion] = useState<string>('all');
  const [acknowledgedAnomalyIds, setAcknowledgedAnomalyIds] = useState<Set<string>>(new Set());

  const refreshData = useCallback(async (simulateError = false) => {
    setLoading(true);
    setError(null);
    try {
      await new Promise((resolve) => setTimeout(resolve, 180));
      if (simulateError) {
        throw new Error('Unable to reach telemetry data provider (simulated prototype error state).');
      }
      const data = await infrastructureService.getDashboardDataset();
      setDataset(data);
      setAcknowledgedAnomalyIds(
        new Set(data.anomalies.filter((a) => a.acknowledged).map((a) => a.id))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load infrastructure data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      infrastructureService
        .getDashboardDataset()
        .then((data) => {
          if (!active) return;
          setDataset(data);
          setAcknowledgedAnomalyIds(
            new Set(data.anomalies.filter((a) => a.acknowledged).map((a) => a.id))
          );
        })
        .catch((err: unknown) => {
          if (!active) return;
          setError(err instanceof Error ? err.message : 'Failed to load infrastructure data.');
        })
        .finally(() => {
          if (active) {
            setLoading(false);
          }
        });
    }, 120);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, []);

  const toggleAcknowledgeAnomaly = useCallback((id: string) => {
    setAcknowledgedAnomalyIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  return (
    <InfrastructureContext.Provider
      value={{
        dataset,
        loading,
        error,
        selectedServerId,
        setSelectedServerId,
        dateRange,
        setDateRange,
        selectedRegion,
        setSelectedRegion,
        acknowledgedAnomalyIds,
        toggleAcknowledgeAnomaly,
        refreshData,
      }}
    >
      {children}
    </InfrastructureContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useInfrastructure() {
  const ctx = useContext(InfrastructureContext);
  if (!ctx) {
    throw new Error('useInfrastructure must be used within an InfrastructureProvider');
  }
  return ctx;
}
