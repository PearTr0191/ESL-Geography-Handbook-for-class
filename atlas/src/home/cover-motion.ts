export function mountCoverMotion(): void {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  mountWheelGlide(reduced);
  mountReveal(reduced);
  mountCountUp(reduced);
  const scene = document.querySelector<HTMLElement>(".atlas-scene");
  const map = document.querySelector<HTMLElement>("[data-map]");
  const plate = document.querySelector<HTMLElement>("[data-map-plate]");
  const cover = document.querySelector<HTMLElement>("[data-atlas-cover]");
  const images = Array.from(document.querySelectorAll<HTMLElement>("[data-drift]"));
  const chapters = Array.from(document.querySelectorAll<HTMLElement>(".atlas-chapter"));
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>(".atlas-index a"));
  let activeChapter: HTMLElement | undefined;
  let pointer = { x: 0, y: 0 };
  const drift = { x: 0, y: 0 };
  let scroll = window.scrollY;
  let animation = 0;
  let lastTime = 0;
  let previousMapPose = "";
  let coverHeight = cover?.offsetHeight || 1;

  function schedule(): void {
    if (!animation && !document.hidden) animation = requestAnimationFrame(tick);
  }

  function tick(now: number): void {
    animation = 0;
    const elapsed = lastTime ? Math.min(now - lastTime, 50) : 16;
    const target = window.scrollY;
    const damp = reduced.matches ? 1 : 1 - Math.exp(-elapsed / 106);
    scroll += (target - scroll) * damp;
    drift.x += (pointer.x - drift.x) * damp;
    drift.y += (pointer.y - drift.y) * damp;

    const height = window.innerHeight;
    const progress = Math.max(0, Math.min(1, (scroll / coverHeight - .32) / .94));
    const chapterEntry = Math.max(0, Math.min(1, (scroll / coverHeight - .65) / .68));
    const chapterPose = reduced.matches
      ? Number(chapterEntry >= .5)
      : chapterEntry * chapterEntry * (3 - 2 * chapterEntry);
    const mapPose = chapterPose.toFixed(3);
    const parallax = 1 - .8 * chapterPose;
    map?.style.setProperty("--map-alpha", (1 - .64 * progress).toFixed(3));
    scene?.style.setProperty("--ground-alpha", (1 - .4 * progress).toFixed(3));
    plate?.style.setProperty("--plate-x", (drift.x * 17 * parallax).toFixed(2) + "px");
    plate?.style.setProperty("--plate-y", (drift.y * 12 * parallax).toFixed(2) + "px");
    plate?.style.setProperty("--plate-rotation", (drift.x * 1.3 * parallax).toFixed(2) + "deg");

    if (map && mapPose !== previousMapPose) {
      previousMapPose = mapPose;
      map.style.setProperty("--map-progress", mapPose);
      map.dispatchEvent(new Event("atlas:map-move"));
    }

    for (const image of images) {
      const container = image.parentElement;
      if (!container || reduced.matches) continue;
      const box = container.getBoundingClientRect();
      if (box.bottom < 0 || box.top > height) continue;
      const offset = box.top + box.height / 2 + target - scroll - height / 2;
      const limit = Math.min(23, box.height * .036);
      const movement = Math.max(-limit, Math.min(limit, offset / height * limit * 1.2));
      image.style.setProperty("--image-drift", movement.toFixed(2) + "px");
    }

    const current = chapters.find((chapter) => {
      const box = chapter.getBoundingClientRect();
      return box.top <= height * .48 && box.bottom >= height * .48;
    });
    if (activeChapter !== current) {
      activeChapter = current;
      for (const link of links) {
        if (link.hash === "#" + current?.id) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      }
    }

    const moving = Math.abs(target - scroll) > .3
      || Math.hypot(pointer.x - drift.x, pointer.y - drift.y) > .002;
    lastTime = moving ? now : 0;
    if (moving) schedule();
  }

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", () => {
    coverHeight = cover?.offsetHeight || 1;
    schedule();
  }, { passive: true });

  function recenter(): void {
    pointer = { x: 0, y: 0 };
    schedule();
  }

  window.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch" || reduced.matches) return;
    pointer = { x: 2 * event.clientX / innerWidth - 1, y: 2 * event.clientY / innerHeight - 1 };
    schedule();
  }, { passive: true });
  document.addEventListener("pointerleave", recenter);
  document.addEventListener("visibilitychange", schedule);
  reduced.addEventListener("change", recenter);
  schedule();
}

