import postgres from "postgres";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import * as schema from "./schema";

export type HopebaitDb = PostgresJsDatabase<typeof schema>;

declare global {
  var __hopebaitPgClient: postgres.Sql | undefined;
  var __hopebaitDrizzle: HopebaitDb | undefined;
}

export function isDatabaseConfigured(): boolean {
  const url = process.env.DATABASE_URL?.trim();
  return Boolean(url && (url.startsWith("postgres://") || url.startsWith("postgresql://")));
}

/**
 * Returns a lazy Postgres/Drizzle instance, or `null` when DATABASE_URL is unset.
 * Uses `prepare: false` for compatibility with Supabase transaction pooling (PgBouncer).
 */
export function getDb(): HopebaitDb | null {
  if (!isDatabaseConfigured()) return null;

  if (!globalThis.__hopebaitDrizzle) {
    const client = postgres(process.env.DATABASE_URL!.trim(), {
      max: 5,
      prepare: false,
      idle_timeout: 20,
      connect_timeout: 10,
    });
    globalThis.__hopebaitPgClient = client;
    globalThis.__hopebaitDrizzle = drizzle(client, { schema });
  }

  return globalThis.__hopebaitDrizzle;
}

export async function closeDb(): Promise<void> {
  if (globalThis.__hopebaitPgClient) {
    await globalThis.__hopebaitPgClient.end({ timeout: 5 });
    globalThis.__hopebaitPgClient = undefined;
    globalThis.__hopebaitDrizzle = undefined;
  }
}
