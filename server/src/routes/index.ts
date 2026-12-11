import { Hono } from 'hono';

import { sendSuccess } from '@/middlewares';
import { healthService } from '@/services/health.service';

import { adminsRouter } from './admins';
import { adminTransactionRouter } from './adminTransaction.routes';
import { authRouter } from './auth';
import { festsRouter } from './fests';
import { healthRouter } from './health';
import { participantRouter } from './participant.routes';
import { registrationRouter } from './registration.routes';
import { teamRouter } from './team.routes';
import { testRouter } from './test';
import { transactionRouter } from './transaction.routes';
import { usersRouter } from './users';

export const routes = new Hono();

// Core & Health routes
routes.route('/health', healthRouter);
routes.route('/test', testRouter);

// Authentication, Profile & Admin RBAC routes
routes.route('/auth', authRouter);
routes.route('/users', usersRouter);
routes.route('/admins', adminsRouter);
routes.route('/fests', festsRouter);

// Participant Operations & Management routes
routes.route('/registrations', registrationRouter);
routes.route('/teams', teamRouter);
routes.route('/transactions', transactionRouter);
routes.route('/admin/transactions', adminTransactionRouter);
routes.route('/participant', participantRouter);

routes.get('/', (c) => {
    return sendSuccess(c, healthService.about());
});
