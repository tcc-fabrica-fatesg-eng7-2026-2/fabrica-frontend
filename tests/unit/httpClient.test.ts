import { describe, expect, it, vi } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from '../../src/test/msw/server';
import { sessionStorageService } from '../../src/modules/iam/storage/sessionStorage';
import { createHttpClient } from '../../src/shared/http/httpClient';
import { ApiProblemError } from '../../src/shared/http/problemDetail';

describe('httpClient', () => {
  it('injeta Authorization Bearer e propaga X-Correlation-Id em rotas autenticadas', async () => {
    let seenAuth: string | null = null;
    let seenCorrelationId: string | null = null;

    server.use(
      http.get('http://localhost:8080/api/v1/auth/me', ({ request }) => {
        seenAuth = request.headers.get('Authorization');
        seenCorrelationId = request.headers.get('X-Correlation-Id');
        return HttpResponse.json(
          { id: '1', nome: 'Teste' },
          { headers: { 'X-Correlation-Id': seenCorrelationId ?? 'corr-1' } }
        );
      })
    );

    sessionStorageService.setTokens({
      accessToken: 'access-admin',
      refreshToken: 'refresh-admin',
      tokenType: 'Bearer',
      expiresInSeconds: 3600,
    });

    const client = createHttpClient();
    const res = await client.request<{ id: string }>('/api/v1/auth/me');

    expect(res.id).toBe('1');
    expect(seenAuth).toBe('Bearer access-admin');
    expect(seenCorrelationId).toBeTruthy();
  });

  it('coordena refresh single-flight para multiplas requisicoes 401 simultaneas', async () => {
    let refreshCalls = 0;

    server.use(
      http.post('http://localhost:8080/api/v1/auth/refresh', async () => {
        refreshCalls += 1;
        await new Promise((r) => setTimeout(r, 25));
        return HttpResponse.json({
          accessToken: 'access-admin',
          refreshToken: 'refresh-admin-2',
          tokenType: 'Bearer',
          expiresInSeconds: 3600,
        });
      }),
      http.get('http://localhost:8080/api/v1/test-a', ({ request }) => {
        if (request.headers.get('Authorization') !== 'Bearer access-admin') {
          return HttpResponse.json(
            { type: 'about:blank', title: 'Expired', status: 401, detail: 'Token expirado' },
            { status: 401, headers: { 'Content-Type': 'application/problem+json' } }
          );
        }
        return HttpResponse.json({ ok: 'A' });
      }),
      http.get('http://localhost:8080/api/v1/test-b', ({ request }) => {
        if (request.headers.get('Authorization') !== 'Bearer access-admin') {
          return HttpResponse.json(
            { type: 'about:blank', title: 'Expired', status: 401, detail: 'Token expirado' },
            { status: 401, headers: { 'Content-Type': 'application/problem+json' } }
          );
        }
        return HttpResponse.json({ ok: 'B' });
      })
    );

    sessionStorageService.setTokens({
      accessToken: 'expired-token',
      refreshToken: 'refresh-admin',
      tokenType: 'Bearer',
      expiresInSeconds: 3600,
    });

    const client = createHttpClient();
    const [a, b] = await Promise.all([
      client.request<{ ok: string }>('/api/v1/test-a'),
      client.request<{ ok: string }>('/api/v1/test-b'),
    ]);

    expect(a.ok).toBe('A');
    expect(b.ok).toBe('B');
    expect(refreshCalls).toBe(1);
    expect(sessionStorageService.getRefreshToken()).toBe('refresh-admin-2');
  });

  it('limpa sessao e dispara onSessionExpired quando refresh falha sem entrar em loop', async () => {
    const onSessionExpired = vi.fn();

    server.use(
      http.post('http://localhost:8080/api/v1/auth/refresh', () => {
        return HttpResponse.json(
          { type: 'about:blank', title: 'Invalido', status: 401, detail: 'Refresh expirado' },
          { status: 401, headers: { 'Content-Type': 'application/problem+json' } }
        );
      })
    );

    sessionStorageService.setTokens({
      accessToken: 'expired-token',
      refreshToken: 'refresh-invalid',
      tokenType: 'Bearer',
      expiresInSeconds: 3600,
    });

    const client = createHttpClient({ onSessionExpired });
    await expect(client.request('/api/v1/auth/me')).rejects.toBeInstanceOf(ApiProblemError);

    expect(onSessionExpired).toHaveBeenCalledTimes(1);
    expect(sessionStorageService.getAccessToken()).toBeNull();
  });

  it('normaliza RFC 7807 (application/problem+json) com errors[] e correlationId', async () => {
    server.use(
      http.post('http://localhost:8080/api/v1/instrumentadores', () => {
        return HttpResponse.json(
          {
            type: 'https://fabrica.local/problems/validation',
            title: 'Erro de validação',
            status: 422,
            detail: 'Verifique os campos destacados.',
            instance: '/api/v1/instrumentadores',
            errors: [{ field: 'email', code: 'INVALID', message: 'E-mail inválido.' }],
          },
          {
            status: 422,
            headers: {
              'Content-Type': 'application/problem+json',
              'X-Correlation-Id': 'corr-xyz-999',
            },
          }
        );
      })
    );

    sessionStorageService.setTokens({
      accessToken: 'access-admin',
      refreshToken: 'refresh-admin',
      tokenType: 'Bearer',
      expiresInSeconds: 3600,
    });

    const client = createHttpClient();
    try {
      await client.request('/api/v1/instrumentadores', { method: 'POST', body: {} });
      expect.unreachable('Deveria lançar ApiProblemError');
    } catch (err) {
      expect(err).toBeInstanceOf(ApiProblemError);
      const problem = err as ApiProblemError;
      expect(problem.status).toBe(422);
      expect(problem.correlationId).toBe('corr-xyz-999');
      expect(problem.errors).toEqual([
        { field: 'email', code: 'INVALID', message: 'E-mail inválido.' },
      ]);
    }
  });

  it('envia FormData sem sobrescrever Content-Type mantendo Authorization e X-Correlation-Id', async () => {
    let seenContentType: string | null = null;
    let seenAuth: string | null = null;

    server.use(
      http.post('http://localhost:8080/api/v1/instrumentos/importacao', ({ request }) => {
        seenContentType = request.headers.get('Content-Type');
        seenAuth = request.headers.get('Authorization');
        return HttpResponse.json({
          totalLidas: 1,
          criados: 1,
          atualizados: 0,
          ignorados: 0,
          erros: [],
        });
      })
    );

    sessionStorageService.setTokens({
      accessToken: 'access-admin',
      refreshToken: 'refresh-admin',
      tokenType: 'Bearer',
      expiresInSeconds: 3600,
    });

    const formData = new FormData();
    formData.append('file', new File(['tag,nome\nPT-01,Manometro'], 'planilha.csv', { type: 'text/csv' }));

    const client = createHttpClient();
    const res = await client.request<{ criados: number }>('/api/v1/instrumentos/importacao', {
      method: 'POST',
      body: formData,
    });

    expect(res.criados).toBe(1);
    expect(seenAuth).toBe('Bearer access-admin');
    expect(seenContentType).not.toContain('application/json');
  });

  it('baixa PDF autenticado via requestBlob extraindo filename de Content-Disposition sem token na URL', async () => {
    let seenAuth: string | null = null;
    let seenUrl = '';

    server.use(
      http.get('http://localhost:8080/api/v1/integracoes/ag-1/certificado/pdf', ({ request }) => {
        seenAuth = request.headers.get('Authorization');
        seenUrl = request.url;
        return new HttpResponse(new Uint8Array([0x25, 0x50, 0x44, 0x46]), {
          status: 200,
          headers: {
            'Content-Type': 'application/pdf',
            'Content-Disposition': 'attachment; filename="certificado-2026-09994.pdf"',
            'X-Correlation-Id': 'corr-pdf-1',
          },
        });
      })
    );

    sessionStorageService.setTokens({
      accessToken: 'access-admin',
      refreshToken: 'refresh-admin',
      tokenType: 'Bearer',
      expiresInSeconds: 3600,
    });

    const client = createHttpClient();
    const res = await client.requestBlob('/api/v1/integracoes/ag-1/certificado/pdf');

    expect(seenAuth).toBe('Bearer access-admin');
    expect(seenUrl).not.toContain('access-admin');
    expect(res.filename).toBe('certificado-2026-09994.pdf');
    expect(res.correlationId).toBe('corr-pdf-1');
    expect(res.blob.size).toBe(4);
  });
});
