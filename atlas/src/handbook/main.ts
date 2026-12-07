import { el, qs } from "../shared/dom.js";
import { findEntries, getEntry, getLesson, lessonIndex, lessons, type Entry, type Lesson } from "../shared/content.js";
import { buildHandbookUrl, readLocation, writeLocation, type View } from "../shared/handbook-url.js";
import { mountShell } from "../shared/shell.js";
import { mountTerrain } from "../shared/terrain.js";
import { writeLocal } from "../shared/storage.js";
import { createViewMotion } from "./motion.js";
import { readDoneLessons, writeDoneLessons } from "./progress.js";
import { bindViewDrag } from "./view-drag.js";
import { createAudioButton } from "../shared/audio.js";
import {
  adjacentLessonLocation,
  changeReaderView,
  fromHandbookLocation,
  moveBookSpread,
  moveTerm,
  spreadForEntry,
  toHandbookLocation,
  type ReaderLocation,
} from "./state.js";

mountShell("handbook");
void mountTerrain();

function required<T extends HTMLElement>(selector: string): T {
  const node = qs<T>(selector);
  if (!node) throw new Error(`Handbook route is missing ${selector}.`);
  return node;
}

const reader = required<HTMLElement>("[data-reader]");
const lessonNav = required<HTMLElement>("[data-lesson-index]");
const lessonList = required<HTMLOListElement>(".lesson-index__list");
const stage = required<HTMLElement>(".reader__stage");
const searchInput = required<HTMLInputElement>("[data-search-input]");
const searchForm = required<HTMLFormElement>("[data-search-form]");
const viewSwitch = required<HTMLElement>("[data-viewswitch]");
const viewRadios = Array.from(viewSwitch.querySelectorAll<HTMLInputElement>("[data-view-radio]"));
const readerStatus = required<HTMLElement>("[data-reader-status]");

const SEARCH_PAGE_SIZE = 32;
const ACTIVE_WORD = ".leaf--active [data-term-anchor], .flashcard [data-term-anchor]";
let location = fromHandbookLocation(readLocation());
let visibleLeaves: 1 | 2 = stage.clientWidth >= 720 ? 2 : 1;
let searchQuery = "";
let searchLimit = SEARCH_PAGE_SIZE;
let searchMatches: Array<{ lesson: Lesson; entry: Entry }> = [];
let cardRevealed = false;
const doneLessons = readDoneLessons();
const motion = createViewMotion(stage);

function savePosition(): void {
  writeLocal("reading-position", 1, toHandbookLocation(location));
}

function updateViewSwitch(): void {
  viewSwitch.dataset.view = location.view;
  for (const radio of viewRadios) radio.checked = radio.value === location.view;
}

function revealCurrentLesson(): void {
  const current = lessonList.querySelector<HTMLElement>("[aria-current='true']");
  if (!current || !lessonList.clientHeight) return;
  const listTop = lessonList.getBoundingClientRect().top;
  const visibleBottom = Math.min(window.innerHeight, listTop + lessonList.clientHeight);
  const item = current.getBoundingClientRect();
  if (visibleBottom <= listTop || (item.top >= listTop && item.bottom <= visibleBottom)) return;
  lessonList.scrollTop += item.top - listTop - (visibleBottom - listTop) / 2;
}

function updateLessonIndex(): void {
  let changed = false;
  for (const anchor of lessonList.querySelectorAll<HTMLAnchorElement>("[data-lesson-link]")) {
    const lessonNumber = Number(anchor.dataset.lessonLink);
    const lesson = getLesson(lessonNumber);
    const firstEntry = lesson?.entries[0];
    if (lesson && firstEntry) {
      anchor.href = buildHandbookUrl({ lesson: lesson.number, entryId: firstEntry.id, view: location.view });
    }
    if (lessonNumber === location.lessonNumber) {
      changed = !anchor.hasAttribute("aria-current");
      anchor.setAttribute("aria-current", "true");
    } else {
      anchor.removeAttribute("aria-current");
    }
    anchor.classList.toggle("lesson-index__link--done", doneLessons.has(lessonNumber));
  }
  const picker = lessonNav.querySelector<HTMLSelectElement>("[data-lesson-picker]");
  if (picker) picker.value = String(location.lessonNumber);
  if (changed) revealCurrentLesson();
}

