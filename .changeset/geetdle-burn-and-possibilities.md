---
type: feat
summary: Geetdle — burn the marquee backdrop as designed, veil the hero text, and restore per-clue "what's still possible"
---

Three marquee-hero refinements, all scoped to `.vertical-geetdle`:

- **Backdrop burn restored to the brief.** The "is it visible?" debugging had
  over-brightened the still (brightness/opacity bumps) — a red herring once the
  real 0×0 collapse bug was fixed. Reverted to the agreed values: `--art-op`
  0.28 light / 0.44 dark, dark filter `saturate(0.85) sepia(0.4) brightness(0.74)`,
  and a tighter (52%) feather, so the daily film still reads as a burnt-in
  backdrop, not a photo.
- **Legibility veil.** A `.gd-hero::after` radial wash tinted toward `--paper`
  sits between the still and the text, keeping the ink-coloured hero copy
  readable over any still in both themes.
- **Per-clue "still possible" is back.** Each axis row in the possibilities
  modal is now tap-to-expand, revealing the still-possible values for that clue
  (chips with a "+N more" reveal; year as a compact range), with a "Tap a clue…"
  instruction. Click-driven — identical on phone and laptop, no hover state.
