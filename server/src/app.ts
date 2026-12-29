import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';

import { env } from './config/env';
import {
    errorHandler,
    notFoundHandler,
} from './middlewares';
import { rateLimit } from './middlewares/rateLimit';
import { routes } from './routes';

const app = new Hono();

const allowedOrigins = (env.CLIENT_ORIGIN || 'http://localhost:3000,http://localhost:3001')
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);

// CORS: allow the web and admin clients to call the API with a Bearer token
app.use(
    '*',
    cors({
        origin: (origin) => {
            if (!origin) return origin;
            const normalized = origin.replace(/\/+$/, '');
            return allowedOrigins.includes(normalized) ? origin : null;
        },
        allowHeaders: ['Authorization', 'Content-Type', 'X-Request-Id'],
        allowMethods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    })
);

// Middleware
app.use('*', logger());

// Rate limiting middleware
app.use('*', rateLimit);

// Routes
app.route('/', routes);

// 404 handler for unmatched routes
app.notFound(notFoundHandler);

// Global error handler
app.onError(errorHandler);

export default app;
