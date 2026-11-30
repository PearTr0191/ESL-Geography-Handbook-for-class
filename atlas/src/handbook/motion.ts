import { el, prefersReducedMotion } from "../shared/dom.js";

const DURATION = 320;
const SIGNATURE = "cubic-bezier(0.16, 1, 0.3, 1)";
const TIMING: KeyframeAnimationOptions = {
  duration: DURATION,
  easing: "cubic-bezier(0.23, 1, 0.32, 1)",
  fill: "both",
};



function position(element: HTMLElement, rect: DOMRect): void {
  Object.assign(element.style, {
    left: `${rect.left}px`,
    top: `${rect.top}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
  });
}

function drift(from: DOMRect, to: DOMRect): string {
  return `translate(${to.left - from.left}px, ${to.top - from.top}px)`;
}

export function createViewMotion(stage: HTMLElement): {
  change: (render: () => void) => void;
  turn: (direction: 1 | -1, render: () => void) => void;
  cancel: () => void;
} {
  let flight: {
    word: HTMLElement;
    paper: HTMLElement;
    target: HTMLElement;
    overlay: HTMLElement;
    animations: Animation[];
  } | null = null;

  let turning: {
    leaf: HTMLElement;
    target: HTMLElement;
    overlay: HTMLElement;
    timer: number;
    animations: Animation[];
    render: () => void;
  } | null = null;

  function cancel(): void {
    if (turning) {
      const previous = turning;
      turning = null;
      window.clearTimeout(previous.timer);
      for (const animation of previous.animations) animation.cancel();
      previous.overlay.remove();
    }
    if (!flight) return;
    const previous = flight;
    flight = null;
    for (const animation of previous.animations) animation.cancel();
    previous.overlay.remove();
    previous.target.classList.remove("reader__paper--arriving");
  }

  function change(render: () => void): void {
    const source = stage.querySelector<HTMLElement>(".leaf--active, .flashcard");
    const sourceWord = flight?.word ?? source?.querySelector<HTMLElement>("[data-term-anchor]");
    if (!source || !sourceWord || prefersReducedMotion() || !sourceWord.animate) {
      cancel();
      render();
      return;
    }

    const wordOrigin = sourceWord.getBoundingClientRect();
    const paperOrigin = (flight?.paper ?? source).getBoundingClientRect();
    if (wordOrigin.bottom <= 0 || wordOrigin.top >= window.innerHeight || !wordOrigin.width) {
      cancel();
      render();
      return;
    }

    const word = el("h2", "reader__term-flight", sourceWord.textContent ?? "");
    const overlay = el("div", "reader__flight");
    overlay.setAttribute("aria-hidden", "true");
    overlay.inert = true;
    const inactive = flight ? null : stage.querySelector<HTMLElement>(".leaf:not(.leaf--active)");
    const departingLeaf = inactive?.cloneNode(true) as HTMLElement | undefined;
    if (departingLeaf && inactive) {
      departingLeaf.classList.add("reader__inactive-flight");
      position(departingLeaf, inactive.getBoundingClientRect());
      overlay.append(departingLeaf);
    }
    cancel();
    render();

    const target = stage.querySelector<HTMLElement>(".leaf--active, .flashcard");
    const targetWord = target?.querySelector<HTMLElement>("[data-term-anchor]");
    if (!target || !targetWord) return;
    const wordDestination = targetWord.getBoundingClientRect();
    const paperDestination = target.getBoundingClientRect();
    if (!paperOrigin.width || !paperOrigin.height || !wordDestination.width) return;

    const paper = el("div", "reader__paper-flight");
    position(paper, paperOrigin);
    position(word, wordOrigin);
    overlay.append(paper, word);
    document.body.append(overlay);
    target.classList.add("reader__paper--arriving");

    const paperScale = `scale(${paperDestination.width / paperOrigin.width}, ${paperDestination.height / paperOrigin.height})`;
    const wordTravel = drift(wordOrigin, wordDestination);
    const animations = [
      paper.animate([
        { transform: "translate(0, 0) scale(1)" },
        { transform: `${drift(paperOrigin, paperDestination)} ${paperScale}` },
      ], TIMING),
      word.animate([
        { transform: "translate(0, 0)", opacity: 1 },
        { transform: wordTravel, opacity: 1, offset: 0.81 },
        { transform: wordTravel, opacity: 0 },
      ], TIMING),
      targetWord.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 96, delay: DURATION - 96, fill: "both",
      }),
    ];

    for (const detail of target.children) {
      if (detail !== targetWord) {
        animations.push(detail.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 170, delay: DURATION - 170, fill: "both",
        }));
      }
    }
    if (departingLeaf) animations.push(departingLeaf.animate(
      [{ opacity: 1 }, { opacity: 0 }], { duration: 105, fill: "both" },
    ));
    const incomingLeaf = stage.querySelector<HTMLElement>(".leaf:not(.leaf--active)");
    if (incomingLeaf) animations.push(incomingLeaf.animate(
      [{ opacity: 0 }, { opacity: 1 }], { duration: 175, delay: 145, fill: "both" },
    ));

    const current = { word, paper, target, overlay, animations };
    flight = current;
    animations[0]!.onfinish = () => {
      if (flight === current) cancel();
    };
  }

  /**
   * A paper wipe. An opaque sheet sweeps across the page in the direction of
   * travel; the content is committed while the sheet fully covers it, so the
   * change is never seen early and never waits behind a stale layer.
   */
  function turn(direction: 1 | -1, render: () => void): void {
    const card = stage.querySelector<HTMLElement>(".flashcard");
    if (card) {
      turnCard(card, render);
      return;
    }
    cancel();
    if (prefersReducedMotion()) {
      render();
      return;
    }
    // Confine the reveal to the spread itself, not the whole stage.
    const book = stage.querySelector<HTMLElement>(".spread");
    if (!book) {
      render();
      return;
    }
    const box = book.getBoundingClientRect();
    if (!box.width || !box.height) {
      render();
      return;
    }

    // One signature: the sheet lifts, holds at the apex, and gives way to the
    // page settling in beneath it. Content is committed at once, so nothing
    // waits; the clone carries the old page through the lift.
    // The sheet is the page at the spine: the right leaf going forward, the
    // left leaf going back. The active leaf may be either.
    const leaves = Array.from(book.querySelectorAll<HTMLElement>(".leaf:not(.leaf--blank)"));
    const source = (direction > 0 ? leaves[leaves.length - 1] : leaves[0]) ?? book;
    const sheet = source.cloneNode(true) as HTMLElement;
    sheet.classList.add("reader__sheet");
    position(sheet, source.getBoundingClientRect());
    sheet.style.transformOrigin = direction > 0 ? "left center" : "right center";

    const overlay = el("div", "reader__sheet-stage");
    overlay.setAttribute("aria-hidden", "true");
    overlay.inert = true;
    overlay.append(sheet);
    document.body.append(overlay);

    render();

    const target = stage.querySelector<HTMLElement>(".leaf--active");
    const term = target?.querySelector<HTMLElement>("[data-term-anchor]");
    const sign = direction > 0 ? -1 : 1;
    const animations: Animation[] = [
      sheet.animate([
        { transform: "scale(1) rotateZ(0deg)", opacity: 1, offset: 0 },
        { transform: `scale(1.02) rotateZ(${sign * 4}deg)`, opacity: 1, offset: 0.22 },
        { transform: `scale(1.02) rotateZ(${sign * 4}deg)`, opacity: 1, offset: 0.34 },
        { transform: `scale(1.01) rotateZ(${sign * 2}deg)`, opacity: 0, offset: 1 },
      ], { duration: 640, easing: SIGNATURE, fill: "both" }),
    ];
    if (target) {
      animations.push(target.animate(
        [{ transform: "scale(0.985)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }],
        { duration: 640, easing: SIGNATURE, fill: "both" },
      ));
    }
    if (term) {
      animations.push(term.animate(
        [{ transform: "translateY(4px)", opacity: 0 }, { transform: "none", opacity: 1 }],
        { duration: 420, delay: 120, easing: SIGNATURE, fill: "both" },
      ));
    }
    animations[0]!.onfinish = () => overlay.remove();
  }

  /**
   * A card does not wipe, it is shaken off the table: a short rattle, then it
   * drops out of frame. The direction is irrelevant.
   */
  function turnCard(card: HTMLElement, render: () => void): void {
    cancel();
    const rect = card.getBoundingClientRect();
    if (!rect.width || rect.bottom <= 0 || rect.top >= window.innerHeight || prefersReducedMotion()) {
      render();
      return;
    }

    const clone = card.cloneNode(true) as HTMLElement;
    clone.classList.add("reader__card-exit__card");
    clone.removeAttribute("id");
    position(clone, rect);

    const overlay = el("div", "reader__card-exit");
    overlay.setAttribute("aria-hidden", "true");
    overlay.inert = true;
    overlay.append(clone);
    document.body.append(overlay);

    // The real card is replaced at once; the clone covers it and falls away.
    render();

    const exit = clone.animate([
      { transform: "translate(0, 0) rotate(0deg)", opacity: 1 },
      { transform: "translate(-8px, 0) rotate(-0.6deg)", opacity: 1, offset: 0.14 },
      { transform: "translate(7px, 0) rotate(0.5deg)", opacity: 1, offset: 0.28 },
      { transform: "translate(-5px, 0) rotate(-0.35deg)", opacity: 1, offset: 0.42 },
      { transform: "translate(0, 0) rotate(0deg)", opacity: 1, offset: 0.54 },
      { transform: "translate(0, 34px) rotate(0.5deg)", opacity: 0.92, offset: 0.7 },
      { transform: "translate(0, 170px) rotate(1.4deg)", opacity: 0 },
    ], { duration: 560, easing: "cubic-bezier(0.4, 0, 0.7, 1)", fill: "both" });
    exit.onfinish = () => overlay.remove();
  }

  return { change, turn, cancel };
}
