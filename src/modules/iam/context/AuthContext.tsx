import { useQueryClient } from '@tanstack/react-query';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { httpClient } from '../../../shared/http/httpClient';
import { authApi } from '../api/authApi';
import { sessionStorageService } from '../storage/sessionStorage';
import type { Instrumentador, LoginRequest } from '../types/iam.types';

export type AuthStatus = 'BOOTSTRAPPING' | 'UNAUTHENTICATED' | 'AUTHENTICATED';

interface AuthContextValue {
  status: AuthStatus;
  user: Instrumentador | null;
  sessionMessage: string | null;
  clearSessionMessage: () => void;
  login: (credentials: LoginRequest) => Promise<Instrumentador>;
  logout: () => void;
  refreshProfile: () => Promise<Instrumentador | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<AuthStatus>(() =>
    sessionStorageService.hasSession() ? 'BOOTSTRAPPING' : 'UNAUTHENTICATED'
  );
  const [user, setUser] = useState<Instrumentador | null>(null);
  const [sessionMessage, setSessionMessage] = useState<string | null>(null);

  const clearSessionMessage = useCallback(() => {
    setSessionMessage(null);
  }, []);

  const handleSessionExpired = useCallback(() => {
    sessionStorageService.clear();
    queryClient.clear();
    setUser(null);
    setStatus('UNAUTHENTICATED');
    setSessionMessage('Sua sessão expirou ou foi encerrada. Faça login novamente para continuar.');
  }, [queryClient]);

  useEffect(() => {
    httpClient.setOnSessionExpired(handleSessionExpired);
    return () => {
      httpClient.setOnSessionExpired(undefined);
    };
  }, [handleSessionExpired]);

  useEffect(() => {
    if (!sessionStorageService.hasSession()) {
      setStatus('UNAUTHENTICATED');
      return;
    }

    let cancelled = false;
    const bootstrap = async () => {
      try {
        const me = await authApi.getMe();
        if (!cancelled) {
          setUser(me);
          setStatus('AUTHENTICATED');
          setSessionMessage(null);
        }
      } catch {
        if (!cancelled) {
          sessionStorageService.clear();
          queryClient.clear();
          setUser(null);
          setStatus('UNAUTHENTICATED');
          setSessionMessage((prev) =>
            prev ?? 'Sua sessão expirou ou foi encerrada. Faça login novamente para continuar.'
          );
        }
      }
    };

    void bootstrap();
    return () => {
      cancelled = true;
    };
  }, [queryClient]);

  const login = useCallback(async (credentials: LoginRequest): Promise<Instrumentador> => {
    setSessionMessage(null);
    const tokens = await authApi.login({
      login: credentials.login.trim(),
      senha: credentials.senha,
    });
    sessionStorageService.setTokens(tokens);
    try {
      const me = await authApi.getMe();
      setUser(me);
      setStatus('AUTHENTICATED');
      return me;
    } catch (err) {
      sessionStorageService.clear();
      setUser(null);
      setStatus('UNAUTHENTICATED');
      throw err;
    }
  }, []);

  const logout = useCallback(() => {
    sessionStorageService.clear();
    queryClient.clear();
    setUser(null);
    setSessionMessage(null);
    setStatus('UNAUTHENTICATED');
  }, [queryClient]);

  const refreshProfile = useCallback(async (): Promise<Instrumentador | null> => {
    try {
      const me = await authApi.getMe();
      setUser(me);
      setStatus('AUTHENTICATED');
      return me;
    } catch {
      return null;
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      sessionMessage,
      clearSessionMessage,
      login,
      logout,
      refreshProfile,
    }),
    [status, user, sessionMessage, clearSessionMessage, login, logout, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth deve ser utilizado dentro de AuthProvider.');
  }
  return ctx;
}
