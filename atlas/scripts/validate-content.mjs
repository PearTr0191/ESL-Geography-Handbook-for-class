import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const atlasDirectory = path.resolve(scriptDirectory, "..");
const projectDirectory = path.resolve(atlasDirectory, "..");
const sourceName = "G12 Geography Vocabulary Handbook.md";
const sourcePath = path.join(projectDirectory, sourceName);
const generatedDirectory = path.join(atlasDirectory, "src", "data", "generated");
const expectedNumbers = [1, 2, 3, 5, 7, 8, 9, 11, 12, 13, 14, 16, 17, 18, 20, 21, 22, 24, 25, 27, 28, 29, 31, 33];
const expectedCounts = [19, 33, 34, 19, 19, 19, 20, 20, 34, 20, 20, 20, 35, 20, 20, 33, 33, 20, 20, 16, 35, 23, 20, 22];
const failures = [];

async function readJson(name) {
  try {
    return JSON.parse(await readFile(path.join(generatedDirectory, name), "utf8"));
  } catch (error) {
    failures.push(`Cannot read generated ${name}: ${error instanceof Error ? error.message : String(error)}`);
    return undefined;
  }
}

let sourceBuffer;
let source;
try {
  sourceBuffer = await readFile(sourcePath);
  source = sourceBuffer.toString("utf8").replace(/^\uFEFF/, "");
} catch (error) {
  failures.push(`Cannot read source ${sourceName}: ${error instanceof Error ? error.message : String(error)}`);
}

const lessons = await readJson("lessons.json");
const lessonIndex = await readJson("lesson-index.json");
const manifest = await readJson("manifest.json");

if (Array.isArray(lessons)) {
  const numbers = lessons.map((lesson) => lesson?.number);
  if (lessons.length !== expectedNumbers.length || numbers.some((number, index) => number !== expectedNumbers[index])) {
    failures.push(`Lesson order mismatch: expected ${expectedNumbers.join(", ")}; received ${numbers.join(", ")}`);
  }

  const counts = lessons.map((lesson) => Array.isArray(lesson?.entries) ? lesson.entries.length : -1);
  if (counts.some((count, index) => count !== expectedCounts[index]) || counts.length !== expectedCounts.length) {
    failures.push(`Per-lesson counts mismatch: expected ${expectedCounts.join(", ")}; received ${counts.join(", ")}`);
  }

  const allEntries = lessons.flatMap((lesson) => Array.isArray(lesson?.entries) ? lesson.entries : []);
  const ids = allEntries.map((entry) => entry?.id);
  if (allEntries.length !== 574) failures.push(`Expected 574 entries; received ${allEntries.length}`);
  if (new Set(ids).size !== 574) failures.push(`Expected 574 unique entry IDs; received ${new Set(ids).size} unique IDs`);
  const fieldNames = ["id", "term", "ipa", "partOfSpeech", "definitionEn", "meaningVi", "exampleEn", "exampleVi"];
  for (const [entryNumber, entry] of allEntries.entries()) {
    for (const field of fieldNames) {
      if (typeof entry?.[field] !== "string" || entry[field].trim() === "") {
        failures.push(`Entry ${entryNumber + 1} has an empty or missing ${field}`);
      }
    }
  }

  if (Array.isArray(lessonIndex)) {
    const expectedIndex = lessons.map(({ number, titleEn, titleVi, starred, entries }) => ({
      number, titleEn, titleVi, starred, entryCount: entries.length,
    }));
    if (JSON.stringify(lessonIndex) !== JSON.stringify(expectedIndex)) failures.push("lesson-index.json does not match lessons.json");
  } else if (lessonIndex !== undefined) {
    failures.push("lesson-index.json must be an array");
  }
}

if (source !== undefined && sourceBuffer) {
  const arrowLineCount = source.split(/\r?\n/).filter((line) => line.startsWith("→")).length;
  if (arrowLineCount !== 1148) failures.push(`Expected 1,148 arrow lines in source; received ${arrowLineCount}`);
  if (manifest?.sourceSha256 !== createHash("sha256").update(sourceBuffer).digest("hex")) {
    failures.push("manifest.json sourceSha256 does not match the current manuscript");
  }
}

if (manifest) {
  if (manifest.lessonCount !== 24) failures.push(`manifest lessonCount must be 24; received ${manifest.lessonCount}`);
  if (manifest.entryCount !== 574) failures.push(`manifest entryCount must be 574; received ${manifest.entryCount}`);
  if (JSON.stringify(manifest.perLesson) !== JSON.stringify(expectedNumbers.map((number, index) => ({ number, entries: expectedCounts[index] })))) {
    failures.push("manifest perLesson does not match the required counts");
  }
}

const quizPath = path.join(atlasDirectory, "src", "data", "quiz.json");
try {
  const quiz = JSON.parse(await readFile(quizPath, "utf8"));
  const knownIds = new Set(Array.isArray(lessons) ? lessons.flatMap((lesson) => lesson.entries.map((entry) => entry.id)) : []);
  const questions = Array.isArray(quiz) ? quiz : quiz?.questions;
  if (!Array.isArray(questions)) {
    failures.push("quiz.json must be an array or contain a questions array");
  } else {
    for (const [index, item] of questions.entries()) {
      if (typeof item?.entryId !== "string" || !knownIds.has(item.entryId)) {
        failures.push(`quiz.json item ${index + 1} has unresolved entryId ${String(item?.entryId)}`);
      }
    }
    console.log(`Quiz links: checked ${questions.length} item(s).`);
  }
} catch (error) {
  if (error?.code === "ENOENT") {
    console.log("Quiz links: skipped; atlas/src/data/quiz.json does not exist yet (owned by another packet). ");
  } else {
    failures.push(`Cannot validate quiz.json: ${error instanceof Error ? error.message : String(error)}`);
  }
}

console.log("Content validation report");
console.log(`Lessons: ${Array.isArray(lessons) ? lessons.length : "unavailable"} / 24`);
console.log(`Entries: ${Array.isArray(lessons) ? lessons.reduce((sum, lesson) => sum + (lesson.entries?.length ?? 0), 0) : "unavailable"} / 574`);
if (Array.isArray(lessons)) {
  for (const [index, lesson] of lessons.entries()) {
    console.log(`Bài ${lesson.number}: ${lesson.entries?.length ?? 0} entries (expected ${expectedCounts[index] ?? "none"})`);
  }
}
console.log(`Arrow lines: ${source === undefined ? "unavailable" : source.split(/\r?\n/).filter((line) => line.startsWith("→")).length} / 1148`);
console.log(`Unique IDs: ${Array.isArray(lessons) ? new Set(lessons.flatMap((lesson) => lesson.entries?.map((entry) => entry.id) ?? [])).size : "unavailable"} / 574`);

if (failures.length > 0) {
  console.error(`FAIL (${failures.length} issue${failures.length === 1 ? "" : "s"})`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log("PASS: source, generated files, lesson counts, IDs and required fields reconcile.");
}
