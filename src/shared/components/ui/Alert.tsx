import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from './Button';

type AlertVariant = 'error' | 'warning' | 'info' | 'success';

export interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  message: string;
  correlationId?: string;
  onRetry?: () => void;
  retryLabel?: string;
  children?: ReactNode;
}

const STYLES: Record<AlertVariant, { container: string; icon: typeof AlertCircle }> = {
  error: {
    container: 'border-red-200 bg-red-50 text-red-900',
    icon: AlertCircle,
  },
  warning: {
    container: 'border-amber-200 bg-amber-50 text-amber-900',
    icon: AlertTriangle,
  },
  info: {
    container: 'border-blue-200 bg-blue-50 text-blue-900',
    icon: Info,
  },
  success: {
    container: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    icon: CheckCircle2,
  },
};

export function Alert({
  variant = 'info',
  title,
  message,
  correlationId,
  onRetry,
  retryLabel = 'Tentar novamente',
  children,
}: AlertProps) {
  const { container, icon: Icon } = STYLES[variant];

  return (
    <div
      role="alert"
      className={`flex flex-col gap-2 rounded-lg border p-4 text-sm ${container}`}
    >
      <div className="flex items-start gap-3">
        <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <div className="flex-1 space-y-1">
          {title && <p className="font-semibold">{title}</p>}
          <p>{message}</p>
          {correlationId && (
            <p className="font-mono text-xs opacity-80">
              Código de correlação: <span>{correlationId}</span>
            </p>
          )}
          {children}
        </div>
        {onRetry && (
          <Button variant="secondary" size="sm" onClick={onRetry}>
            {retryLabel}
          </Button>
        )}
      </div>
    </div>
  );
}
