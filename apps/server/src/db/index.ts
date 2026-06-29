import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

import * as schema from './schema.ts';

const connectionString = process.env.DATABASE_URL;
if (connectionString == null) {
  throw new Error('process.env.DATABASE_URL is not set. Unable to connect to database.');
}

const client = postgres(connectionString);
export const db = drizzle(client, { schema });
