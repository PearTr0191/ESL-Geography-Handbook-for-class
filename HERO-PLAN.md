# Hero Rebuild Plan — "The Atlas Environment"

Status: proposal. Based on runtime testing of activetheory.net and immersive-g.com
(1440×900, Chromium) plus a fresh audit of the current A9K56 cover at 1440×900 and
390×844.

**Direction agreed:** living printed atlas; keep the paper/ink/sage identity and raise its
scale, contrast and motion. Borrow Active Theory's immersive focus, not its black 3D world.
The hero is an experience, not a study-action landing screen.

**Authority:** this is a proposed addendum to `IMPLEMENTATION-PLAN.md`, not a replacement.
The original plan remains authoritative for all product, content, map, route, identity and
accessibility requirements except the explicitly reconciled home-cover choices in §14.

## 1. What the references actually do (tested, not assumed)

| Fact | Active Theory | Immersive Garden |
|---|---|---|
| Canvas | 1 × WebGL2, 1440×900, full viewport | 12 × WebGL2, full viewport |
| Native scroll | none: `body/html overflow:hidden`, `scrollHeight == innerHeight` | none: same |
| Scroll model | virtual (`#Stage > .FXScroll`) | virtual (Lenis-style wrapper) |
| Chrome | `#Stage` + minimal DOM, black | intro loader, custom cursor, overlay header, light grey |
| Text | tiny, sparse, corner-anchored | small serif/sans, 12-col overlay |
| Entrance | scene assembles, then UI | loader with progress → scene → UI |

Distilled principles:

1. **Environment first.** Let the registered map feel spatial without replacing the
   functional document with a full-screen canvas.
2. **One hero object.** A single central subject with depth, light and atmosphere.
3. **Scroll as choreography.** The references use virtual scroll; borrow their scene-linked
   camera idea, not their scroll lock. Keep this site's native document flow and controls.
4. **Atmosphere at rest.** Keep the paper grain and vignette; use one low-key light effect,
   not a stack of fog, particles and competing motion.
5. **Minimal chrome.** The artifact leads; one scroll cue. No ruler border, CTA block or
   custom cursor.
6. **Choreographed entrance.** Show the real page immediately; settle the map, then bloom it.
   Do not insert a blocking loader or delay the title until an effect finishes.

## 2. Diagnosis of the current cover

- It is a **document**, not an environment: header + 12-col grid + 76px title + two
  buttons + ruler frame + graticule + imprint. Every one of those is editorial furniture.
- The map is a **plate** (centred, 82svh) sitting *on* the page, not the page.
- Rest state already carries a 34% satellite wash, so "Show satellite" has almost no payoff.
- Phone: title/buttons end ~y=508; map runs y=538→1197; the subject arrives after the fold.
- Motion already exists (light/motes, map aperture, pointer tilt and the Lesson 18 sequence),
  but the cover still reads as a document; the missing piece is a coherent, bounded camera
  moment, not more simultaneous effects.

## 3. Thesis

**The viewport becomes a living printed atlas.** Paper remains the world; the accurately
registered Vietnam map is the focal object. The interface recedes, but the page never hides
its content while it loads. There is one hero transformation: **white provinces → satellite
bloom**. Study actions live in normal page flow after the hero, not on its overlay.

## 4. Desktop composition (1440×900 target)

Use a `100svh` sticky stage inside a bounded home-cover scene, not a site-wide fixed layer.
The wrapper gives the stage a short native-scroll travel and releases it before the Lesson 18
preview; nothing from the hero remains pinned behind the reader or footer.

Back → front:

1. **Paper field** — warm paper, soft vignette (darker corners), fine grain.
2. **Registered terrain** — reuse the existing NASA raster inside the same SVG coordinates
   and land clip as the province geometry. There is no unregistered full-bleed image behind
   the country and **no satellite wash at rest**.
3. **Atmosphere canvas** — reuse `src/home/cover-motion.ts` for one restrained, slow
   raking-light movement. Keep motes sparse; omit the fog band unless a rendered comparison
   proves it adds depth rather than haze.
4. **Map object** — white land, fine province lines, soft contact shadow, height about
   86svh, centred. Preserve the Hoàng Sa and Trường Sa insets and labels as real map details.
