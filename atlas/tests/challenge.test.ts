import { afterAll, describe, expect, it, vi } from "vitest";
import {
  advanceAttempt,
  commitAnswer,
  createAttempt,
  previousAttempt,
  restoreAttempt,
  reviewAttempt,
  scoreAttempt,
  selectedQuestions,
  SELECTION_SIZE,
  validateQuizBank,
  validateWayground,
  type AttemptState,
  type QuizBank,
} from "../src/challenge/state.js";
import bankData from "../src/data/quiz.json";

vi.stubGlobal("document", { documentElement: { dataset: { root: "/" } } } as unknown as Document);
const { buildHandbookUrl } = await import("../src/shared/handbook-link.js");
afterAll(() => vi.unstubAllGlobals());

const bank: QuizBank = validateQuizBank(bankData);

function seeded(seed: number): () => number {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function startAttempt(seed = 7): AttemptState {
  return { ...createAttempt(bank, seeded(seed)), stage: "question" };
}

function answerAttempt(choices: number[], seed = 7): AttemptState {
  let state = startAttempt(seed);
  for (const choice of choices) {
    state = commitAnswer(state, bank, choice);
    state = advanceAttempt(state);
  }
  return state;
}

describe("challenge question bank", () => {
  it("holds exactly 200 authored questions", () => {
    expect(bank.questions).toHaveLength(200);
  });

  it("draws 40 unique questions that all belong to the bank for each attempt", () => {
    const state = createAttempt(bank, seeded(11));
    const ids = state.questionIds;
    const known = new Set(bank.questions.map(({ id }) => id));

    expect(ids).toHaveLength(SELECTION_SIZE);
    expect(new Set(ids).size).toBe(SELECTION_SIZE);
    expect(ids.every((id) => known.has(id))).toBe(true);
  });

  it("produces a different selection from a different random seed", () => {
    const a = createAttempt(bank, seeded(1)).questionIds;
    const b = createAttempt(bank, seeded(2)).questionIds;

    expect(a).not.toEqual(b);
  });
});

describe("challenge attempt state", () => {
  it("scores an attempt with zero correct answers", () => {
    const start = startAttempt();
    const choices = selectedQuestions(bank, start).map(({ answer }) => (answer + 1) % 4);

    const state = answerAttempt(choices);

    expect(state.stage).toBe("results");
    expect(scoreAttempt(state, bank).correct).toBe(0);
  });

  it("scores an attempt with every answer correct", () => {
    const start = startAttempt();
    const choices = selectedQuestions(bank, start).map(({ answer }) => answer);

    const state = answerAttempt(choices);

    expect(scoreAttempt(state, bank).correct).toBe(SELECTION_SIZE);
  });

  it("derives a mixed score from committed answers", () => {
    const start = startAttempt();
    const choices = selectedQuestions(bank, start).map(({ answer }, index) => index % 2 === 0 ? answer : (answer + 1) % 4);

    const state = answerAttempt(choices);

    expect(scoreAttempt(state, bank).correct).toBe(SELECTION_SIZE / 2);
  });

  it("reports points, percentage and a band alongside the correct count", () => {
    const start = startAttempt();
    const choices = selectedQuestions(bank, start).map(({ answer }) => answer);
    const state = answerAttempt(choices);
    const score = scoreAttempt(state, bank);

    expect(score.points).toBe(score.correct * 10);
    expect(score.maxPoints).toBe(SELECTION_SIZE * 10);
    expect(score.percentage).toBe(100);
    expect(score.band).toBe("Outstanding");
  });

  it("does not commit the same question more than once", () => {
    const started = startAttempt();
    const first = selectedQuestions(bank, started)[0]!;
    const once = commitAnswer(started, bank, 0);
    const repeated = commitAnswer(once, bank, 1);

    expect(once.answers[first.id]).toBe(0);
    expect(repeated).toBe(once);
    expect(scoreAttempt(repeated, bank).correct).toBe(first.answer === 0 ? 1 : 0);
  });

  it("starts a fresh attempt when the saved bank revision differs", () => {
    const saved = { ...startAttempt(), bankRevision: bank.revision - 1 };

    const restored = restoreAttempt(saved, bank);

    expect(restored.stage).toBe("intro");
    expect(restored.bankRevision).toBe(bank.revision);
    expect(restored.answers).toEqual({});
    expect(restored.questionIds).toHaveLength(SELECTION_SIZE);
  });

  it("rejects a saved attempt whose selection is not 40 unique bank questions", () => {
    const saved = { ...startAttempt(), questionIds: bank.questions.slice(0, 10).map(({ id }) => id) };

    const restored = restoreAttempt(saved, bank);

    expect(restored.stage).toBe("intro");
    expect(restored.questionIds).toHaveLength(SELECTION_SIZE);
    expect(new Set(restored.questionIds).size).toBe(SELECTION_SIZE);
  });

  it("moves back to an answered question without losing committed answers", () => {
    const start = startAttempt();
    const questions = selectedQuestions(bank, start);
    let state = commitAnswer(start, bank, questions[0]?.answer ?? 0);
    state = advanceAttempt(state);
    state = commitAnswer(state, bank, questions[1]?.answer ?? 0);

    const back = previousAttempt(state);

    expect(back.currentIndex).toBe(0);
    expect(back.stage).toBe("feedback");
    expect(Object.keys(back.answers)).toHaveLength(2);
  });

  it("returns to the last question for review from the results screen", () => {
    const start = startAttempt();
    const choices = selectedQuestions(bank, start).map(({ answer }) => answer);
    const done = answerAttempt(choices);

    const reviewing = reviewAttempt(done);

    expect(reviewing.stage).toBe("feedback");
    expect(reviewing.currentIndex).toBe(SELECTION_SIZE - 1);
    expect(Object.keys(reviewing.answers)).toHaveLength(SELECTION_SIZE);
  });

  it("builds a Book-view review deep link for the missed entry", () => {
    const url = buildHandbookUrl({ lesson: 18, entryId: "l18-customs", view: "book" });

    expect(url).toBe("/handbook/?lesson=18&entry=l18-customs&view=book");
  });

  it("ignores a stored score and counts only committed answers", () => {
    const started = startAttempt();
    const first = selectedQuestions(bank, started)[0]!;
    const partial = commitAnswer(started, bank, first.answer);
    const forged = { ...partial, score: 400 };

    expect(scoreAttempt(forged, bank).correct).toBe(1);
  });

  it("accepts only absolute HTTPS Wayground links", () => {
    const resources = validateWayground([
      { title: "Practice set", url: "https://example.org/quiz" },
      { title: "Insecure", url: "http://example.org/quiz" },
      { title: "Malformed", url: "not a URL" },
    ]);

    expect(resources).toEqual([{ title: "Practice set", url: "https://example.org/quiz" }]);
  });
});