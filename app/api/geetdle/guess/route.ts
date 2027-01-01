import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { checkGuess, isWinningGuess, getPuzzleNumber } from "@/lib/games/geetdle/rules";
import {
  getDailySong,
  getSongById,
  toBollywoodSong,
  youtubeThumb,
} from "@/lib/games/geetdle/queries";
import {
  getProgressState,
  commitProgress,
} from "@/lib/games/geetdle/server-progress";

/**
 * Evaluate a guess server-side. The daily answer never leaves the server:
 * the client sends the guessed song's catalog id, we score it against today's
 * answer and return per-category feedback.
 *
 * Reveals are gated on the SERVER-tracked guess count (see server-progress.ts),
 * never the client-sent `guessNumber` — otherwise a tampered request could set
 * `guessNumber: 8` and unlock the answer + hints in one call. The client's
 * `guessNumber` is accepted only for backward compatibility and ignored for
 * gating. Audio unlocks after 3 guesses, the poster after 7, and the answer on
 * a win or the 8th (final) miss.
 */
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// Hint ladder, by number of incorrect guesses made: audio preview after 3,
// song poster after 7, and the answer is revealed after the 8th (final) miss.
const AUDIO_UNLOCK_AT = 3;
const POSTER_UNLOCK_AT = 7;
const MAX_GUESSES = 8;

export async function POST(request: Request) {
  let id = "";
  let puzzle: number | undefined;
  try {
    // `guessNumber` is still accepted in the body for backward compatibility but
    // is deliberately NOT read — the guess count is server-authoritative now.
    const body = (await request.json()) as {
      id?: string;
      guessNumber?: number;
      puzzle?: number;
    };
    id = typeof body.id === "string" ? body.id : "";
    puzzle = Number.isFinite(Number(body.puzzle)) ? Number(body.puzzle) : undefined;
  } catch {
    return NextResponse.json({ error: "bad body" }, { status: 400 });
  }
  if (!UUID_RE.test(id)) {
    return NextResponse.json({ error: "invalid id" }, { status: 400 });
  }
  // Clamp the requested puzzle to [0, today] — you can replay the past, not the future.
  const today = getPuzzleNumber();
  const puzzleNumber =
    puzzle === undefined ? today : Math.max(0, Math.min(Math.floor(puzzle), today));

  try {
    const session = await auth();
    const cookieHeader = request.headers.get("cookie");

    const [guessRow, answerRow, prior] = await Promise.all([
      getSongById(id),
      getDailySong(puzzleNumber),
      getProgressState(cookieHeader, session, puzzleNumber),
    ]);
    if (!guessRow) {
      return NextResponse.json({ error: "unknown song" }, { status: 404 });
    }
    if (!answerRow) {
      return NextResponse.json({ error: "no puzzle today" }, { status: 503 });
    }

    const feedback = checkGuess(
      toBollywoodSong(guessRow),
      toBollywoodSong(answerRow),
    );
    const won = isWinningGuess(feedback);
    // Server-authoritative guess count — this guess is number `nAfter`.
    const nAfter = prior.count + 1;
    const alreadySolved = prior.solved;
    // Out of guesses: the 8th (final) miss ends the game and reveals the answer.
    const lost = !won && nAfter >= MAX_GUESSES;
    const reveal = won || lost || alreadySolved;
    const revealAudio = reveal || nAfter >= AUDIO_UNLOCK_AT;
    const revealPoster = reveal || nAfter >= POSTER_UNLOCK_AT;

    const res = NextResponse.json({
      guessTitle: guessRow.title,
      feedback,
      won,
      lost,
      puzzleNumber,
      guessNumber: nAfter,
      maxGuesses: MAX_GUESSES,
      audioUrl: revealAudio ? answerRow.audioUrl : null,
      posterUrl: revealPoster
        ? answerRow.posterUrl ?? youtubeThumb(answerRow.youtubeUrl)
        : null,
      answer: reveal
        ? { title: answerRow.title, movie: answerRow.movie, year: answerRow.year }
        : null,
    });

    // Persist the server-trusted count so the next guess can't be fast-forwarded.
    // `solved` never downgrades; completion stamps `completedAt`.
    await commitProgress({
      cookieHeader,
      res,
      session,
      puzzle: puzzleNumber,
      count: nAfter,
      solved: won || alreadySolved,
      gaveUp: prior.gaveUp,
      completed: won || lost || alreadySolved,
    });

    return res;
  } catch (err) {
    console.error("[geetdle/guess]", err);
    return NextResponse.json({ error: "guess failed" }, { status: 500 });
  }
}
