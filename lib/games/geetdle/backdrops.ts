/**
 * Burnt-in marquee backdrops — famous Bollywood stills shown behind the hero,
 * warm-duotoned and feathered into the velvet (see app/globals.css `.gd-art`).
 *
 * The pick is deterministic per puzzle # so everyone sees the same backdrop on
 * the same day. Adding a film is data here, not code: drop the still in
 * `public/games/geetdle/bg/` and add a row.
 *
 * NB: these are studio stills served on a public deploy — clearing them for use
 * is a project-owner decision. The layer is built so a still can be swapped or
 * the whole list trimmed with no code change.
 */

export type Backdrop = { file: string; film: string };

export const BACKDROPS: Backdrop[] = [
  { file: "/games/geetdle/bg/jabwemet.jpg", film: "Jab We Met" },
  { file: "/games/geetdle/bg/sholay.jpg", film: "Sholay" },
  { file: "/games/geetdle/bg/ddlj.png", film: "DDLJ" },
  { file: "/games/geetdle/bg/dilse.jpg", film: "Dil Se · Chaiyya Chaiyya" },
  { file: "/games/geetdle/bg/dilchahtahain.jpg", film: "Dil Chahta Hai" },
  { file: "/games/geetdle/bg/lagaan.jpg", film: "Lagaan" },
  { file: "/games/geetdle/bg/znmd.jpg", film: "Zindagi Na Milegi Dobara" },
];

/** The backdrop for a given puzzle — deterministic, so it's the same all day. */
export function backdropFor(puzzleNumber: number): Backdrop {
  const i = ((puzzleNumber % BACKDROPS.length) + BACKDROPS.length) % BACKDROPS.length;
  return BACKDROPS[i];
}
