import { describe, expect, it, vi } from 'vitest';
import { sessionStorageService } from '../../src/modules/iam/storage/sessionStorage';

describe('sessionStorageService', () => {
  it('persiste e recupera tokens na sessao sem logar credenciais no console', () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const infoSpy = vi.spyOn(console, 'info').mockImplementation(() => {});

    sessionStorageService.setTokens({
      accessToken: 'segredo-access',
      refreshToken: 'segredo-refresh',
      tokenType: 'Bearer',
      expiresInSeconds: 3600,
    });

    expect(sessionStorageService.getAccessToken()).toBe('segredo-access');
    expect(sessionStorageService.getRefreshToken()).toBe('segredo-refresh');
    expect(sessionStorageService.hasSession()).toBe(true);
    expect(logSpy).not.toHaveBeenCalled();
    expect(infoSpy).not.toHaveBeenCalled();

    sessionStorageService.clear();
    expect(sessionStorageService.getAccessToken()).toBeNull();
    expect(sessionStorageService.getRefreshToken()).toBeNull();
    expect(sessionStorageService.hasSession()).toBe(false);
  });
});
