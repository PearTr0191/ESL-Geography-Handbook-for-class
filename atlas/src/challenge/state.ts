export interface QuizQuestion {
  id: string;
  entryId: string;
  question: string;
  choices: string[];
  answer: number;
  explanation: string;
}

export interface QuizBank {
  revision: number;
  questions: QuizQuestion[];
}

export const BANK_SIZE = 200;
export const SELECTION_SIZE = 40;
const POINTS_PER_CORRECT = 10;

export type AttemptStage = "intro" | "question" | "feedback" | "results";

export interface AttemptState {
  bankRevision: number;
  questionIds: string[];
  answers: Record<string, number>;
  currentIndex: number;
  stage: AttemptStage;
}

export interface AttemptScore {
  correct: number;
  total: number;
  points: number;
  maxPoints: number;
  percentage: number;
  band: string;
}

export interface WaygroundItem {
  title: string;
  url: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export function validateQuizBank(value: unknown): QuizBank {
  if (!isRecord(value) || !Number.isSafeInteger(value.revision) || (value.revision as number) < 1 || !Array.isArray(value.questions)) {
    throw new Error("The practice question bank has an invalid shape.");
  }
  if (value.questions.length !== BANK_SIZE) {
    throw new Error(`The practice question bank must contain exactly ${BANK_SIZE} questions.`);
  }

  const ids = new Set<string>();
  const questions = value.questions.map((candidate, index): QuizQuestion => {
    if (!isRecord(candidate)) throw new Error(`Practice question ${index + 1} is not an object.`);
    const { id, entryId, question, choices, answer, explanation } = candidate;
    if (
      !isNonEmptyString(id) || ids.has(id) ||
      !isNonEmptyString(entryId) || !/^l[1-9]\d*-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entryId) ||
      !isNonEmptyString(question) || !isNonEmptyString(explanation) ||
      !Array.isArray(choices) || choices.length !== 4 || !choices.every(isNonEmptyString) ||
      new Set(choices).size !== choices.length ||
      !Number.isInteger(answer) || (answer as number) < 0 || (answer as number) > 3
    ) {
      throw new Error(`Practice question ${index + 1} has an invalid shape.`);
    }
    ids.add(id);
    return { id, entryId, question, choices, answer: answer as number, explanation };
  });

  return { revision: value.revision as number, questions };
}

export function validateWayground(value: unknown): WaygroundItem[] {
  if (!Array.isArray(value)) return [];
  const valid: WaygroundItem[] = [];
  for (const candidate of value) {
    if (
      !isRecord(candidate) || !isNonEmptyString(candidate.title) || !isNonEmptyString(candidate.url) ||
      candidate.url !== candidate.url.trim() || !candidate.url.toLowerCase().startsWith("https://")
    ) continue;
    try {
      const url = new URL(candidate.url);
      if (url.protocol !== "https:" || url.username !== "" || url.password !== "") continue;
      valid.push({ title: candidate.title.trim(), url: url.href });
    } catch {
      // Invalid resource entries are rejected at the data boundary.
    }
  }
  return valid;
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const tmp = copy[i]!;
    copy[i] = copy[j]!;
    copy[j] = tmp;
  }
  return copy;
}

export function createAttempt(bank: QuizBank, random: () => number = Math.random): AttemptState {
  const pool = shuffle(bank.questions, random).slice(0, SELECTION_SIZE);
  return { bankRevision: bank.revision, questionIds: pool.map(({ id }) => id), answers: {}, currentIndex: 0, stage: "intro" };
}

export function selectedQuestions(bank: QuizBank, state: AttemptState): QuizQuestion[] {
  const byId = new Map(bank.questions.map((question) => [question.id, question]));
  return state.questionIds.map((id) => byId.get(id)).filter((question): question is QuizQuestion => Boolean(question));
}

