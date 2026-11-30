# Motion rules

Durable practices for motion on this project, distilled from how high-end studios
(Active Theory, Locomotive, Resn, Cuberto, Build in Amsterdam, Dogstudio) work.
An `apple-design` audit should load this file and check against it.

## The rules

1. **One signature transition, everywhere.** Pick a single motion idea and never
   vary it per section. Consistency reads as expensive; a different effect per
   section reads as a template.

3. **Choreography beats duration.** 600–900ms with three to five staggered beats,
   not one 200ms fade. Quality lives in the sequence, not the length.

4. **A hold at the apex.** The outgoing element settles for ~80ms before the
   incoming one arrives. Stillness is the luxury; speed reads as cheap.

5. **Material honesty.** Animate the real behaviour of the material — paper has
   weight, friction and a distance-responsive shadow; metal has specular travel.
   Geometry without material produces artifacts.

6. **Springs, not keyframes.** Interruptible and velocity-aware, so a second
   trigger mid-flight redirects instead of restarting. Never a stock `ease`.

7. **Type is the transition.** The type animates — per-line mask reveal, weight or
   optical-size shift — rather than a panel sliding over static text.

8. **One bold moment, then quiet.** Remove an accessory before shipping. Anything
   not load-bearing is cut.

9. **Custom curves, long and opinionated.** `cubic-bezier(0.16, 1, 0.3, 1)`-class,
   never `ease-in-out`.

10. **Themed browser surfaces.** Selection colour, caret, scrollbar, focus ring,
    underline offset — all from the palette.

11. **Reduced motion is a designed variant**, not a kill switch: same choreography,
    movement removed, opacity and colour kept.

12. **A hard performance budget.** 60fps, transform and opacity only, no layout
    reads inside the frame loop.

## What this rules out

- A wipe or mask reveal with no hold and no material — mechanically correct, visually inert.
- A 3D page turn whose back face must carry the next page's content; it forces the
  content to exist before the turn ends and produces delay and edge artifacts.
- A different effect per section or per route.
- Stock `ease` / `ease-in-out` on UI motion.
- Killing all transitions under `prefers-reduced-motion` (colour and opacity survive).

## Frequency gate

A page turn happens tens of times per study session, so it sits in the
near-imperceptible band: fast, quiet, no delight budget. Reserve the expressive
end of the range for first-load and other rare moments.