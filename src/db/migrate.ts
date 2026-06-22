import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { Pool } from 'pg';

/**
 * Applies pending SQL migrations from ./drizzle using the runtime
 * (node-postgres) migrator. This works in the slim production image where
 * drizzle-kit is not installed. Called from bootstrap before the app listens.
 */
export async function runMigrations(): Promise<void> {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL is not set — cannot run migrations');
  }

  const pool = new Pool({ connectionString });
  try {
    const db = drizzle(pool);
    await migrate(db, { migrationsFolder: './drizzle' });
    console.log('[migrate] migrations applied');
  } finally {
    await pool.end();
  }
}
