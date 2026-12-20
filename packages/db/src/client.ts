import { config } from 'dotenv';
import { fileURLToPath } from 'node:url';
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as leadSchema from './schemas/leads.schema.js';
import * as reportSchema from './schemas/report.schema.js';

// Load packages/db/.env by path, not by the process's working directory, so the
// URL is found whichever app imports this package. Variables that are already
// set (for example in production) are never overridden.
config({ path: fileURLToPath(new URL('../.env', import.meta.url)), quiet: true });

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error('DATABASE_URL must be set to initialize the database.');
}

export const db = drizzle({
  client: neon(databaseUrl),
  schema: {
    ...leadSchema,
    ...reportSchema,
  },
});
