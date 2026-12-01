import { describe, expect, it, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { sessionStorageService } from '../../src/modules/iam/storage/sessionStorage';
import { renderApp } from '../../src/test/renderWithProviders';

describe('US3 (Spec 003) — Certificados, Validação Metrológica e PDF Autenticado', () => {
  it('baixa PDF autenticado via Blob, valida certificado APROVADO e reprova outro com reagendarCorretiva', async () => {
    const user = userEvent.setup();
    const createObjectURLSpy = vi.fn().mockReturnValue('blob:mock-pdf');
    const revokeObjectURLSpy = vi.fn();
    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      writable: true,
      value: createObjectURLSpy,
    });
    Object.defineProperty(URL, 'revokeObjectURL', {
      configurable: true,
      writable: true,
      value: revokeObjectURLSpy,
    });

    sessionStorageService.setTokens({
      accessToken: 'access-admin',
      refreshToken: 'refresh-admin',
      tokenType: 'Bearer',
      expiresInSeconds: 3600,
    });

    renderApp({ initialEntries: ['/certificados'] });

    expect(await screen.findByText('CERT-2026-09994')).toBeInTheDocument();
    expect(screen.getByText('CERT-2026-09995')).toBeInTheDocument();

    // Baixar PDF autenticado
    const cert1Row = screen.getByText('CERT-2026-09994').closest('tr')!;
    await user.click(within(cert1Row).getByRole('button', { name: /baixar pdf/i }));

    await waitFor(() => {
      expect(createObjectURLSpy).toHaveBeenCalledTimes(1);
    });
    expect(revokeObjectURLSpy).toHaveBeenCalled();

    // Validar cert-001 como APROVADO
    await user.click(within(cert1Row).getByRole('button', { name: /validar/i }));
    const approveDialog = await screen.findByRole('dialog');
    expect(within(approveDialog).queryByLabelText(/reagendar corretiva/i)).not.toBeInTheDocument();
    await user.type(within(approveDialog).getByLabelText(/erro máximo encontrado/i), '0.12');
    await user.click(within(approveDialog).getByRole('button', { name: /registrar parecer/i }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    const cert1UpdatedRow = screen.getByText('CERT-2026-09994').closest('tr')!;
    expect(within(cert1UpdatedRow).getByText('APROVADO')).toBeInTheDocument();
    expect(within(cert1UpdatedRow).queryByRole('button', { name: /validar/i })).not.toBeInTheDocument();

    // Reprovar cert-002 com reagendarCorretiva
    const cert2Row = screen.getByText('CERT-2026-09995').closest('tr')!;
    await user.click(within(cert2Row).getByRole('button', { name: /validar/i }));
    const rejectDialog = await screen.findByRole('dialog');
    await user.selectOptions(within(rejectDialog).getByLabelText(/parecer técnico/i), 'REPROVADO');
    const reagendarCheck = await within(rejectDialog).findByLabelText(/reagendar corretiva/i);
    await user.click(reagendarCheck);
    await user.type(within(rejectDialog).getByLabelText(/observação/i), 'Fora da faixa permitida');
    await user.click(within(rejectDialog).getByRole('button', { name: /registrar parecer/i }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(await screen.findByText(/ag-corretivo-999/i)).toBeInTheDocument();
    expect(within(screen.getByText('CERT-2026-09995').closest('tr')!).getByText('REPROVADO')).toBeInTheDocument();
  });
});
