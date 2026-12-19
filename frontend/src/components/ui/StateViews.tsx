import { AlertTriangle, Database, Inbox, RefreshCw } from 'lucide-react';
import type { DemoDataNotice } from '../../types/infrastructure';

export function LoadingState({ message = 'Loading infrastructure telemetry...' }: { message?: string }) {
  return (
    <div className="flex min-h-[260px] flex-col items-center justify-center rounded-lg border border-slate-200 bg-white p-8 text-center">
      <RefreshCw className="h-6 w-6 animate-spin text-blue-600" />
      <p className="mt-3 text-sm font-medium text-slate-800">{message}</p>
      <p className="mt-1 text-xs text-slate-500">Synchronizing prototype data provider...</p>
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50/70 px-6 py-10 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-500 shadow-xs ring-1 ring-slate-200">
        <Inbox className="h-5 w-5" />
      </div>
      <h3 className="mt-3 text-sm font-semibold text-slate-900">{title}</h3>
      <p className="mt-1 max-w-md text-xs text-slate-500">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-rose-200 bg-rose-50/50 px-6 py-10 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-100 text-rose-700">
        <AlertTriangle className="h-5 w-5" />
      </div>
      <h3 className="mt-3 text-sm font-semibold text-slate-900">Telemetry Provider Error</h3>
      <p className="mt-1 max-w-md text-xs text-slate-600">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry Data Load
        </button>
      )}
    </div>
  );
}

export function DemoNoticeBanner({ notice }: { notice: DemoDataNotice }) {
  return (
    <div className="mb-5 flex flex-col justify-between gap-2 rounded-lg border border-blue-200 bg-blue-50/70 px-4 py-2.5 text-xs text-slate-700 sm:flex-row sm:items-center">
      <div className="flex items-start gap-2.5 sm:items-center">
        <Database className="mt-0.5 h-4 w-4 shrink-0 text-blue-700 sm:mt-0" />
        <div>
          <span className="font-semibold text-blue-900">{notice.label}:</span>{' '}
          <span>{notice.description}</span>
        </div>
      </div>
      <span className="shrink-0 rounded border border-blue-200 bg-white px-2 py-0.5 font-medium text-blue-800">
        Supporting Prototype (Power BI = Primary)
      </span>
    </div>
  );
}
