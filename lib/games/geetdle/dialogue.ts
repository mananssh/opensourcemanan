/**
 * Contextual filmi dialogue — real, iconic Bollywood lines mapped to each game
 * state. Shown under the marquee with a faint attribution. The pick is
 * deterministic (seeded by puzzle # + guess count) so it's stable within a
 * render but varies across puzzles/guesses.
 *
 * NB: romanised Hindi spelling varies by source; these are locked here as the
 * canonical on-screen spelling for Geetdle.
 */

export type DialogueState =
  | "first"
  | "mid"
  | "warm"
  | "win"
  | "clutch"
  | "loss"
  | "gaveup";

export type FilmiLine = { q: string; src: string };

export const DIALOGUE: Record<DialogueState, FilmiLine[]> = {
  first: [
    { q: "Ek baar jo maine commitment kar di, uske baad toh main khud ki bhi nahi sunta.", src: "Wanted · 2009 · Salman Khan" },
    { q: "Picture abhi shuru hui hai, dost.", src: "Geetdle" },
  ],
  mid: [
    { q: "Picture abhi baaki hai mere dost.", src: "Om Shanti Om · 2007 · Shah Rukh Khan" },
    { q: "Bade bade deshon mein aisi chhoti chhoti baatein hoti rehti hain.", src: "DDLJ · 1995 · Shah Rukh Khan" },
    { q: "Don ko pakadna mushkil hi nahi, namumkin hai.", src: "Don · 1978 · Amitabh Bachchan" },
  ],
  warm: [
    { q: "Kisi cheez ko dil se chaaho, toh poori kaaynaat tumhe usse milane mein lag jaati hai.", src: "Om Shanti Om · 2007 · Shah Rukh Khan" },
    { q: "Bas naam hi kaafi hai.", src: "Geetdle" },
  ],
  win: [
    { q: "Mogambo khush hua.", src: "Mr. India · 1987 · Amrish Puri" },
    { q: "All is well.", src: "3 Idiots · 2009 · Aamir Khan" },
  ],
  clutch: [
    { q: "How's the josh? High, sir!", src: "Uri · 2019 · Vicky Kaushal" },
    { q: "Jaa Simran, jee le apni zindagi.", src: "DDLJ · 1995 · Amrish Puri" },
  ],
  loss: [
    { q: "Haar ke jeetne wale ko baazigar kehte hain.", src: "Baazigar · 1993 · Shah Rukh Khan" },
    { q: "Babumoshai, zindagi badi honi chahiye, lambi nahi.", src: "Anand · 1971 · Rajesh Khanna" },
  ],
  gaveup: [
    { q: "Kitne aadmi the?", src: "Sholay · 1975 · Amjad Khan" },
    { q: "Tareekh pe tareekh, tareekh pe tareekh milti gayi.", src: "Damini · 1993 · Sunny Deol" },
  ],
};

/** Deterministic pick for a state, rotated by a seed (e.g. puzzle # + guesses). */
export function pickDialogue(state: DialogueState, seed: number): FilmiLine {
  const lines = DIALOGUE[state];
  const i = ((seed % lines.length) + lines.length) % lines.length;
  return lines[i];
}
