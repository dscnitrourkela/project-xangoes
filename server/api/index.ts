import { handle } from 'hono/vercel';

import app from '../src/app';
import { validateEnv } from '../src/config/env';

// Validate required environment variables once on cold start
validateEnv();

const handler = handle(app);

export const GET = handler;
export const POST = handler;
export const PUT = handler;
export const PATCH = handler;
export const DELETE = handler;
export const OPTIONS = handler;
export const HEAD = handler;
