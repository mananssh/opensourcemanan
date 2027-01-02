---
type: feat
summary: Geetdle "Single-Screen Marquee" visual revamp — lit wordmark, burnt film-still backdrop, Possibilities modal
---

A full blank-canvas redesign of the Geetdle vertical, driven by a new-user UX
audit. Behaviour (server-authoritative scoring, hint gating, signed-in progress,
the 5-category board) is unchanged — this is presentation.

- **New identity — "Single-Screen Marquee".** Warm ink-black velvet / matinee
  cream palette (marigold + magenta-rose, no purple), replacing the old
  Apple-minimalist "Quiet Marquee". New type stack (Bricolage Grotesque, Hanken
  Grotesk, Space Mono, Mukta). Full `.vertical-geetdle` token override for light
  and dark.
- **गीतdle wordmark.** The brand and every "geet" in copy now render the
  Devanagari गीत (गीत + "dle"), not romanised.
- **Lit marquee hero** with a bulb-lit wordmark, a "Now Showing" ribbon, and a
  **burnt-in film still** behind it — warm-duotoned and feathered into the
  velvet, chosen deterministically per puzzle so everyone sees the same backdrop
  that day (DDLJ, Jab We Met, Sholay, Dil Se, Dil Chahta Hai, Lagaan, ZNMD).
- **Contextual dialogue.** A real, iconic Bollywood line (with attribution)
  under the marquee, mapped to game state (first / mid / warm / win / clutch /
  loss / gave-up).
- **Possibilities rebuilt as a modal.** A "View possible गीत · N left" button
  opens a dialog with an **axis tracker** (how narrowed each clue is) and a
  **candidate shortlist** (the actual songs, popularity-ranked, guessable in one
  tap) once the field is small — replacing the hover-only panel the audit
  flagged as undiscoverable.
- **Ticket-stub guess rows** on a filmstrip reel; a "Play today's गीत" CTA that
  scrolls to the board; icons via `lucide-react` (no emoji in chrome).

Design brief: `docs/design/geetdle.md` (rewritten; the stale "Quiet Marquee" /
abandoned "Mumbai Nights" token debt is removed).
