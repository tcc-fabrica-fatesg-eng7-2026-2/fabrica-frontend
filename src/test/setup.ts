import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { resetMockCadastrosDb } from './msw/cadastrosHandlers';
import { resetMockIamDb } from './msw/handlers';
import { resetMockIntegracoesNotificacoesDb } from './msw/integracoesNotificacoesHandlers';
import { resetMockSchedulingDb } from './msw/schedulingHandlers';
import { server } from './msw/server';

beforeAll(() => {
  server.listen({ onUnhandledRequest: 'error' });
});

afterEach(() => {
  cleanup();
  server.resetHandlers();
  resetMockIamDb();
  resetMockCadastrosDb();
  resetMockSchedulingDb();
  resetMockIntegracoesNotificacoesDb();
  window.sessionStorage.clear();
});

afterAll(() => {
  server.close();
});
