"use client";

import { Play } from "lucide-react";
import { backdropFor } from "@/lib/games/geetdle/backdrops";
import { pickDialogue, type DialogueState } from "@/lib/games/geetdle/dialogue";

const BULB_COUNT = 9;

interface MarqueeHeroProps {
  puzzleNumber: number;
  guessCount: number;
  maxGuesses: number;
  archive?: boolean;
  /** Derived game state → picks the contextual dialogue line. */
  dialogueState: DialogueState;
  /** Rotates the dialogue within a state (e.g. guess count). */
  seed: number;
  /** Whether to show the "Play ↓" CTA (hidden once the game has ended). */
  showPlay?: boolean;
}

/** Lit marquee wordmark (गीतdle) over a burnt-in, daily film still. */
export function MarqueeHero({
  puzzleNumber,
  guessCount,
  maxGuesses,
  archive = false,
  dialogueState,
  seed,
  showPlay = true,
}: MarqueeHeroProps) {
  const backdrop = backdropFor(puzzleNumber);
  const line = pickDialogue(dialogueState, seed);
  const bulbs = Array.from({ length: BULB_COUNT });

  const scrollToGame = () => {
    const el = document.getElementById("gd-game");
    if (!el) return;
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  return (
    <div className="gd-hero mb-8">
      <div
        className="gd-art"
        aria-hidden="true"
        style={{ backgroundImage: `url('${backdrop.file}')` }}
      />

      <div className="gd-marquee">
        <span className="gd-ribbon">★ Now Showing ★</span>
        <div className="gd-bulbs top" aria-hidden="true">
          {bulbs.map((_, i) => (
            <i key={i} style={{ animationDelay: `${i * 0.12}s` }} />
          ))}
        </div>
        <h1 className="gd-wordmark geetdle-wordmark">
          <span className="geetdle-deva">गीत</span>
          <span className="geetdle-en">dle</span>
        </h1>
        <div className="gd-bulbs bot" aria-hidden="true">
          {bulbs.map((_, i) => (
            <i key={i} style={{ animationDelay: `${(i + 1) * 0.12}s` }} />
          ))}
        </div>
      </div>

      <p className="gd-sub">
        {archive ? "Archive" : "Daily"} · Puzzle <b>#{puzzleNumber}</b> ·{" "}
        <b>
          {guessCount} / {maxGuesses}
        </b>{" "}
        Guesses
      </p>
      <p className="gd-credit">
        Backdrop · <b>{backdrop.film}</b>
      </p>

      <p className="gd-filmi">
        &ldquo;{line.q}&rdquo;
        <cite>{line.src}</cite>
      </p>

      {showPlay && (
        <button type="button" className="gd-play" onClick={scrollToGame}>
          <Play className="gd-ic" aria-hidden="true" /> Play today&rsquo;s गीत ↓
        </button>
      )}
    </div>
  );
}