function buildLessonNavigation(): void {
  lessonList.replaceChildren();
  for (const lesson of lessonIndex) {
    const item = el("li", "lesson-index__item");
    const anchor = el("a", "lesson-index__link");
    anchor.dataset.lessonLink = String(lesson.number);
    const number = el("span", "lesson-index__number", `Bài ${lesson.number}`);
    number.lang = "vi";
    const title = el("span", "lesson-index__title", `${lesson.titleEn}${lesson.starred ? " ★" : ""}`);
    anchor.append(number, title);
    item.append(anchor);
    lessonList.append(item);
  }

  const pickerLabel = el("label", "lesson-index__picker-label label", "Choose a lesson");
  pickerLabel.htmlFor = "lesson-picker";
  const picker = el("select", "lesson-index__picker");
  picker.id = "lesson-picker";
  picker.dataset.lessonPicker = "";
  for (const lesson of lessonIndex) {
    const option = el("option", undefined, `Bài ${lesson.number} · ${lesson.titleEn}${lesson.starred ? " ★" : ""}`);
    option.value = String(lesson.number);
    picker.append(option);
  }
  lessonNav.append(pickerLabel, picker);
}

function setSearch(query: string): void {
  motion.cancel();
  searchInput.value = query;
  searchQuery = query;
  searchLimit = SEARCH_PAGE_SIZE;
  searchMatches = query.trim() ? findEntries(query) : [];
  renderReader();
}

