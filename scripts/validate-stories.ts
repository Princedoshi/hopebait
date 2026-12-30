import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { storiesSchema } from "../src/lib/schema";

const filePath = resolve(process.cwd(), "data/stories.json");
const raw = readFileSync(filePath, "utf8");

let json: unknown;
try {
  json = JSON.parse(raw);
} catch (error) {
  console.error("Failed to parse data/stories.json as valid JSON:");
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}

const result = storiesSchema.safeParse(json);
if (!result.success) {
  console.error("Validation failed for data/stories.json:\n");
  for (const issue of result.error.issues) {
    console.error(`  - [${issue.path.join(".")}] ${issue.message}`);
  }
  process.exit(1);
}

const sampleCount = result.data.filter((s) => s.isSample).length;
const realCount = result.data.length - sampleCount;
const categories = new Set(result.data.map((s) => s.category));
const moods = new Set(result.data.flatMap((s) => s.moods));

console.log(`Validated ${result.data.length} stories in data/stories.json.`);
console.log(`  Real: ${realCount} | Sample: ${sampleCount}`);
console.log(`  Categories covered: ${categories.size}/7`);
console.log(`  Moods covered: ${moods.size}/6`);
if (sampleCount > 0) {
  console.log("  Note: Replace isSample: true entries with verified real stories before launch.");
}
