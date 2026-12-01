import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, type RenderResult } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';
import { AuthProvider } from '../modules/iam/context/AuthContext';
import { ToastProvider } from '../shared/components/ToastProvider';

export interface RenderAppOptions {
  initialEntries?: string[];
}

export function createTestQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
      mutations: {
        retry: false,
      },
    },
  });
}

export function renderApp(options: RenderAppOptions = {}): RenderResult & { queryClient: QueryClient } {
  const queryClient = createTestQueryClient();
  const initialEntries = options.initialEntries ?? ['/'];

  const result = render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <MemoryRouter initialEntries={initialEntries}>
          <AuthProvider>
            <AppRoutes />
          </AuthProvider>
        </MemoryRouter>
      </ToastProvider>
    </QueryClientProvider>
  );

  return { ...result, queryClient };
}
