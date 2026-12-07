import { describe, expect, it } from "vitest";
import { existsSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { lessons } from "../src/shared/content.js";
import manifestJson from "../src/data/generated/audio-manifest.json";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

type AudioEntry = {
  file: string;
  source: "commons" | "tts";
  license?: string;
  descriptionurl?: string;
  tts?: { engine: string; voice: string; rate: string };
};

const manifest = manifestJson as unknown as {
  version: number;
  counts: { terms: number; commons: number; tts: number };
  entries: Record<string, AudioEntry>;
};

describe("audio manifest", () => {
  it("covers every unique headword in the handbook", () => {
    const terms = new Set(lessons.flatMap((lesson) => lesson.entries.map((entry) => entry.term)));
    for (const term of terms) {
      expect(manifest.entries, `missing audio for "${term}"`).toHaveProperty(term);
    }
    expect(manifest.counts.terms).toBe(terms.size);
  });

  it("points at files that exist on disk and are non-trivial", () => {
    for (const [term, entry] of Object.entries(manifest.entries)) {
      const diskPath = path.join(root, "public", entry.file);
      expect(existsSync(diskPath), `missing file for "${term}": ${entry.file}`).toBe(true);
      expect(statSync(diskPath).size, `suspiciously small file for "${term}"`).toBeGreaterThan(500);
    }
  });

  it("records a usable source for every entry", () => {
    for (const [term, entry] of Object.entries(manifest.entries)) {
      if (entry.source === "commons") {
        expect(entry.descriptionurl, `commons attribution link missing for "${term}"`).toBeTruthy();
        expect(entry.license, `commons license missing for "${term}"`).toBeTruthy();
      } else {
        expect(entry.tts?.voice, `tts voice missing for "${term}"`).toBeTruthy();
      }
    }
  });
});
