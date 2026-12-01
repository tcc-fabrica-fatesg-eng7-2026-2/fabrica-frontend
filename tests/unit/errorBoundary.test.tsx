import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { ErrorBoundary } from '../../src/shared/components/ErrorBoundary';
import { Alert } from '../../src/shared/components/ui/Alert';

function CrashableComponent({ shouldCrash }: { shouldCrash: boolean }) {
  if (shouldCrash) {
    throw new Error('Falha interna secreta Bearer jwt-secret-123');
  }
  return <p>Conteúdo recuperado com sucesso</p>;
}

function Harness() {
  const [crash, setCrash] = useState(true);
  return (
    <ErrorBoundary onReset={() => setCrash(false)}>
      <CrashableComponent shouldCrash={crash} />
    </ErrorBoundary>
  );
}

describe('US1 (Spec 005) — ErrorBoundary global e cópia de X-Correlation-Id', () => {
  it('captura excecao de renderizacao sem vazar stack trace ou credenciais e permite recuperacao', async () => {
    const user = userEvent.setup();
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    try {
      render(<Harness />);

      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.getByText(/algo inesperado aconteceu/i)).toBeInTheDocument();
      expect(screen.queryByText(/jwt-secret-123/i)).not.toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: /tentar novamente/i }));
      expect(await screen.findByText(/conteúdo recuperado com sucesso/i)).toBeInTheDocument();
    } finally {
      consoleErrorSpy.mockRestore();
    }
  });

  it('copia o X-Correlation-Id exibido no Alert com confirmacao visual imediata', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    render(
      <Alert
        variant="error"
        title="Erro no servidor"
        message="Falha temporária no gateway."
        correlationId="corr-e2e-9988"
      />
    );

    expect(screen.getByText('corr-e2e-9988')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /copiar código/i }));

    expect(writeText).toHaveBeenCalledWith('corr-e2e-9988');
    expect(await screen.findByText(/copiado!/i)).toBeInTheDocument();
  });
});
