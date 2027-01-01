import {
  pgTable,
  uuid,
  text,
  integer,
  boolean,
  timestamp,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/**
 * Geetdle — the daily Bollywood song guessing game's private catalog.
 *
 * Unlike the game's old static `content/games/geetdle/songs.json` (shipped to
 * the browser), the full catalog lives ONLY here: the daily answer is chosen
 * server-side and never reaches the client, and guesses are evaluated on the
 * server (see lib/games/geetdle/daily.ts + app/games/geetdle/api/*). The JSON
 * sources used to seed this table are gitignored — nothing ships in the repo.
 *
 * - `songUuid`         — stable id from the source, the idempotent upsert key.
 * - `titleLower`       — lowercased title; the indexed column autocomplete and
 *                        guess-resolution query against (the display `title`
 *                        keeps original casing).
 * - `isAnswerEligible` — the whole catalog is searchable for *guesses*, but
 *                        daily *answers* are drawn only from eligible rows, so
 *                        an obscure B-side never becomes the puzzle. The daily
 *                        pick is seeded by the puzzle number and weighted 75/25
 *                        toward songs from 2000 onward.
 * - `popularity`       — nullable play-count/rank for future answer curation.
 * - `posterUrl`        — album/song art (JioSaavn, the sole source); the poster
 *                        hint revealed after 3 guesses / on a win.
 */
export const geetdleSongs = pgTable(
  "geetdle_songs",
  {
    id: uuid().primaryKey().defaultRandom(),
    songUuid: text().notNull().unique(),
    title: text().notNull(),
    titleLower: text().notNull(),
    singers: text().notNull().default(""),
    movie: text().notNull().default(""), // album/film title
    year: integer().notNull(),
    musicDirector: text().notNull().default(""),
    language: text().notNull().default("Hindi"),
    genre: text(),
    secondaryGenres: text().array().notNull().default([]),
    youtubeUrl: text(), // nullable; kept for optional later enrichment.
    posterUrl: text(), // album/song art — the poster hint shown after 7 guesses.
    audioUrl: text(), // direct audio stream — the preview hint shown after 3 guesses.
    popularity: integer(), // nullable; play count / rank for answer curation
    isAnswerEligible: boolean().notNull().default(true),
    source: text().notNull().default("jiosaavn"),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("geetdle_songs_year_idx").on(t.year),
    index("geetdle_songs_eligible_year_idx").on(t.isAnswerEligible, t.year),
    index("geetdle_songs_title_lower_idx").on(t.titleLower),
  ],
);

export type GeetdleSong = typeof geetdleSongs.$inferSelect;
export type NewGeetdleSong = typeof geetdleSongs.$inferInsert;

/**
 * Per-user daily progress — the signed-in player's record of each puzzle they
 * finished, powering the archive completion badges and (later) streaks.
 *
 * Unlike Reel's `watchers`, which keys on the Google email because it needs
 * public @handles and a follow graph, Geetdle needs only "did this account
 * finish puzzle N?" — so rows key on `userId`, the opaque Google account id
 * (session.user.id = JWT `sub`), and store NO email/PII. Anonymous players keep
 * their progress in a signed cookie instead; nothing of theirs lands here.
 *
 * This is also the server-authoritative guess count: `guessCount` is the count
 * the guess route trusts for hint/answer reveals (never the client's claim).
 *
 * - `(userId, puzzleNumber)` is unique — one row per player per puzzle.
 * - `solved` + `completedAt` (UTC) are the streak substrate; the streak compute
 *   lands later with no further migration.
 */
export const geetdleProgress = pgTable(
  "geetdle_progress",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: text().notNull(), // Google account id (JWT sub) — not the email
    puzzleNumber: integer().notNull(),
    solved: boolean().notNull().default(false),
    gaveUp: boolean().notNull().default(false),
    guessCount: integer().notNull().default(0),
    // Set when the game ends (win, loss, or give-up); null while in progress.
    completedAt: timestamp({ withTimezone: true }),
    updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("geetdle_progress_user_puzzle_idx").on(t.userId, t.puzzleNumber),
    index("geetdle_progress_user_idx").on(t.userId),
  ],
);

export type GeetdleProgress = typeof geetdleProgress.$inferSelect;
export type NewGeetdleProgress = typeof geetdleProgress.$inferInsert;