function plainLeftClick(event: MouseEvent): boolean {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

function commitLocation(
  next: ReaderLocation,
  historyMode: "push" | "replace",
  options: { clearSearch?: boolean; focusSelector?: string } = {},
): void {
  const changed = next.lessonNumber !== location.lessonNumber || next.entryId !== location.entryId || next.view !== location.view;
  motion.cancel();
  location = next;
  cardRevealed = false;
  if (options.clearSearch) {
    searchQuery = "";
    searchInput.value = "";
  }
  writeLocation(toHandbookLocation(location), changed ? historyMode : "replace");
  savePosition();
  renderReader(options.focusSelector);
}

function renderLessonHeading(lesson: Lesson): HTMLElement {
  const heading = el("header", "reader__lesson-head");
  const text = el("div", "reader__lesson-head-text");
  const title = el("h1", "reader__lesson-title", `Bài ${lesson.number} · ${lesson.titleEn}${lesson.starred ? " ★" : ""}`);
  title.dataset.lessonTitle = "";
  const vietnamese = el("p", "reader__lesson-title-vi", lesson.titleVi);
  vietnamese.lang = "vi";
  text.append(title, vietnamese);

  const isDone = doneLessons.has(lesson.number);
  const done = el("button", "lesson-done", isDone ? "Done" : "Mark as done");
  done.classList.toggle("lesson-done--done", isDone);
  done.type = "button";
  done.dataset.lessonDone = String(lesson.number);
  done.setAttribute("aria-pressed", String(isDone));
  done.addEventListener("click", () => {
    const nowDone = toggleLessonDone(lesson.number);
    done.classList.toggle("lesson-done--done", nowDone);
    done.textContent = nowDone ? "Done" : "Mark as done";
    done.setAttribute("aria-pressed", String(nowDone));
    updateLessonIndex();
  });

  heading.append(text, done);
  return heading;
}

function toggleLessonDone(lessonNumber: number): boolean {
  if (doneLessons.has(lessonNumber)) doneLessons.delete(lessonNumber);
  else doneLessons.add(lessonNumber);
  writeDoneLessons(doneLessons);
  return doneLessons.has(lessonNumber);
}

function setActiveLeaf(leaf: HTMLElement, active: boolean): void {
    leaf.classList.toggle("leaf--active", active);
    if (active) leaf.setAttribute("aria-current", "page");
    else leaf.removeAttribute("aria-current");
  }

function selectLeaf(leaf: HTMLElement): void {
  const entryId = leaf.dataset.entryId;
  if (!entryId || entryId === location.entryId) return;
  motion.cancel();
  const previous = stage.querySelector<HTMLElement>(".leaf--active");
  if (previous) setActiveLeaf(previous, false);
  setActiveLeaf(leaf, true);
  location = { ...location, entryId };
  writeLocation(toHandbookLocation(location), "replace");
  savePosition();
}

function renderExample(entry: Entry): HTMLParagraphElement {
  const example = el("p", "leaf__eg");
  const escaped = entry.term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const words = new RegExp(`(?<![\\p{L}\\p{M}\\p{N}])(${escaped})(?![\\p{L}\\p{M}\\p{N}])`, "giu");
  for (const [index, text] of entry.exampleEn.split(words).entries()) {
    example.append(index % 2 ? el("strong", undefined, text) : text);
  }
  return example;
}

function renderLeaf(lesson: Lesson, entry: Entry, pageNumber: number, active: boolean): HTMLElement {
  const leaf = el("article", `leaf${active ? " leaf--active" : ""}`);
  leaf.tabIndex = 0;
  leaf.dataset.entryId = entry.id;
  leaf.dataset.leaf = String(pageNumber);
  leaf.setAttribute("aria-label", `${entry.term}, Bài ${lesson.number}, page ${pageNumber}`);
  leaf.addEventListener("focus", () => selectLeaf(leaf));
  leaf.addEventListener("click", () => selectLeaf(leaf));

  const term = el("h2", "leaf__term", entry.term);
  term.tabIndex = -1;
  term.dataset.termAnchor = "";
  const meta = el("p", "leaf__meta");
  const ipa = el("span", "ipa", `/${entry.ipa}/`);
  const part = el("span", "leaf__pos", `(${entry.partOfSpeech})`);
  meta.append(ipa, part, createAudioButton(entry.term));
  const rule = el("hr", "rule");
  const definition = el("p", "leaf__def", entry.definitionEn);
  const meaning = el("p", "leaf__vi", entry.meaningVi);
  meaning.lang = "vi";
  const example = renderExample(entry);
  const translatedExample = el("p", "leaf__eg-vi", entry.exampleVi);
  translatedExample.lang = "vi";
  const folio = el("span", "leaf__folio", String(pageNumber));
  folio.setAttribute("aria-hidden", "true");

  leaf.append(term, meta, rule, definition, meaning, example, translatedExample, folio);
  setActiveLeaf(leaf, active);
  return leaf;
}
function renderLessonLinks(lessonNumber: number): HTMLElement {
  const nav = el("nav", "lesson-ends");
  nav.setAttribute("aria-label", "Lesson navigation");
  for (const direction of [-1, 1] as const) {
    const adjacent = adjacentLessonLocation(lessonNumber, direction, location.view);
    if (!adjacent) {
      continue;
    }
    const anchor = el("a", "lesson-ends__link");
    anchor.href = buildHandbookUrl(toHandbookLocation(adjacent));
    anchor.dataset.adjacentLesson = String(adjacent.lessonNumber);
    anchor.textContent = direction === -1
      ? `Previous lesson · Bài ${adjacent.lessonNumber}`
      : `Next lesson · Bài ${adjacent.lessonNumber}`;
    nav.append(anchor);
  }
  return nav;
}

function renderBook(lesson: Lesson): void {
  const spreadData = spreadForEntry(lesson, location.entryId, visibleLeaves);
  const spread = el("div", `spread${visibleLeaves === 1 ? " spread--single" : ""}`);
  spread.dataset.spread = "";
  spread.setAttribute("aria-label", `Bài ${lesson.number} vocabulary ${visibleLeaves === 1 ? "page" : "spread"}`);
  spreadData.pages.forEach((entry, pageIndex) => {
    if (entry) spread.append(renderLeaf(lesson, entry, spreadData.startIndex + pageIndex + 1, pageIndex === spreadData.activePage));
    else {
      const blank = el("div", "leaf leaf--blank");
      blank.setAttribute("aria-hidden", "true");
      spread.append(blank);
    }
  });

  const firstPage = spreadData.startIndex + 1;
  const lastPage = Math.min(spreadData.startIndex + visibleLeaves, lesson.entries.length);
  const nav = el("nav", "term-navigation");
  nav.setAttribute("aria-label", "Book pages");
  const previous = el("button", "term-navigation__button", "Previous");
  previous.type = "button";
  previous.dataset.previousSpread = "";
  previous.disabled = spreadData.startIndex === 0;
  previous.addEventListener("click", () => motion.turn(-1, () => commitLocation(moveBookSpread(location, -1, visibleLeaves), "replace", { focusSelector: "[data-previous-spread]" })));
  const range = firstPage === lastPage ? `Page ${firstPage}` : `Pages ${firstPage}–${lastPage}`;
  const position = el("span", "term-navigation__position", `${range} of ${lesson.entries.length}`);
  const next = el("button", "term-navigation__button", "Next");
  next.type = "button";
  next.dataset.nextSpread = "";
  next.disabled = spreadData.startIndex + visibleLeaves >= lesson.entries.length;
  next.addEventListener("click", () => motion.turn(1, () => commitLocation(moveBookSpread(location, 1, visibleLeaves), "replace", { focusSelector: "[data-next-spread]" })));
  nav.append(previous, position, next);

  stage.append(renderLessonHeading(lesson), spread, nav, renderLessonLinks(lesson.number));
}

function renderCard(lesson: Lesson, entry: Entry): void {
  const card = el("article", "flashcard");
  card.dataset.entryId = entry.id;
  card.setAttribute("aria-label", `${entry.term} flashcard`);
  const term = el("h2", "flashcard__term", entry.term);
  term.tabIndex = -1;
  term.dataset.termAnchor = "";
  const meta = el("p", "flashcard__meta");
  meta.append(el("span", "ipa", `/${entry.ipa}/`), el("span", "flashcard__pos", `(${entry.partOfSpeech})`), createAudioButton(entry.term));
  const reveal = el("button", "flashcard__action", "Reveal answer");
  reveal.type = "button";
  reveal.setAttribute("aria-controls", "flashcard-answer");
  const back = el("div", "flashcard__back");
  back.id = "flashcard-answer";
  const definition = el("p", "leaf__def", entry.definitionEn);
  const meaning = el("p", "leaf__vi", entry.meaningVi);
  meaning.lang = "vi";
  const example = renderExample(entry);
  const translatedExample = el("p", "leaf__eg-vi", entry.exampleVi);
  translatedExample.lang = "vi";
  back.append(definition, meaning, example, translatedExample);
  const setCardFace = (): void => {
    back.hidden = !cardRevealed;
    card.classList.toggle("flashcard--answer", cardRevealed);
    reveal.textContent = cardRevealed ? "Show word" : "Reveal answer";
    reveal.setAttribute("aria-expanded", String(cardRevealed));
  };
  setCardFace();
  reveal.addEventListener("click", () => {
    motion.cancel();
    cardRevealed = !cardRevealed;
    setCardFace();
  });
  card.append(term, meta, reveal, back);

  const index = lesson.entries.findIndex((item) => item.id === entry.id);
  const nav = el("nav", "term-navigation");
  nav.setAttribute("aria-label", "Flashcard terms");
  const previous = el("button", "term-navigation__button", "Previous term");
  previous.type = "button";
  previous.dataset.previousTerm = "";
  previous.disabled = index <= 0;
  previous.addEventListener("click", () => motion.turn(-1, () => commitLocation(moveTerm(location, -1), "replace", { focusSelector: "[data-previous-term]" })));
  const position = el("span", "term-navigation__position", `${index + 1} of ${lesson.entries.length}`);
  const next = el("button", "term-navigation__button", "Next term");
  next.type = "button";
  next.dataset.nextTerm = "";
  next.disabled = index >= lesson.entries.length - 1;
  next.addEventListener("click", () => motion.turn(1, () => commitLocation(moveTerm(location, 1), "replace", { focusSelector: "[data-next-term]" })));
  nav.append(previous, position, next);

  stage.append(renderLessonHeading(lesson), card, nav, renderLessonLinks(lesson.number));
}

function renderSearchResults(): void {
  stage.replaceChildren();
  const query = searchQuery.trim();
  if (!query) {
    readerStatus.textContent = "";
    renderCurrentLesson();
    return;
  }

  const shown = searchMatches.slice(0, searchLimit);
  readerStatus.textContent = searchMatches.length === 1
    ? "1 matching term."
    : `${searchMatches.length} matching terms.`;
  if (searchMatches.length === 0) {
    const empty = el("section", "search-results search-results--empty");
    empty.setAttribute("aria-labelledby", "search-empty-title");
    empty.append(el("h1", "search-results__title", "No matching terms."));
    const clear = el("button", "search-results__clear", "Clear search");
    clear.type = "button";
    clear.addEventListener("click", () => {
      setSearch("");
      searchInput.focus();
    });
    empty.append(clear);
    stage.append(empty);
    return;
  }

  const results = el("section", "search-results");
  results.setAttribute("aria-label", `Search results for ${query}`);
  results.append(el("h1", "search-results__title", "Search results"));
  const orderedLessons = lessons.filter((lesson) => shown.some((result) => result.lesson.number === lesson.number));
  for (const lesson of orderedLessons) {
    const group = el("section", "search-results__group");
    const heading = el("h2", "search-results__lesson", `Bài ${lesson.number} · ${lesson.titleEn}`);
    const list = el("ul", "search-results__list");
    for (const { entry } of shown.filter((result) => result.lesson.number === lesson.number)) {
      const item = el("li");
      const anchor = el("a", "search-results__link");
      anchor.href = buildHandbookUrl({ lesson: lesson.number, entryId: entry.id, view: location.view });
      anchor.dataset.resultEntry = entry.id;
      const term = el("span", "search-results__term", entry.term);
      const meaning = el("span", "search-results__meaning", entry.meaningVi);
      meaning.lang = "vi";
      anchor.append(term, meaning);
      item.append(anchor);
      list.append(item);
    }
    group.append(heading, list);
    results.append(group);
  }
  if (searchLimit < searchMatches.length) {
    const more = el("button", "search-results__more", `Show more results (${searchMatches.length - searchLimit} remaining)`);
    more.type = "button";
    more.addEventListener("click", () => {
      const nextResult = searchMatches[searchLimit]?.entry.id;
      searchLimit += SEARCH_PAGE_SIZE;
      renderSearchResults();
      if (nextResult) stage.querySelector<HTMLElement>(`[data-result-entry="${nextResult}"]`)?.focus();
    });
    results.append(more);
  }
  stage.append(results);
}

function renderCurrentLesson(): void {
  const lesson = getLesson(location.lessonNumber);
  const found = getEntry(location.entryId);
  if (!lesson || !found || found.lesson.number !== lesson.number) {
    throw new Error(`Handbook location is invalid: Bài ${location.lessonNumber}, ${location.entryId}.`);
  }
  readerStatus.textContent = "";
  if (location.view === "cards") renderCard(lesson, found.entry);
  else renderBook(lesson);
}

function renderReader(focusSelector?: string): void {
  updateViewSwitch();
  updateLessonIndex();
  stage.replaceChildren();
  if (searchQuery.trim()) renderSearchResults();
  else renderCurrentLesson();
  if (focusSelector) {
    const destination = stage.querySelector<HTMLElement>(focusSelector);
    if (destination && !destination.matches(":disabled")) destination.focus({ preventScroll: true });
    else stage.querySelector<HTMLElement>(ACTIVE_WORD)?.focus({ preventScroll: true });
  }
}

function switchView(view: View): void {
  if (view === location.view) return;
  motion.change(() => commitLocation(changeReaderView(location, view), "replace"));
  if (!searchQuery.trim()) {
    const term = getEntry(location.entryId)?.entry.term;
    readerStatus.textContent = `${term}. ${view === "book" ? "Book" : "Flashcards"} view.`;
  }
}

buildLessonNavigation();
writeLocation(toHandbookLocation(location), "replace");
renderReader();

viewSwitch.addEventListener("change", (event) => {
  const target = event.target;
  if (target instanceof HTMLInputElement && (target.value === "book" || target.value === "cards")) {
    switchView(target.value);
  }
});

const cancelDrag = bindViewDrag(viewSwitch, (view) => {
  viewRadios.find((radio) => radio.value === view)?.focus({ preventScroll: true });
  switchView(view);
});

searchInput.addEventListener("input", () => setSearch(searchInput.value));
searchForm.addEventListener("submit", (event) => event.preventDefault());

stage.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const anchor = target.closest<HTMLAnchorElement>("[data-result-entry], [data-adjacent-lesson]");
  if (!anchor || !plainLeftClick(event)) return;
  const entryId = anchor.dataset.resultEntry;
  const found = entryId ? getEntry(entryId) : undefined;
  const lesson = found?.lesson ?? getLesson(Number(anchor.dataset.adjacentLesson));
  const entry = found?.entry ?? lesson?.entries[0];
  if (!lesson || !entry) return;
  event.preventDefault();
  const direction: 1 | -1 = lesson.number >= location.lessonNumber ? 1 : -1;
  motion.turn(direction, () => commitLocation({ lessonNumber: lesson.number, entryId: entry.id, view: location.view }, "push", {
    clearSearch: true,
    focusSelector: ACTIVE_WORD,
  }));
});

