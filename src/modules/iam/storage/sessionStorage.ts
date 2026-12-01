import type { AuthTokens } from '../types/iam.types';

const STORAGE_KEY = 'fabrica.auth.session.v1';

interface StoredSession {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}

let memoryFallback: StoredSession | null = null;

function readStorage(): StoredSession | null {
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      const raw = window.sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Partial<StoredSession>;
      if (typeof parsed.accessToken === 'string' && typeof parsed.refreshToken === 'string') {
        return {
          accessToken: parsed.accessToken,
          refreshToken: parsed.refreshToken,
          expiresAt: typeof parsed.expiresAt === 'number' ? parsed.expiresAt : 0,
        };
      }
      return null;
    }
  } catch {
    return memoryFallback;
  }
  return memoryFallback;
}

function writeStorage(session: StoredSession | null): void {
  memoryFallback = session;
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      if (session === null) {
        window.sessionStorage.removeItem(STORAGE_KEY);
      } else {
        window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
      }
    }
  } catch {
    // Fallback em memoria ja atualizado; nunca logar credenciais
  }
}

export const sessionStorageService = {
  setTokens(tokens: AuthTokens): void {
    const expiresAt = Date.now() + tokens.expiresInSeconds * 1000;
    writeStorage({
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      expiresAt,
    });
  },

  getAccessToken(): string | null {
    return readStorage()?.accessToken ?? null;
  },

  getRefreshToken(): string | null {
    return readStorage()?.refreshToken ?? null;
  },

  hasSession(): boolean {
    const current = readStorage();
    return Boolean(current?.accessToken || current?.refreshToken);
  },

  clear(): void {
    writeStorage(null);
  },
};
