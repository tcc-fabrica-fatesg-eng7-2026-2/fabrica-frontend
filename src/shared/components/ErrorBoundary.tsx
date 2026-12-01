import { AlertTriangle, Home, RotateCcw } from 'lucide-react';
import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Button } from './ui/Button';

// Estado derivado de specs/005-hardening-observabilidade-e2e/data-model.md (ErrorBoundaryState.hasError)
export interface ErrorBoundaryState {
  hasError: boolean;
}

export interface ErrorBoundaryProps {
  children: ReactNode;
  onReset?: () => void;
  onGoHome?: () => void;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public override state: ErrorBoundaryState = {
    hasError: false,
  };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public override componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Intencionalmente não registra stack trace com possíveis dados sensíveis em produção.
    void _error;
    void _info;
  }

  private handleReset = () => {
    this.setState({ hasError: false });
    this.props.onReset?.();
  };

  private handleGoHome = () => {
    this.setState({ hasError: false });
    if (this.props.onGoHome) {
      this.props.onGoHome();
      return;
    }
    window.location.assign('/');
  };

  public override render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-700">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="text-xl font-bold text-slate-900">Algo inesperado aconteceu</h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Ocorreu uma falha inesperada ao exibir esta tela. Seus dados de sessão permanecem
              protegidos. Você pode tentar novamente ou voltar ao início.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Button onClick={this.handleReset}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Tentar novamente
              </Button>
              <Button variant="secondary" onClick={this.handleGoHome}>
                <Home className="h-4 w-4" aria-hidden="true" />
                Voltar ao início
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