5. **Overlay UI** — koi mark and `A9K56` at top-left; live title and a short descriptor at
   bottom-left; `Scroll to unfold` at bottom-right; `Plate I · 0–500 km` in a legible corner
   label. Keep every text/background pair at WCAG AA contrast, including over the vignette.
   The map-state control (`Show satellite` / `Show provinces`) is a small, keyboard-operable
   map control, not a study CTA.

There are **no handbook/challenge buttons or study links in the hero**. Keep the skip link
available on keyboard focus and target it at the first post-hero navigation/content, not at
`#main` if that still begins with the cover. Put the ordinary site navigation and clear study
choices in normal flow immediately after the stage; preserve the existing Handbook and
Challenge routes.
Remove the graticule, ruler/neatline frame, imprint strip and promotional CTA block from the
hero, but retain the A9K56 and Foreign Language Specialized School public credit, PTCNN crest
in the footer, and NASA/map attribution elsewhere on the page.

## 5. The one transformation (bloom)

- Rest: clean white provinces, crisp borders, paper sea; satellite image opacity is zero.
- Start only after the registered local rasters decode. With normal motion, begin the
  expanding SVG mask 600ms later; the first pointer-down or scroll may start it immediately.
  Never show a blank loader or wait to reveal the title/navigation. If the map fails, keep the
  static province map and all page navigation usable.
- Animation: expanding SVG mask from the centre of the country, 0 → full, 2.2s,
  `cubic-bezier(0.16,1,0.3,1)`. Use the same registered image/clip for the bloom; do not add a
  second, differently cropped satellite layer. The final state is fully coloured land.
- During bloom, suspend the pointer aperture so the two masks cannot fight. After bloom, the
  control becomes **Show provinces** and resets to the clean white map. In province mode, the
  original liquid cursor/tap aperture continues to reveal satellite locally. Full satellite
  and province modes remain reversible.
- Fine pointer leaves the native browser cursor visible. Touch taps reveal locally, while
  vertical pans continue to scroll the page. A tap/scroll during the opening must never be
  swallowed or delayed.
- With reduced motion, do not auto-bloom or animate the camera/canvas. Keep the white map
  static and let the normal map-state button switch instantly. The no-JS fallback is likewise
  the static, readable white map with its existing SVG geometry and labels.

## 6. Scroll

- Preserve native document scrolling; do not lock `body/html`, replace the scrollbar, or use
  virtual-scroll libraries. The sticky stage lives only inside its bounded hero wrapper.
- Let `sceneTop` be the wrapper's document top and `travel` its intended sticky distance.
  Progress is section-relative: `p = clamp((scrollY - sceneTop) / travel, 0, 1)`, never based
  on the page's absolute `scrollY`.
- Desktop travel may start at `1.1 × viewport`; tune the actual wrapper height so the stage
  releases cleanly before the existing pinned Lesson 18 sequence begins. Do not overlap or
  nest the two sticky scenes.
- Progress:
  - map `scale(1 → 1.12)`, `translateY(0 → -4svh)`;
  - the registered map stays intact as one object; the light angle drifts subtly;
  - title/scroll cue fade by `p = 0.35`, without hiding keyboard focus or the skip link.
- At `p = 1`, release the stage. The following navigation/study choices and Lesson 18 preview
  enter normal document flow; they do not scroll over an indefinitely fixed background.
- On phone, do not pin for a full desktop-length sequence. Keep the map fully legible in the
  opening viewport and use a short, native-scroll camera settle (at most about `0.35svh`).
- Reduced motion: no camera or canvas loop; the map stays static, all text remains visible,
  and a user-selected layer switch is immediate.

## 7. Phone (390×844)

- Map height **42svh** (≈355px), starts ≈y=300, ends ≈y=655 → subject in the opening view.
- Overlay: title top (36–44px), no study CTA, no pinned header bar; scroll cue may be omitted.
- Keep the actual Hoàng Sa and Trường Sa inset maps and their labels. They may become compact
  44px-minimum-target controls only if activating one exposes its labelled inset; do not
  replace geographic detail with unlabeled decoration.
- Put the map-state control within easy reach after the map (target top position before about
  y=720 at 390×844). Keep touch-pan native and the island insets accessible.
