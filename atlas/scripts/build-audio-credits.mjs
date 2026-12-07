/**
 * Generate AUDIO-CREDITS.md listing every bundled pronunciation file with
 * its source and licence. Wikimedia Commons files require attribution under
 * their licences; TTS clips are listed separately as generated content.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const atlasDir = path.resolve(scriptDir, "..");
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

const rows = [];
for (const [term, rec] of Object.entries(commons)) {
  const license = [rec.license, rec.licenseUrl].filter(Boolean).join(" ");
  rows.push({ term, file: rec.file, source: "Wikimedia Commons", detail: rec.commonsFile, artist: rec.artist, license, link: rec.descriptionurl });
}
for (const [term, rec] of Object.entries(tts)) {
  if (commons[term]) continue; // Commons recording wins when both exist
  const v = rec.tts ?? {};
  rows.push({ term, file: rec.file, source: "Generated TTS", detail: `${v.engine} · ${v.voice} · rate ${v.rate}`, artist: "", license: "Generated audio (Microsoft neural voice)", link: "" });
}
rows.sort((a, b) => a.term.localeCompare(b.term));

const esc = (s) => String(s ?? "").replace(/\|/g, "\\|").replace(/\r?\n/g, " ").trim();
const lines = [
  "# Pronunciation audio credits",
  "",
  "Every headword in the A9K56 Geography handbook ships with a bundled pronunciation.",
  "All files under `public/assets/audio/` were synthesized with one voice:",
  "",
  "1. **Text-to-speech** — synthesized locally with Microsoft neural voices via `edge-tts`",
  "   (voice `en-GB-SoniaNeural`, rate −10%, the same voice for every entry for a",
  "   consistent read). Accents follow the British IPA used in the manuscript; multiword",
  "   phrases are synthesized wholesale rather than stitched from single words.",
  "   Nine Commons human recordings were trialled and then replaced with TTS so that",
  "   every entry sounds the same; the Commons pipeline remains in",
  "   `scripts/fetch-commons-audio.py` if a future revision wants human voices back.",
  "",
  "| Term | File | Source | Author / detail | Licence | Link |",
  "|---|---|---|---|---|---|",
  ...rows.map(
    (r) =>
      `| ${esc(r.term)} | ${esc(r.file)} | ${r.source} | ${esc(r.artist || r.detail)} | ${esc(r.license)} | ${r.link ? `[source](${r.link})` : ""} |`,
  ),
  "",
];

writeFileSync(path.join(atlasDir, "AUDIO-CREDITS.md"), lines.join("\n"));
console.log(`AUDIO-CREDITS.md written: ${rows.length} entries (${Object.keys(commons).length} commons, ${Object.keys(tts).length} tts)`);
