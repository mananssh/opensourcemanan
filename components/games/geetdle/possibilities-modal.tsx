"use client";

import { useMemo, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ChevronDown, ListOrdered, X } from "lucide-react";
import type { CatalogSong, CategoryKey } from "@/lib/games/geetdle/types";
import { summarizePossibilities } from "@/lib/games/geetdle/rules";

interface PossibilitiesModalProps {
  /** Songs still consistent with every guess so far. */
  remaining: CatalogSong[];
  /** The full catalog — denominator for each axis. */
  total: CatalogSong[];
  /** Guess a shortlisted song directly. */
  onPick: (song: CatalogSong) => void;
  disabled?: boolean;
}

/** At or below this many remaining songs, we list the actual candidates. */
const SHORTLIST_CAP = 25;

const AXES: { key: CategoryKey; label: string }[] = [
  { key: "genre", label: "Genre" },
  { key: "year", label: "Year" },
  { key: "music_director", label: "Director" },
  { key: "singers", label: "Singers" },
  { key: "movie", label: "Movie" },
];

/** Above this many chips, collapse the tail behind a "+N more" toggle. */
const VALUE_CAP = 14;

function Stars({ n }: { n: number }) {
  return (
    <span className="gd-stars" aria-label={`popularity ${n} of 5`}>
      {"★".repeat(n)}
      {"☆".repeat(5 - n)}
    </span>
  );
}

/**
 * The still-possible values for one clue, as tappable-free chips. Long lists
 * collapse to the first {@link VALUE_CAP} with a "+N more" reveal; year shows a
 * compact range instead of dozens of chips. Click-driven — no hover anywhere,
 * so it works the same on phone and laptop.
 */
function ExpandableChips({ cat, values }: { cat: CategoryKey; values: string[] }) {
  const [expanded, setExpanded] = useState(false);

  if (values.length === 0) {
    return <p className="gd-ax-empty">— nothing ruled in yet</p>;
  }
  if (cat === "year" && values.length > 6) {
    return (
      <div className="gd-ax-values">
        <span className="gd-chip">
          {values[0]}–{values[values.length - 1]} · {values.length} years
        </span>
      </div>
    );
  }

  const overCap = values.length > VALUE_CAP;
  const shown = expanded || !overCap ? values : values.slice(0, VALUE_CAP);
  return (
    <div className="gd-ax-values">
      {shown.map((v) => (
        <span key={v} className="gd-chip">
          {v}
        </span>
      ))}
      {overCap && (
        <button
          type="button"
          className="gd-chip more"
          aria-expanded={expanded}
          onClick={() => setExpanded((e) => !e)}
        >
          {expanded ? "Show less" : `+${values.length - VALUE_CAP} more`}
        </button>
      )}
    </div>
  );
}

export function PossibilitiesModal({
  remaining,
  total,
  onPick,
  disabled = false,
}: PossibilitiesModalProps) {
  const [open, setOpen] = useState(false);
  // Which clue's still-possible values are expanded (accordion: one at a time).
  const [openAxis, setOpenAxis] = useState<CategoryKey | null>(null);

  const remSumm = useMemo(() => summarizePossibilities(remaining), [remaining]);
  const totalSumm = useMemo(() => summarizePossibilities(total), [total]);

  const shortlist = useMemo(() => {
    if (remaining.length === 0 || remaining.length > SHORTLIST_CAP) return null;
    const maxPop = Math.max(0, ...remaining.map((s) => s.popularity ?? 0));
    return [...remaining]
      .sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0))
      .map((s) => ({
        song: s,
        stars: maxPop > 0 ? Math.min(5, Math.max(1, 1 + Math.round(((s.popularity ?? 0) / maxPop) * 4))) : 3,
      }));
  }, [remaining]);

  const pick = (song: CatalogSong) => {
    onPick(song);
    setOpen(false);
  };

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button type="button" className="gd-poss-btn" disabled={disabled}>
          <ListOrdered className="gd-ic" aria-hidden="true" /> View possible गीत
          <span className="gd-pill">{remaining.length} left</span>
        </button>
      </Dialog.Trigger>

      {/* No Dialog.Portal: keeping the overlay/content in-tree under the
          `.vertical-geetdle` wrapper is what scopes the tokens + styles to it
          (a portal to document.body would escape them). position:fixed still
          lifts it above the page. */}
      <Dialog.Overlay className="gd-overlay" />
      <Dialog.Content className="gd-modal" aria-describedby={undefined}>
          <div className="gd-modal-head">
            <Dialog.Title asChild>
              <h3>Still possible</h3>
            </Dialog.Title>
            <span className="gd-modal-count">
              <b>{remaining.length.toLocaleString()}</b> song
              {remaining.length === 1 ? "" : "s"} left
            </span>
          </div>
          <Dialog.Close asChild>
            <button type="button" className="gd-modal-x" aria-label="Close">
              <X className="gd-ic" aria-hidden="true" />
            </button>
          </Dialog.Close>

          {/* Axis tracker — how narrowed each clue is; tap a row to list what's left */}
          <p className="gd-modal-hint">
            <b>Tap a clue</b> to see which values are still in play.
          </p>
          <div className="gd-axis">
            {AXES.map(({ key, label }) => {
              const rem = remSumm.byCategory[key];
              const all = totalSumm.byCategory[key];
              const done = rem.length <= 1;
              const fill = done
                ? 100
                : all.length > 0
                  ? Math.round((1 - rem.length / all.length) * 100)
                  : 0;
              let status: string;
              if (done && rem.length === 1) {
                status = `✓ ${rem[0]}`;
              } else if (key === "year" && rem.length > 1) {
                status = `${rem[0]}–${rem[rem.length - 1]} · ${rem.length} left`;
              } else {
                status = `${rem.length} of ${all.length}`;
              }
              const isOpen = openAxis === key;
              return (
                <div key={key} className="gd-ax-item">
                  <button
                    type="button"
                    className={`gd-ax${done ? " done" : ""}`}
                    aria-expanded={isOpen}
                    onClick={() =>
                      setOpenAxis((cur) => (cur === key ? null : key))
                    }
                  >
                    <span className="gd-lbl">{label}</span>
                    <div className="gd-track">
                      <div className="gd-fill" style={{ width: `${fill}%` }} />
                    </div>
                    <span className="gd-st">{status}</span>
                    <ChevronDown className="gd-ax-chev" aria-hidden="true" />
                  </button>
                  {isOpen && <ExpandableChips cat={key} values={rem} />}
                </div>
              );
            })}
          </div>

          {/* Candidate shortlist — the actual songs, once the field is small */}
          {shortlist ? (
            <>
              <p className="gd-short-lab">
                Shortlist · the actual गीत, popularity-ranked
              </p>
              {shortlist.map(({ song, stars }, i) => (
                <div key={song.id} className="gd-cand">
                  <span className="gd-rank">{String(i + 1).padStart(2, "0")}</span>
                  <div className="gd-meta">
                    <div className="gd-t">
                      {song.song_title} <Stars n={stars} />
                    </div>
                    <div className="gd-d">
                      {song.movie} · {song.year} · {song.music_director} ·{" "}
                      {song.singers}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="gd-pick"
                    onClick={() => pick(song)}
                    disabled={disabled}
                  >
                    Guess
                  </button>
                </div>
              ))}
            </>
          ) : (
            <p className="gd-short-lab" style={{ marginTop: "0.2rem" }}>
              Narrow it under {SHORTLIST_CAP} to see the actual गीत here.
            </p>
          )}
      </Dialog.Content>
    </Dialog.Root>
  );
}