- Bloom and reset remain reversible; limit the phone camera scale to 4% and its travel to the
  short distance in §6.
- The post-hero section immediately exposes ordinary navigation and the Handbook/Challenge
  destinations, without a menu. Verify the complete sequence at 320×720 too.

## 8. Motion specification

| Moment | Duration | Easing |
|---|---|---|
| First paint | immediate | Title/map render before scripts; post-hero links already exist in HTML |
| Map settle | 1200ms | `cubic-bezier(.16,1,.3,1)` |
| Bloom | 2200ms | same |
| Scroll camera | section-relative scroll-linked | linear map progress, subtly smoothed |
| Pointer aperture | current map motion timing | use native cursor; do not draw a custom cursor |
| Reduced motion | no automatic animation | static map, instant user-selected layer switch |

Animate only `transform` and `opacity` in DOM layers. Canvas DPR is capped at 2 and its loop
pauses when offscreen, when `document.hidden`, and under reduced motion. Do not run a canvas
loop merely to keep a still fog or grain visible.

## 9. Architecture

| File | Change |
|---|---|
| `index.html` | Rebuild only the home cover into a bounded sticky scene; retain semantic title, accessible skip link and static map fallback. |
| Shared shell/navigation | Keep the existing shell on handbook/challenge. On home, show only the koi/A9K56 mark over the hero; place the shared destination navigation and study actions after the hero as normal HTML. Do not duplicate header markup. |
| `src/styles/cover.css` | Replace cover composition with bounded stage, overlay, map object and phone layout. Preserve the existing Lesson 18 preview below it. |
| `src/home/map.ts` | Reuse the existing SVG/raster registration, insets, pointer/touch aperture and bloom. Remove the 34% resting `map-wash`; keep one raster coordinate system; expose the white/satellite state toggle. |
| `src/home/cover-motion.ts` | Existing file: remove the full-bleed satellite ghost, pointer tilt and page-global scroll progress; keep one subtle light/mote treatment. Move bounded progress to `stage.ts`; preserve the native cursor and stop loops offscreen/when hidden/reduced-motion. |
| `src/home/stage.ts` (new) | Section-relative sticky-stage camera, bounded progress and release before the preview. Use native scrolling. |
| `src/home/main.ts` | Keep one orchestrator for `mountShell`, `mountMap`, `mountPreview` and motion. Preserve the current map-ready/start-bloom contract or update its callers together. Never hide all useful content behind an animation-ready class. |
| `src/styles/tokens.css` | Keep the original paper/ink/sage palette and contrast tokens. Add only the minimum vignette/light tokens needed; no new dark visual world. |

State: align `cover--armed`, `is-ready`, `map-ready` and `is-bloomed` with the existing
`src/home/main.ts` contract, or rename all producers/consumers atomically. Scope
`--stage-progress` to the hero scene, not the whole document.

## 10. Accessibility and performance

- Semantic order is title → map → map-state control → post-hero navigation/actions. Keep the
  existing skip link focusable and visible on focus; keep the map `aria-label` and real button
  names. The canvas is `aria-hidden`.
- Keep visible focus, full keyboard operation, touch-pan, and the original minimum hit area.
  No custom cursor and no scroll lock.
- Reuse the existing SVG + local WebP assets and map credits; no live map request and no new
  heavy dependencies. Use Canvas 2D, not WebGL.
- Text overlays sit on a paper scrim with measured WCAG 2.1 AA contrast. Never place essential
  copy over the satellite raster alone.
- Reduced motion and no-JS show a stable province map; the user may switch layers explicitly.
  Keep the post-hero study links as real HTML so they remain available without JavaScript.
  A failed or slow asset must not blank the heading, skip link or post-hero destinations.
- Keep `Open the handbook` and `Challenge yourself` immediately after the hero in normal
  document flow. Preserve direct links/deep links so the tenth visit still reaches a word in
  seconds; do not force returning students through a blocking intro. Do not add persistent
  storage just to remember whether the bloom has played.
- Record compressed transfer size and test the canvas/map on a mid-range phone. Pause all
  continuous work offscreen/when hidden; only the bloom and short camera pass should animate.

