import { setupServer } from 'msw/node';
import { cadastrosHandlers } from './cadastrosHandlers';
import { handlers } from './handlers';
import { schedulingHandlers } from './schedulingHandlers';

export const server = setupServer(...handlers, ...cadastrosHandlers, ...schedulingHandlers);
