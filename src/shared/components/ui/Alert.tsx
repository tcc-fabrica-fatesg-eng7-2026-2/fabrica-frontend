import { AlertCircle, AlertTriangle, Check, CheckCircle2, Copy, Info } from 'lucide-react';
import { useState, type ReactNode } from 'react';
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
    container: 'border-red-200/90 bg-red-50/90 text-red-900',
    icon: AlertCircle,
  },
  warning: {
    container: 'border-amber-200/90 bg-amber-50/90 text-amber-900',
    icon: AlertTriangle,
  },
  info: {
    container: 'border-blue-200/90 bg-blue-50/90 text-blue-900',
    icon: Info,
  },
  success: {
    container: 'border-emerald-200/90 bg-emerald-50/90 text-emerald-900',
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
  const [copied, setCopied] = useState(false);

  const handleCopyCorrelationId = async () => {
    if (!correlationId) return;
    try {
      await navigator.clipboard?.writeText(correlationId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="alert"
      className={`flex flex-col gap-2 rounded-xl border p-4 text-sm shadow-2xs ${container}`}
    >
      <div className="flex items-start gap-3">
        <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <div className="flex-1 space-y-1">
          {title && <p className="font-semibold">{title}</p>}
          <p className="leading-relaxed">{message}</p>
          {correlationId && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <p className="font-mono text-xs opacity-85">
                Código de correlação: <span>{correlationId}</span>
              </p>
              <button
                type="button"
                onClick={() => void handleCopyCorrelationId()}
                className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-current/25 bg-white/80 px-2 py-0.5 text-xs font-medium transition-colors hover:bg-white"
              >
                {copied ? (
                  <>
                    <Check className="h-3 w-3" aria-hidden="true" />
                    Copiado!
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    Copiar código
                  </>
                )}
              </button>
            </div>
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