export function isValidAttempt(value: unknown, bank: QuizBank): value is AttemptState {
  if (!isRecord(value) || value.bankRevision !== bank.revision) return false;
  if (!Array.isArray(value.questionIds) || value.questionIds.length !== SELECTION_SIZE) return false;
  if (!value.questionIds.every(isNonEmptyString) || new Set(value.questionIds).size !== SELECTION_SIZE) return false;
  const knownIds = new Set(bank.questions.map(({ id }) => id));
  if (value.questionIds.some((id) => !knownIds.has(id as string))) return false;
  if (!Number.isInteger(value.currentIndex) || !isRecord(value.answers)) return false;

  const index = value.currentIndex as number;
  if (index < 0 || index >= SELECTION_SIZE) return false;
  if (value.stage !== "intro" && value.stage !== "question" && value.stage !== "feedback" && value.stage !== "results") return false;

  const answers = value.answers;
  const answerIds = Object.keys(answers);
  if (answerIds.length > SELECTION_SIZE) return false;
  const order = value.questionIds as string[];
  for (let i = 0; i < answerIds.length; i += 1) {
    const id = order[i];
    if (id === undefined || answerIds[i] !== id) return false;
    const selected = answers[id];
    if (!Number.isInteger(selected) || (selected as number) < 0 || (selected as number) > 3) return false;
  }

  const answeredCount = answerIds.length;
  switch (value.stage) {
    case "intro":
      return index === 0 && answeredCount === 0;
    case "question":
      return answeredCount === index;
    case "feedback":
      return index < answeredCount;
    case "results":
      return answeredCount === SELECTION_SIZE && index === SELECTION_SIZE - 1;
    default:
      return false;
  }
}

export function restoreAttempt(value: unknown, bank: QuizBank): AttemptState {
  return isValidAttempt(value, bank)
    ? { ...value, answers: { ...value.answers } }
    : createAttempt(bank);
}

export function commitAnswer(state: AttemptState, bank: QuizBank, selectedIndex: number): AttemptState {
  if (state.stage !== "question" || !Number.isInteger(selectedIndex) || selectedIndex < 0 || selectedIndex > 3) return state;
  const question = selectedQuestions(bank, state)[state.currentIndex];
  if (!question || Object.hasOwn(state.answers, question.id)) return state;
  return {
    ...state,
    answers: { ...state.answers, [question.id]: selectedIndex },
    stage: "feedback",
  };
}

export function advanceAttempt(state: AttemptState): AttemptState {
  if (state.stage !== "feedback") return state;
  if (state.currentIndex === SELECTION_SIZE - 1) {
    return Object.keys(state.answers).length === SELECTION_SIZE
      ? { ...state, stage: "results" }
      : state;
  }
  const nextIndex = state.currentIndex + 1;
  const nextId = state.questionIds[nextIndex];
  const answered = nextId !== undefined && Object.hasOwn(state.answers, nextId);
  return { ...state, currentIndex: nextIndex, stage: answered ? "feedback" : "question" };
}

export function previousAttempt(state: AttemptState): AttemptState {
  if (state.stage !== "question" && state.stage !== "feedback") return state;
  if (state.currentIndex === 0) return state;
  return { ...state, currentIndex: state.currentIndex - 1, stage: "feedback" };
}

export function reviewAttempt(state: AttemptState): AttemptState {
  if (state.stage !== "results") return state;
  return { ...state, currentIndex: SELECTION_SIZE - 1, stage: "feedback" };
}

export function scoreAttempt(state: AttemptState, bank: QuizBank): AttemptScore {
  const questions = selectedQuestions(bank, state);
  const total = questions.length;
  const correct = questions.reduce((sum, question) => sum + (state.answers[question.id] === question.answer ? 1 : 0), 0);
  const percentage = total === 0 ? 0 : Math.round((correct / total) * 100);
  return {
    correct,
    total,
    points: correct * POINTS_PER_CORRECT,
    maxPoints: total * POINTS_PER_CORRECT,
    percentage,
    band: scoreBand(percentage),
  };
}

function scoreBand(percentage: number): string {
  if (percentage >= 90) return "Outstanding";
  if (percentage >= 75) return "Strong";
  if (percentage >= 50) return "Developing";
  return "Needs revision";
}