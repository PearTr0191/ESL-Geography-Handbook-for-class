/**
 * Merge the per-source audio selections (.scratch/audio/selection.json from
 * Wikimedia Commons, .scratch/audio/tts-selection.json from edge-tts) into
 * a single manifest consumed by the handbook UI.
 *
 * Fails loudly if any unique term in lessons.json has no audio, unless
 * --allow-missing is passed (used only for development).
 */
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const atlasDir = path.resolve(scriptDir, "..");
const lessons = JSON.parse(
  readFileSync(path.join(atlasDir, "src/data/generated/lessons.json"), "utf8"),
);
const scratch = path.join(atlasDir, ".scratch", "audio");
const commons = JSON.parse(
  existsSync(path.join(scratch, "selection.json"))
    ? readFileSync(path.join(scratch, "selection.json"), "utf8")
    : "{}",
);
const tts = JSON.parse(
  existsSync(path.join(scratch, "tts-selection.json"))
    ? readFileSync(path.join(scratch, "tts-selection.json"), "utf8")
    : "{}",
);
const allowMissing = process.argv.includes("--allow-missing");

const uniqueTerms = [
  ...new Set(
    lessons.flatMap((lesson) => lesson.entries.map((entry) => entry.term)),
  ),
];

const entries = {};
const missing = [];
for (const term of uniqueTerms) {
  const record = commons[term] ?? tts[term];
  if (!record) {
    missing.push(term);
    continue;
  }
  if (!existsSync(path.join(atlasDir, "public", record.file))) {
    console.error(`missing file for ${term}: ${record.file}`);
    process.exit(1);
  }
  entries[term] = { ...record, file: String(record.file) };
}

if (missing.length > 0) {
  console.error(`no audio for ${missing.length} terms:`);
  for (const term of missing) console.error(`  - ${term}`);
  if (!allowMissing) process.exit(1);
}

const output = {
  version: 1,
  counts: {
    terms: Object.keys(entries).length,
    commons: Object.values(entries).filter((e) => e.source === "commons").length,
    tts: Object.values(entries).filter((e) => e.source === "tts").length,
  },
  entries,
};
const target = path.join(atlasDir, "src", "data", "generated", "audio-manifest.json");
mkdirSync(path.dirname(target), { recursive: true });
writeFileSync(target, JSON.stringify(output, null, 2) + "\n");
console.log(
  `audio manifest written to ${path.relative(atlasDir, target)}: ` +
    `${output.counts.terms} terms (${output.counts.commons} commons, ${output.counts.tts} tts)`,
);