## 11. Build order

1. **Quick wins** — remove the resting wash; make the bloom distinct and reversible; bring
   the phone map to 42svh; move study actions out of the hero.
2. **Bounded environment** — sticky stage in a short section, native scroll, existing paper
   palette, minimal overlay. Remove only the decorative furniture named in §4.
3. **Atmosphere** — one restrained light/mote treatment and a short section-relative camera;
   no custom cursor, unregistered imagery or simultaneous fog/particle layers.
4. **Verify and tune** — matrix below, including reduced-motion and failure fallbacks.

## 12. Verification matrix

- Viewports: 1440×900, 1366×768, 1024×768, 768×1024, 390×844, 320×720; include 200% zoom.
- Measure: map top/bottom in first viewport at each viewport; verify the white-rest and
  full-satellite states, accurate alignment/insets, contrast, control reach and no horizontal
  overflow. A screenshot hash is only a change detector, not a quality pass.
- Inspect rendered captures at desktop and phone sizes, including bloom and rest states.
- States: reduced motion, no-JS, slow/failed raster, keyboard-only, map toggle reset, rapid
  scroll reversal, returning visit and post-hero navigation; verify native wheel/touch/keyboard
  scrolling and that neither sticky scene obscures the next section.
- Test a Chromium browser and, where available, phone Safari/WebKit. Preserve the original
  targets: initial home transfer under 1 MB compressed and initial route JavaScript under
  100 KB gzip; record measured values and investigate noticeable stalls.
- Console: 0 errors. Build: `npm --prefix atlas run build` green.

## 13. Decisions that change the build

1. **Bloom trigger** — proposed default: auto 600ms after all map frames decode; the first
   scroll/pointer input can start it immediately. The remaining decision is whether to disable
   autoplay entirely and wait for first interaction.
2. **Atmosphere ceiling is scoped:** Canvas 2D with one light/mote treatment. Do not add a
   WebGL/Three.js terrain or virtual-scroll system to this printed-atlas direction.
3. **Hero action density is resolved:** no study CTA in the hero. Keep the scroll cue there;
   move ordinary navigation and study actions to the first post-hero section.

Defaults if no redirect: auto bloom after assets are ready, Canvas 2D, title + scroll cue,
native scroll, static reduced-motion/no-JS map.

## 14. Reconciliation with `IMPLEMENTATION-PLAN.md`

This proposal changes the **home hero only**. Keep the original plan's source manuscript,
24-lesson/574-term baseline, logo credits, static multi-page routes, reader, flashcards, quiz,
Wayground behavior, and production contract.

| Original requirement | Hero-plan resolution |
|---|---|
| §2: Home has a class header; its first useful action is Open the handbook, with Challenge immediately available. | Per the user's hero direction, keep only the koi/A9K56 mark in the hero and remove study links/CTAs there. Put clear Handbook/Challenge navigation and actions immediately after the bounded stage as normal HTML. Preserve the direct routes and shared links. |
| §3: Printed cover, Vietnam centrepiece, palette, 12-column composition and editorial scale. | Keep the printed atlas materials and palette; replace only the 12-column cover composition with the immersive stage. The map remains the factual focal object, not a new 3D terrain asset. |
| §4: Registered white province map, local NASA imagery, labelled offshore insets, liquid reveal, keyboard/touch controls and a stable failure state. | Preserve all map geometry, registration, attribution, insets and user-controlled reveal. Remove the current 34% resting wash; the auto bloom is an additional, reversible hero transition, not a substitute for the map toggle. No unregistered full-bleed raster. |
| §5: Native scroll, accessible static fallback, and the separate Lesson 18 scroll sequence. | Use a short, section-relative sticky hero stage with native scrolling, then release it before the original Lesson 18 sequence. Do not nest or overlap pinned scenes. |
| §10 and `PRODUCT.md`: WCAG 2.1 AA, title visible before motion, tenth-visit speed. | No blocking loader or content gate. Keep focus/skip behavior, reduced-motion and no-JS fallbacks, and immediate post-hero study links. The reader and challenge pages remain unchanged. |

If this proposal is adopted, update only the conflicting home-cover passages in the original
plan after review; do not silently treat this proposal as having replaced the original brief.