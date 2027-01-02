# Geetdle — design brief: "Single-Screen Marquee"

`/games/geetdle` — daily guessing game for Bollywood songs.
Nested under `/games` but **does not inherit** any sibling vertical's look.

> **Revision (2027-01-02): Full blank-canvas revamp — "Single-Screen Marquee".**
> This brief **supersedes** the earlier "Quiet Marquee" (Apple-minimalist
> off-white/true-black) direction **and** deletes the contradictory, abandoned
> "Mumbai Nights" purple token table that had been left in this file as debt.
> Driven by a new-user UX audit. New palette, type, layout, motion, backdrop
> system, and a rebuilt Possibilities panel. Bollywood/cinema identity kept and
> pushed much harder. Earlier "Quiet Marquee" revision notes (progress badges,
> gameplay overhaul, two amber tiers, 5-category board, possibility filter) remain
> **behaviourally** in force — only their *look* is replaced here.

## Mood

**a Bombay single-screen talkies at showtime** — warm ink-black velvet and
matinee cream, bulbs around the marquee, a marigold glow, a film still burning
softly behind the title card. Festive, filmi, tactile — a daily *show*, not a
quiet ritual. The restraint of the old direction is gone on purpose: the warmth
now lives in the chrome, not only the content.

## Direction

**Name:** Single-Screen Marquee
**Why:** A Bollywood song game should feel like walking up to a lit cinema board.
The hero is a bulb-lit marquee wordmark with a **गीत** Devanagari lockup and a
"Now Showing" ribbon, sitting over a burnt-in film still that rotates daily.
**Bold risk:** a full-bleed, warm-duotone **film-still backdrop** feathered into
the velvet behind the marquee, auto-crossfading between films — plus ticket-stub
guess rows on a filmstrip reel.
**Hero archetype:** **marquee / strip** — oversized lit wordmark over a cinematic
media plane.

## Identity rules (non-negotiable for this vertical)

- **Wordmark = गीतdle.** Devanagari **गीत** (the word "song") + latin **dle**, one
  lockup. Never "GEETDLE" in all-latin caps.
- **"geet" is always Hindi.** Anywhere the word *geet* appears in UI copy, render
  the Devanagari **गीत** (e.g. "Play today's गीत", "View possible गीत"), not the
  romanised "geet".
- **No emoji in the product.** Use **`lucide-react`** icons (already a dep) for
  every glyph — play, list, ticket, close, etc. Emoji are for the mockup only.
- **Star/ribbon accents** use the `★` glyph in the gold ribbon — that is type, not
  emoji, and is allowed.

## Anti-goals

- Not the old "Quiet Marquee" (near-monochrome off-white/true-black, colour only
  in tiles) — this is the opposite: warm, lit, atmospheric.
- Not the abandoned "Mumbai Nights" purple/lavender AI-gradient kit — **no purple.**
- Not OSM Editorial (cream/oxblood/Fraunces broadsheet).
- Not any sibling vertical (ARCD arcade CRT, Blind void).
- Not a generic dark SaaS dashboard.

## Type

| Role | Family | Role on page |
|------|--------|--------------|
| Display | **Bricolage Grotesque** (600–800) | Marquee wordmark, song titles, panel headers |
| Body | **Hanken Grotesk** (400–700) | Reading, inputs, buttons, dialogue line |
| Mono | **Space Mono** (400/700) | Micro-labels, counts, meta, frame numbers |
| Devanagari | **Mukta** (600/700) | The **गीत** lockup and all गीत copy |

Wired via `next/font` in `app/games/geetdle/layout.tsx` as
`--font-bricolage`, `--font-hanken`, `--font-space-mono`, `--font-mukta`, and
mapped to `--display-family / --body-family / --mono-family / --deva-family`.

## Token overrides (OSM Editorial defaults → Geetdle "Single-Screen Marquee")

Implemented under `.vertical-geetdle` (light) and `html.dark .vertical-geetdle`
(dark), per ADR 0010. Both themes invented, not inverted (ADR 0005).

