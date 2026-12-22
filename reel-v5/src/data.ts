// Transcript of the sermon audio, with word start times in seconds.
// Words wrapped in *asterisks* get the accent (orange); ~tildes~ get an animated strike-through.
export type PhraseStyle = "normal" | "hero" | "quote";

export type Phrase = {
  text: string;
  times: number[];
  style?: PhraseStyle;
  /** Full-screen flash colour for hero phrases */
  bg?: "orange" | "lime";
  /** Illustration name, key of ICON_MAP in icons.tsx */
  icon?: string;
  /** Optional photo (file in public/photos/) taken from the source video; replaces the illustration with a framed human shot */
  photo?: string;
  /** CSS object-position of the photo crop, e.g. "50% 20%" */
  photoPos?: string;
  /** width/height of the photo frame (default 1 = square; use ~1.8 for wide b-roll crops) */
  photoAspect?: number;
};

export const BRAND = {
  olive: "#39432A",
  oliveDeep: "#2B331F",
  lime: "#DDFF00",
  limeMuted: "#9DB01C",
  cream: "#F3F6E4",
  orange: "#FF7A1F",
  orangeDeep: "#E5560A",
};

export { PHRASES, OUTRO_START, COVER } from "./content";

export type Word = { text: string; start: number; accent: boolean; strike: boolean };

// Splits a phrase into words, carrying *accent* / ~strike~ markers across multi-word spans.
export const parseWords = (p: Phrase): Word[] => {
  const raw = p.text.split(" ");
  let inAccent = false;
  let inStrike = false;
  const words = raw.map((tok, i) => {
    let t = tok;
    if (t.startsWith("*")) inAccent = true;
    if (t.startsWith("~")) inStrike = true;
    const accent = inAccent;
    const strike = inStrike;
    if (/\*[,.]?$/.test(t)) inAccent = false;
    if (t.endsWith("~")) inStrike = false;
    t = t.replace(/[*~]/g, "");
    return { text: t, start: p.times[i] ?? p.times[p.times.length - 1], accent, strike };
  });
  if (raw.length !== p.times.length) {
    throw new Error(`Word/time mismatch in "${p.text}": ${raw.length} vs ${p.times.length}`);
  }
  return words;
};
