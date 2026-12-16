import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as leadSchema from './schemas/leads.schema.js';
import * as reportSchema from './schemas/report.schema.js';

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