function mountWheelGlide(reduced: MediaQueryList): void {
  const fine = matchMedia("(pointer: fine)");
  let frame = 0;
  let position = 0;
  let target = 0;
  let applied = 0;
  let previous = 0;

  function stop(): void {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function glide(now: number): void {
    frame = 0;
    if (Math.abs(scrollY - applied) > 2) return;
    const elapsed = Math.min(now - previous, 40);
    previous = now;
    position += (target - position) * (1 - Math.exp(-elapsed / 72));
    const moving = Math.abs(target - position) >= 1;
    window.scrollTo({ top: moving ? position : target, behavior: "instant" });
    applied = scrollY;
    if (moving) frame = requestAnimationFrame(glide);
  }

  window.addEventListener("wheel", (event) => {
    const mode = event.deltaMode;
    const delta = event.deltaY;
    if (reduced.matches || !fine.matches || !event.cancelable || event.defaultPrevented
        || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey
        || Math.abs(delta) <= Math.abs(event.deltaX) || (mode === 0 && Math.abs(delta) < 80)) {
      stop();
      return;
    }
    if (!frame) {
      applied = position = target = scrollY;
      previous = performance.now();
    }
    const increment = delta * (mode === 1 ? 18 : mode === 2 ? innerHeight : 1);
    const limit = document.documentElement.scrollHeight - innerHeight;
    target = Math.min(limit, Math.max(0, target + increment));
    event.preventDefault();
    if (!frame) frame = requestAnimationFrame(glide);
  }, { passive: false });
  window.addEventListener("keydown", stop);
  window.addEventListener("pointerdown", stop, { passive: true });
  reduced.addEventListener("change", stop);
  fine.addEventListener("change", stop);
  document.addEventListener("visibilitychange", stop);
}

/**
 * Reveals each chapter and the closing block once, as it scrolls into view.
 * Content is never left hidden: without IntersectionObserver, or under reduced
 * motion, everything is shown immediately.
 */
function mountReveal(reduced: MediaQueryList): void {
  const targets = Array.from(document.querySelectorAll<HTMLElement>(".atlas-chapter, .atlas-finish"));
  if (!targets.length) return;

  const showAll = (): void => {
    for (const target of targets) target.classList.add("is-visible");
  };

  if (reduced.matches || typeof IntersectionObserver === "undefined") {
    showAll();
    return;
  }

  document.documentElement.classList.add("reveal-ready");
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

  for (const target of targets) observer.observe(target);

  reduced.addEventListener("change", () => {
    if (!reduced.matches) return;
    observer.disconnect();
    showAll();
  });
}

/**
 * Counts the cover figures up from zero once, starting as the row appears.
 * The final values are always restored exactly, and reduced motion skips it.
 */
function mountCountUp(reduced: MediaQueryList): void {
  const nodes = Array.from(document.querySelectorAll<HTMLElement>(".atlas-cover__figures strong"));
  if (!nodes.length || reduced.matches) return;

  const targets = nodes.map((node) => ({ node, value: Number((node.textContent ?? "").replace(/[^0-9]/g, "")) }));
  if (targets.some((target) => !Number.isFinite(target.value))) return;

  // Zero them before the row fades in, so the count never runs backwards.
  for (const { node } of targets) node.textContent = "0";

  const duration = 900;
  let frame = 0;
  let start = 0;

  const settle = (): void => {
    for (const { node, value } of targets) node.textContent = String(value);
  };

  const step = (now: number): void => {
    if (!start) start = now;
    const progress = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    for (const { node, value } of targets) node.textContent = String(Math.round(value * eased));
    if (progress < 1) frame = requestAnimationFrame(step);
    else settle();
  };

  const begin = window.setTimeout(() => {
    frame = requestAnimationFrame(step);
  }, 240);

  reduced.addEventListener("change", () => {
    if (!reduced.matches) return;
    window.clearTimeout(begin);
    cancelAnimationFrame(frame);
    settle();
  });
}
