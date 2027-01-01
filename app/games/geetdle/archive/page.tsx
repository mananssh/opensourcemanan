import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { getPuzzleNumber, PUZZLE_EPOCH_UTC } from "@/lib/games/geetdle/rules";
import {
  getUserProgress,
  type PuzzleProgress,
} from "@/lib/games/geetdle/queries";

export const metadata: Metadata = {
  title: "Geetdle Archive — Past Daily Puzzles",
  description: "Replay every past Geetdle daily Bollywood song puzzle.",
};

// Puzzle #1 is PUZZLE_EPOCH_UTC (2026-11-01), so #n is (n-1) days after it.
const fmtDate = (n: number) =>
  new Date(PUZZLE_EPOCH_UTC + (n - 1) * 86_400_000).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });

/** The signed-in player's status for a tile: a CSS modifier + a short label. */
function statusFor(
  p: PuzzleProgress | undefined,
): { cls: string; label: string; aria: string } | null {
  if (!p) return null;
  if (p.solved) {
    const g = p.guessCount;
    return {
      cls: "solved",
      label: `✓ ${g}`,
      aria: `Solved in ${g} ${g === 1 ? "guess" : "guesses"}`,
    };
  }
  if (!p.completed) return { cls: "playing", label: "Playing", aria: "In progress" };
  if (p.gaveUp) return { cls: "missed", label: "Gave up", aria: "Gave up" };
  return { cls: "missed", label: "Missed", aria: "Out of guesses" };
}

export default async function GeetdleArchivePage() {
  const today = getPuzzleNumber();
  const session = await auth();
  const progress = session?.user?.id
    ? await getUserProgress(session.user.id)
    : null;
  const solvedCount = progress
    ? [...progress.values()].filter((p) => p.solved).length
    : 0;

  // Newest first; today first (links to the live puzzle), then all past puzzles.
  const puzzles: number[] = [];
  for (let n = today; n >= 1; n--) puzzles.push(n);

  return (
    <div className="container mx-auto px-5 py-12 sm:py-16">
      <div className="mx-auto max-w-4xl">
        <p
          className="mb-3 text-[11px] tracking-[0.2em] text-faint"
          style={{ fontFamily: "var(--mono-family)" }}
        >
          GEETDLE ARCHIVE
        </p>
        <h1
          className="geetdle-wordmark mb-3 text-4xl text-ink sm:text-5xl"
          style={{ fontFamily: "var(--display-family)" }}
        >
          Past puzzles
        </h1>
        <p className="mb-2 max-w-xl text-base text-muted">
          Replay any earlier daily puzzle. {today} puzzles and counting.
        </p>
        {progress ? (
          <p
            className="mb-10 text-xs tracking-[0.1em] text-faint"
            style={{ fontFamily: "var(--mono-family)" }}
          >
            {solvedCount} SOLVED
          </p>
        ) : (
          <p
            className="mb-10 text-xs tracking-[0.1em] text-faint"
            style={{ fontFamily: "var(--mono-family)" }}
          >
            Sign in to track which puzzles you&apos;ve solved.
          </p>
        )}

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
          {puzzles.map((n) => {
            const isToday = n === today;
            const status = statusFor(progress?.get(n));
            return (
              <Link
                key={n}
                href={isToday ? "/games/geetdle" : `/games/geetdle/${n}`}
                className={`group flex items-center justify-between gap-2 rounded-xl border px-4 py-3 transition-colors ${
                  isToday
                    ? "border-accent bg-accent-soft"
                    : "border-rule bg-surface hover:border-accent"
                }`}
              >
                <span className="min-w-0">
                  <span
                    className="block text-sm font-semibold text-ink"
                    style={{ fontFamily: "var(--display-family)" }}
                  >
                    #{n}
                  </span>
                  <span className="text-xs text-faint">{fmtDate(n)}</span>
                </span>
                <span className="flex shrink-0 flex-col items-end gap-1">
                  {isToday && (
                    <span
                      className="text-[10px] uppercase tracking-[0.12em] text-accent"
                      style={{ fontFamily: "var(--mono-family)" }}
                    >
                      Today
                    </span>
                  )}
                  {status && (
                    <span
                      className={`geetdle-status ${status.cls}`}
                      aria-label={status.aria}
                      title={status.aria}
                    >
                      <span className="dot" aria-hidden />
                      {status.label}
                    </span>
                  )}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
