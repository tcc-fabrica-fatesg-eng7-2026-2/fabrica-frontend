import { setupServer } from 'msw/node';
import { cadastrosHandlers } from './cadastrosHandlers';
import { handlers } from './handlers';

export const server = setupServer(...handlers, ...cadastrosHandlers);