lessonNav.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const anchor = target.closest<HTMLAnchorElement>("[data-lesson-link]");
  if (!anchor || !plainLeftClick(event)) return;
  const lesson = getLesson(Number(anchor.dataset.lessonLink));
  const firstEntry = lesson?.entries[0];
  if (!lesson || !firstEntry) return;
  event.preventDefault();
  motion.turn(lesson.number >= location.lessonNumber ? 1 : -1, () => commitLocation({ lessonNumber: lesson.number, entryId: firstEntry.id, view: location.view }, "push", { clearSearch: true }));
});

lessonNav.addEventListener("change", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLSelectElement) || !target.matches("[data-lesson-picker]")) return;
  const lesson = getLesson(Number(target.value));
  const firstEntry = lesson?.entries[0];
  if (lesson && firstEntry) {
    motion.turn(lesson.number >= location.lessonNumber ? 1 : -1, () => commitLocation({ lessonNumber: lesson.number, entryId: firstEntry.id, view: location.view }, "push", { clearSearch: true }));
  }
});

window.addEventListener("popstate", () => {
  cancelDrag();
  const focusWasInStage = stage.contains(document.activeElement);
  motion.turn(1, () => commitLocation(fromHandbookLocation(readLocation()), "replace", {
    clearSearch: true,
    focusSelector: focusWasInStage ? ACTIVE_WORD : undefined,
  }));
});

function updateLeafCount(width = stage.clientWidth): void {
  const nextCount: 1 | 2 = width >= 720 ? 2 : 1;
  if (nextCount === visibleLeaves) return;
  motion.cancel();
  visibleLeaves = nextCount;
  if (!searchQuery.trim() && location.view === "book") {
    const focusWasInStage = stage.contains(document.activeElement);
    renderReader(focusWasInStage ? ACTIVE_WORD : undefined);
  }
}

if (typeof ResizeObserver !== "undefined") {
  let observedWidth = stage.clientWidth;
  const observer = new ResizeObserver(([entry]) => {
    const width = entry?.contentRect.width ?? stage.clientWidth;
    if (width === observedWidth) return;
    observedWidth = width;
    motion.cancel();
    updateLeafCount(width);
  });
  observer.observe(stage);
} else {
  window.addEventListener("resize", () => updateLeafCount(stage.clientWidth));
}
window.addEventListener("resize", () => {
  motion.cancel();
  cancelDrag();
  revealCurrentLesson();
});
window.addEventListener("scroll", motion.cancel, { passive: true });
window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", motion.cancel);


reader.dataset.ready = "true";
