import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { and, eq } from "drizzle-orm";
import type { Session } from "next-auth";
import type { NextResponse } from "next/server";
import { db } from "@/db/client";
import { geetdleProgress } from "@/db/schema";

/**
 * Server-authoritative Geetdle progress — the single source of truth for how
 * many guesses a player has really made, so hint/answer reveals can never be
 * unlocked by a tampered request. The old guess route trusted a client-sent
 * `guessNumber`, which let anyone POST `guessNumber: 8` and get the answer in
 * one request; this removes that by deriving the count from a store the client
 * cannot inflate.
 *
 * Two backends, one interface:
 *  - Signed-in players → the `geetdle_progress` row (also what the archive
 *    badges read, and the streak substrate).
 *  - Anonymous players → a single HttpOnly, HMAC-signed cookie holding a tiny
 *    pruned map of recent puzzles. Clearing it only RESETS your own progress
 *    (you lose hints); it can never fast-forward to the answer, because there's
 *    no number the client gets to pick.
 */

const COOKIE = "gd_prog";
/** Keep the anon cookie tiny: only the most recent puzzles survive a write. */
const MAX_PUZZLES = 10;
const COOKIE_MAX_AGE = 60 * 60 * 24 * 14; // 14 days
/** Signs the anon cookie. Required in prod (see .env.example); auth needs it too. */
const SECRET = process.env.AUTH_SECRET ?? "";

type Entry = { c: number; s: boolean; g: boolean };
type CookieMap = Record<string, Entry>;

export type ProgressState = {
  /** The guess count the server trusts — never the client's claim. */
  count: number;
  solved: boolean;
  gaveUp: boolean;
};

const EMPTY: ProgressState = { count: 0, solved: false, gaveUp: false };

const userId = (session: Session | null): string | null =>
  session?.user?.id ?? null;

// --- anonymous (signed cookie) path ------------------------------------------

const sign = (payload: string): string =>
  createHmac("sha256", SECRET).update(payload).digest("base64url");

/** Parse + verify the signed cookie; any tampering / malformed value → empty. */
function parseCookie(cookieHeader: string | null): CookieMap {
  if (!cookieHeader) return {};
  const raw = cookieHeader
    .split("; ")
    .find((c) => c.startsWith(`${COOKIE}=`))
    ?.slice(COOKIE.length + 1);
  if (!raw) return {};
  const [payload, mac] = decodeURIComponent(raw).split(".");
  if (!payload || !mac) return {};
  const expected = sign(payload);
  const got = Buffer.from(mac);
  const want = Buffer.from(expected);
  if (got.length !== want.length || !timingSafeEqual(got, want)) return {};
  try {
    return JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as CookieMap;
  } catch {
    return {};
  }
}

/** Serialize + sign, pruned to the most recent {@link MAX_PUZZLES} puzzles. */
function serializeCookie(map: CookieMap): string {
  const keys = Object.keys(map)
    .map(Number)
    .filter((n) => Number.isFinite(n))
    .sort((a, b) => b - a)
    .slice(0, MAX_PUZZLES);
  const pruned: CookieMap = {};
  for (const k of keys) pruned[k] = map[k];
  const payload = Buffer.from(JSON.stringify(pruned), "utf8").toString(
    "base64url",
  );
  return `${payload}.${sign(payload)}`;
}

// --- public API --------------------------------------------------------------

/**
 * The player's server-trusted state for a puzzle: the DB row for signed-in
 * players, the signed cookie otherwise. Returns zeros when there's no record.
 */
export async function getProgressState(
  cookieHeader: string | null,
  session: Session | null,
  puzzle: number,
): Promise<ProgressState> {
  const uid = userId(session);
  if (uid) {
    const [row] = await db
      .select({
        count: geetdleProgress.guessCount,
        solved: geetdleProgress.solved,
        gaveUp: geetdleProgress.gaveUp,
      })
      .from(geetdleProgress)
      .where(
        and(
          eq(geetdleProgress.userId, uid),
          eq(geetdleProgress.puzzleNumber, puzzle),
        ),
      )
      .limit(1);
    return row ?? EMPTY;
  }
  const entry = parseCookie(cookieHeader)[puzzle];
  return entry ? { count: entry.c, solved: entry.s, gaveUp: entry.g } : EMPTY;
}

/**
 * Record the player's progress after a guess or give-up. Writes the DB row for
 * signed-in players; otherwise sets the signed cookie on `res`. `completed`
 * stamps `completedAt` (win / loss / give-up) and is never cleared once set.
 */
export async function commitProgress(args: {
  cookieHeader: string | null;
  res: NextResponse;
  session: Session | null;
  puzzle: number;
  count: number;
  solved: boolean;
  gaveUp: boolean;
  completed: boolean;
}): Promise<void> {
  const { cookieHeader, res, session, puzzle, count, solved, gaveUp, completed } =
    args;
  const uid = userId(session);

  if (uid) {
    const now = new Date();
    const set: Record<string, unknown> = {
      guessCount: count,
      solved,
      gaveUp,
      updatedAt: now,
    };
    // Only stamp completedAt when finishing — never null out an existing one.
    if (completed) set.completedAt = now;
    await db
      .insert(geetdleProgress)
      .values({
        userId: uid,
        puzzleNumber: puzzle,
        guessCount: count,
        solved,
        gaveUp,
        completedAt: completed ? now : null,
      })
      .onConflictDoUpdate({
        target: [geetdleProgress.userId, geetdleProgress.puzzleNumber],
        set,
      });
    return;
  }

  const map = parseCookie(cookieHeader);
  map[puzzle] = { c: count, s: solved, g: gaveUp };
  res.cookies.set(COOKIE, serializeCookie(map), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: COOKIE_MAX_AGE,
  });
}