| Token | OSM light | OSM dark | Geetdle **light** | Geetdle **dark** |
|-------|-----------|----------|-------------------|------------------|
| `--paper` | `#efe7d6` | `#15120d` | `#FAF1DC` | `#171011` |
| `--surface` | `#f8f2e4` | `#1d1811` | `#FFFBF0` | `#23191A` |
| `--surface-2` | — | — | `#F1E2C4` | `#2F2324` |
| `--ink` | `#241d12` | `#ece4d5` | `#2A1412` | `#F8EFE0` |
| `--muted` | `#574c39` | `#a0937f` | `#7A5A4E` | `#CDB8A4` |
| `--faint` | `#6a5e49` | `#8e8472` | `#7C6456` | `#A08D7E` |
| `--rule` | `#d2c3a5` | `#322a1e` | `#E7D6B8` | `#3B2D2A` |
| `--accent` (brand/CTA/focus) | `#8c2b1c` | `#db6a4a` | `#D61E6B` | `#FF3D7F` |
| `--accent-ink` | — | — | `#FFFFFF` | `#1C0910` |
| `--accent-soft` | `#e6d6bc` | `#2a201a` | `#FBE0EC` | `#3A1322` |
| `--display-family` | Fraunces | — | Bricolage Grotesque | — |
| `--body-family` | Newsreader | — | Hanken Grotesk | — |
| `--mono-family` | JetBrains Mono | — | Space Mono | — |
| `--deva-family` | — | — | Mukta | — |

### Brand warm + feedback + chrome tokens

| Token | Light | Dark | Role |
|-------|-------|------|------|
| `--saffron` | `#E09A1E` | `#FFB627` | Marigold glow, marquee trim, **"close" feedback tile** |
| `--saffron-ink` | `#3A2606` | `#2A1A04` | Text on saffron |
| `--gold` | `#B8860B` | `#E7B24A` | "Now Showing" ribbon, ★ stars, hairline trim |
| `--success` (exact) | `#1F9D57` | `#3FD98A` | Exact-match tile |
| `--success-ink` | `#FFFFFF` | `#06251A` | Text on success |
| `--partial` (close) | `#E09A1E` | `#FFB627` | = `--saffron`; close-match tile |
| `--partial-weak` (weak) | `#F0DBA8` | `#6E5524` | Looser-match tile (same decade / genre-family) |
| `--partial-weak-ink` | `#6A5216` | `#FFE0A0` | Text on weak tile |
| `--wrong` | `#ECE0CB` | `#2C2322` | Wrong tile — warm slate, **never alarming red** |
| `--wrong-ink` | `#6A5A48` | `#BCA998` | Text on wrong |
| `--bulb-on` | `#E8902E` | `#FFC456` | Lit marquee bulb |
| `--bulb-off` | `#D9C9AC` | `#5A4630` | Dim marquee bulb |
| `--art-op` | `0.28` | `0.44` | Backdrop still opacity — the one "how present" knob |

### shadcn / chart bridge

| Token | Light | Dark |
|-------|-------|------|
| `--background` / `--foreground` | paper / ink | paper / ink |
| `--primary` / `--primary-foreground` | accent / accent-ink | accent / accent-ink |
| `--secondary` / `--secondary-foreground` | surface / ink | surface / ink |
| `--muted-foreground` | muted | muted |
| `--destructive` | `#C23B2E` | `#E8684F` (warm, not fire-red) |
| `--border` / `--input` / `--ring` | rule / rule / accent | rule / rule / accent |
| `--chart-1..5` | accent, success, saffron, gold, ink | same roles |

**Radius:** `--radius: 0.875rem` (marquee/cards 12–18px, tiles ~8px). Soft but
not toy — a ticket stub, not a bubble.

## Backdrop system (the bold risk)

- A rotating **film still** fills the whole header band behind the marquee.
- **Burnt into the velvet:** `filter: saturate() sepia() brightness()` (warm
  duotone — dark mode darkens to `brightness(0.74)`) + `mask-image` radial vignette
  so every edge feathers into `--paper` — no hard photo rectangle. Opacity driven
  by `--art-op`.
- **Legibility veil:** a `.gd-hero::after` radial wash tinted toward `--paper`
  (cream in light, near-black in dark) sits between the still and the text layer,
  so the ink-coloured hero copy stays readable over any still in either theme
  without lightening the image elsewhere.
- **Two stacked layers crossfade** (≈1.4s). In the live game the pick is
  **deterministic per puzzle #** (everyone sees the same backdrop that day), not a
  timer; the mockup uses a 10s timer only to preview the set. Static under
  `prefers-reduced-motion`.
- A faint mono **credit line** under the marquee names the film.
- **Assets:** `public/games/geetdle/bg/*.{jpg,png}` (7 to start: DDLJ, Jab We Met,
  Sholay, Dil Se, Dil Chahta Hai, Lagaan, ZNMD). Served via a small manifest so
  adding a film is data, not code.
