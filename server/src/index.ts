import { serve } from '@hono/node-server';
import app from './app';
import {
  env,
  validateEnv,
} from './config/env';

// Validate environment variables on startup
validateEnv();

const server = {
    port: env.PORT,
    fetch: app.fetch,
};

// Start Node HTTP server when running under tsx/Node.js
if (typeof (globalThis as Record<string, unknown>).Bun === 'undefined') {
    serve({
        fetch: app.fetch,
        port: env.PORT,
    }, (info) => {
        console.log(`Server listening on http://localhost:${info.port}`);
    });
}

export default server;
