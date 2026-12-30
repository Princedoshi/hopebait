import { config } from "dotenv";
import { resolve } from "node:path";

/**
 * Loads environment variables for CLI scripts and tooling (Next.js convention).
 * `.env.local` (gitignored, holds secrets) takes precedence over `.env`.
 * Variables already present in the process environment always win.
 */
const cwd = process.cwd();
config({ path: resolve(cwd, ".env.local"), quiet: true });
config({ path: resolve(cwd, ".env"), quiet: true });