- **Licensing:** these are studio stills on a public deploy — cleared-use is the
  project owner's call. The layer is designed so a still can be swapped/removed
  with no code change (manifest + `--art-op`).

## Layout

- **Hero:** lit marquee (गीतdle lockup, ★ Now Showing ribbon, top/bottom bulb
  rails) over the burnt backdrop; mono sub-line (puzzle #, guesses, "Housefull
  since 2026"); one **contextual dialogue** line with attribution; a primary
  **"Play today's गीत ↓"** CTA that smooth-scrolls to the board.
- **Legend:** always-visible colour key (exact / close / weak / wrong / ↑↓).
- **Possibilities = a button → modal**, placed **above** the board:
  "View possible गीत · N left" opens a dialog with (a) an **axis tracker** (5
  progress bars: Genre / Year / Director / Singers / Movie), each row **tap-to-expand**
  into the still-possible values for that clue (chips, "+N more" reveal, year as a
  range) — click-driven so it's identical on phone and laptop, no hover — and (b) a
  **candidate shortlist** (actual songs with popularity ★ + per-row Guess) once
  the field is small. Esc / backdrop / ✕ to close. (Radix Dialog — already a dep.)
- **Board:** filmstrip **reel** with sprocket rails; each guess is a **ticket-stub
  row** (perforation spine, mono frame number) with a 5-tile feedback grid
  (Music Dir · Singer(s) · Year · Movie · Genre), category label inside each tile.
- **Mobile:** same attitude reflowed — shorter hero band, tiles 2-up, modal full-ish.

## Contextual dialogue catalog

Real, iconic dialogues mapped to game state (rotate 3–5 per state on repeat
visits). Shown with a faint attribution line (film · year · actor).

| State | Line | Film · Year · Actor |
|-------|------|---------------------|
| First visit | Ek baar jo maine commitment kar di… | Wanted · 2009 · Salman Khan |
| Mid-game | Picture abhi baaki hai mere dost. | Om Shanti Om · 2007 · Shah Rukh Khan |
| Getting warm | Kisi cheez ko dil se chaaho, toh poori kaaynaat… | Om Shanti Om · 2007 · Shah Rukh Khan |
| Win | Mogambo khush hua. | Mr. India · 1987 · Amrish Puri |
| Clutch win | How's the josh? High, sir! | Uri · 2019 · Vicky Kaushal |
| Loss | Haar ke jeetne wale ko baazigar kehte hain. | Baazigar · 1993 · Shah Rukh Khan |
| Gave up | Kitne aadmi the? | Sholay · 1975 · Amjad Khan (Gabbar) |
| Streak | Main jahaan khada ho jaata hoon, line wahin se shuru hoti hai. | Kaalia · 1981 · Amitabh Bachchan |

**Bench** (same tier, for rotation): Mere paas maa hai (Deewaar), Jaa Simran…
(DDLJ), Bade bade deshon mein… (DDLJ), All is well (3 Idiots), Don ko pakadna…
(Don), Tareekh pe tareekh (Damini), Babumoshai, zindagi badi honi chahiye…
(Anand).

> **Spelling lock:** romanised Hindi varies by source. Lock each line's spelling
> against official subtitles before it ships on-screen. Catalog lives in a
> versioned content file, not inline strings.

## Motion

- **Hero:** marquee bulbs chase (staggered); wordmark settles on load.
- **Backdrop:** 1.4s crossfade between stills.
- **Scroll:** "Play" CTA smooth-scrolls to the board.
- **Guess:** tile feedback reveal (existing flip/stagger kept).
- **Modal:** 0.18s pop.
- **Reduced motion:** bulbs hold a static lit pattern, no crossfade, no chase, no
  scroll animation, no tile stagger — all gated on `prefers-reduced-motion`.

## Iconography

`lucide-react` throughout. Indicative mapping: Play → `Play`; possibilities list
→ `ListOrdered` / `LayoutList`; guesses/ticket → `Ticket`; close → `X`; sign-in
stays the shared `<AuthButton/>`. **No emoji in shipped UI.**

## What stays (behaviour, not look)

Server-authoritative scoring + hint gating; signed-in progress + archive badges;
5-category board; two amber tiers; fuzzy autocomplete; possibility filter math;
hybrid anonymous/auth play. This revamp changes presentation, not the rules.
