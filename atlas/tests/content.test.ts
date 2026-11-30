import { describe, expect, it, vi } from "vitest";
import { findEntries, getEntry, lessonIndex, lessons } from "../src/shared/content.js";
import { buildHandbookUrl, parseHandbookLocation, readLocation, writeLocation, type HandbookLocation } from "../src/shared/handbook-url.js";

describe("generated handbook content", () => {
  it("matches the published entry count for every lesson", () => {
    expect(lessonIndex.map(({ entryCount }) => entryCount)).toEqual([
      19, 33, 34, 19, 19, 19, 20, 20, 34, 20, 20, 20, 35, 20, 20, 33, 33, 20, 20, 16, 35, 23, 20, 22,
    ]);
  });

  it("assigns a unique ID to every entry", () => {
    const ids = lessons.flatMap((lesson) => lesson.entries.map((entry) => entry.id));
    expect(ids).toHaveLength(574);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("includes the sixteen Bài 27 entries and resolves them by ID", () => {
    const lesson27 = lessons.find((lesson) => lesson.number === 27);
    expect(lesson27?.titleEn).toBe("North Central Region");
    expect(lesson27?.entries).toHaveLength(16);
    expect(getEntry("l27-laterite")?.entry.term).toBe("Laterite");
    expect(getEntry("l27-lagoon")?.entry.meaningVi).toBe("Đầm phá");
  });

  it("unwraps the escaped plural notation in Coordinates", () => {
    const coordinates = lessons.find((lesson) => lesson.number === 1)?.entries.find((entry) => entry.term === "Coordinates");
    expect(coordinates?.partOfSpeech).toBe("noun [plural]");
  });

  it("renders escaped Markdown punctuation as plain text", () => {
    const acidic = lessons.find((lesson) => lesson.number === 2)?.entries.find((entry) => entry.term === "Acidic");
    expect(acidic?.definitionEn).toBe("Containing acid; having a pH value of less than 7.");
  });

  it("folds Vietnamese đ for Customs searches", () => {
    const customs = findEntries("hai quan").find(({ entry }) => entry.term === "Customs");
    expect(customs?.lesson.number).toBe(18);
    expect(customs?.entry.meaningVi).toBe("Hải quan");
  });

  it("looks up Agglomeration by its stable entry ID", () => {
    expect(getEntry("l18-agglomeration")?.entry.term).toBe("Agglomeration");
    expect(getEntry("l18-agglomeration")?.lesson.number).toBe(18);
  });

  it("returns no matches for an empty folded query", () => {
    expect(findEntries(" \t ")).toEqual([]);
  });
});

describe("handbook locations", () => {
  it("round-trips a shareable location", () => {
    const location: HandbookLocation = { lesson: 18, entryId: "l18-agglomeration", view: "cards" };
    const url = buildHandbookUrl(location);
    expect(url).toBe("/handbook/?lesson=18&entry=l18-agglomeration&view=cards");
    expect(parseHandbookLocation(url.slice(url.indexOf("?") + 1))).toEqual(location);
  });

  it("uses the selected lesson first when its entry parameter is invalid", () => {
    expect(parseHandbookLocation("?lesson=18&entry=missing&view=cards")).toEqual({
      lesson: 18,
      entryId: "l18-agglomeration",
      view: "cards",
    });
  });

  it("honours the lesson when the entry belongs to another lesson", () => {
    expect(parseHandbookLocation("?lesson=18&entry=l1-airspace")).toEqual({
      lesson: 18,
      entryId: "l18-agglomeration",
      view: "book",
    });
  });

  it("reads and writes the browser location", () => {
    const location = { pathname: "/handbook/", search: "?lesson=999" };
    const history = {
      pushState: vi.fn((_state: unknown, _title: string, url?: string | URL | null) => {
        location.search = new URL(String(url), "https://example.test").search;
      }),
      replaceState: vi.fn((_state: unknown, _title: string, url?: string | URL | null) => {
        location.search = new URL(String(url), "https://example.test").search;
      }),
    };
    vi.stubGlobal("window", {
      location,
      history,
      localStorage: { getItem: () => JSON.stringify({ lesson: 18, entryId: "l18-customs", view: "cards" }) },
    });

    try {
      expect(readLocation()).toEqual({ lesson: 18, entryId: "l18-customs", view: "cards" });
      writeLocation({ lesson: 18, entryId: "l18-agglomeration", view: "cards" }, "push");
      expect(parseHandbookLocation(location.search)).toEqual({
        lesson: 18,
        entryId: "l18-agglomeration",
        view: "cards",
      });
      expect(readLocation()).toEqual({ lesson: 18, entryId: "l18-agglomeration", view: "cards" });
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
