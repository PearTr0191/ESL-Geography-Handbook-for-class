import { readLocal, writeLocal } from "../shared/storage.js";

/**
 * Lessons the reader has marked as done. The set is small (24 lessons), so the
 * whole list is stored under one key and every mutation rewrites it.
 */
const STORAGE_NAME = "lessons-done";
const STORAGE_VERSION = 1;

function isNumberList(value: unknown): value is number[] {
  return Array.isArray(value) && value.every((item) => typeof item === "number" && Number.isInteger(item));
}

export function readDoneLessons(): Set<number> {
  const { value } = readLocal<number[]>(STORAGE_NAME, STORAGE_VERSION, isNumberList);
  return new Set(value ?? []);
}

export function writeDoneLessons(done: ReadonlySet<number>): void {
  writeLocal(STORAGE_NAME, STORAGE_VERSION, [...done].sort((left, right) => left - right));
}