import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { sourcesListSchema } from "../src/pipeline/source-schema";

const filePath = resolve(process.cwd(), "data/sources.json");
const raw = JSON.parse(readFileSync(filePath, "utf8"));
const result = sourcesListSchema.safeParse(raw);

if (!result.success) {
  console.error("Validation failed for data/sources.json:");
  for (const issue of result.error.issues) {
    console.error(`  - [${issue.path.join(".")}] ${issue.message}`);
  }
  process.exit(1);
}

const indiaCount = result.data.filter((s) => s.defaultRegion === "india").length;
const worldCount = result.data.filter((s) => s.defaultRegion === "world").length;
const tier1Count = result.data.filter((s) => s.trustTier === 1).length;
console.log(`Validated ${result.data.length} RSS/Atom sources.`);
console.log(`  India: ${indiaCount} | World: ${worldCount} | Tier 1: ${tier1Count}`);
