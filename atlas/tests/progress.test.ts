import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readDoneLessons, writeDoneLessons } from "../src/handbook/progress.js";

function memoryStorage(): Storage {
  const entries = new Map<string, string>();
  return {
    get length() {
      return entries.size;
    },
    clear: () => entries.clear(),
    getItem: (key) => entries.get(key) ?? null,
    key: (index) => [...entries.keys()][index] ?? null,
    removeItem: (key) => void entries.delete(key),
    setItem: (key, value) => void entries.set(key, value),
  } as Storage;
}

describe("lesson completion progress", () => {
  beforeEach(() => {
    vi.stubGlobal("window", { localStorage: memoryStorage() });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("starts with no lessons marked done", () => {
    expect([...readDoneLessons()]).toEqual([]);
  });

  it("round-trips the lessons marked done and keeps them sorted", () => {
    writeDoneLessons(new Set([18, 3, 7]));

    expect([...readDoneLessons()]).toEqual([3, 7, 18]);
  });

  it("clears a lesson that is marked done twice", () => {
    writeDoneLessons(new Set([18]));
    const done = readDoneLessons();
    done.delete(18);
    writeDoneLessons(done);

    expect([...readDoneLessons()]).toEqual([]);
  });

  it("ignores a stored payload that is not a list of lesson numbers", () => {
    window.localStorage.setItem("a9k56:lessons-done:v1", JSON.stringify(["18"]));

    expect([...readDoneLessons()]).toEqual([]);
  });
});