import { drizzle } from 'drizzle-orm/neon-serverless';
import { Pool } from '@neondatabase/serverless';
import * as schema from './schema';

const databaseUrl = process.env.DATABASE_URL;

export const isDbConfigured = !!databaseUrl;

let dbInstance: any = null;

if (isDbConfigured) {
  try {
    const pool = new Pool({ connectionString: databaseUrl });
    dbInstance = drizzle(pool, { schema });
  } catch (error) {
    console.error('Failed to initialize Drizzle with Neon Postgres:', error);
  }
}

export const db = dbInstance;
export * as schema from './schema';
