import "./load-env";
import { resolve } from "node:path";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { closeDb, getDb } from "../src/db";

async function main() {
  const db = getDb();
  if (!db) {
    console.error(
      "DATABASE_URL is not configured. Copy .env.example to .env.local and add your Postgres URL."
    );
    process.exit(1);
  }

  const migrationsFolder = resolve(process.cwd(), "drizzle");
  await migrate(db, { migrationsFolder });
  console.log("Applied database migrations from ./drizzle.");
  await closeDb();
}

main().catch(async (error) => {
  console.error("Migration failed:", error);
  await closeDb();
  process.exit(1);
});
