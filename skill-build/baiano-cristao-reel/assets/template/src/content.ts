// ============================================================================
// CONTENT: the only file that changes between videos.
// Everything else (look, motion, sound effects, palette) is the approved format.
// ============================================================================
import type { Phrase } from "./data";

/** Seconds at which the branded outro starts: audio length + ~0.4s. Total video = this + 3.5s. */
export const OUTRO_START = 55.3;

/** Text of the Reels cover (src/Cover.tsx). */
export const COVER = {
  stamp: "REPROVADO",
  line1: "VOCÊ",
  line2: "NÃO PRESTA?",
  sub: "A Bíblia explica",
  subAccent: "por quê",
  cta: "ASSISTA ATÉ O FINAL ▶",
};

/**
 * One entry per on-screen phrase (aim for <= 2 s each).
 *  - text: *word* = orange accent, ~word~ = animated strike-through. One time per word (seconds, from the transcript).
 *  - icon: name from ICON_MAP in icons.tsx (see references/icones.md).
 *  - style: "hero" = full-screen colour flash with giant text (use for 4-6 punch words per video).
 *  - bg: hero flash colour, "orange" (default) or "lime".
 */
export const PHRASES: Phrase[] = [
  { text: "Você é *mau,*", times: [0.0, 0.36, 0.52], icon: "Storm" },
  { text: "você não *presta.*", times: [0.94, 1.2, 1.4], icon: "Stamp" },
  { text: "Porque se usar a *palavra*", times: [1.82, 2.34, 2.54, 2.82, 3.1], icon: "Bubble" },
  { text: "*pecador*", times: [3.3], icon: "Apple", style: "hero", bg: "orange" },
  { text: "tá muito *light*", times: [4.24, 4.42, 4.66], icon: "Feather" },
  { text: "O que a *Bíblia* quer dizer", times: [5.1, 5.76, 5.88, 6.0, 6.32, 6.54], icon: "OpenBook" },
  { text: "com o *pecador*", times: [6.84, 7.06, 7.2], icon: "Magnifier" },
  { text: "É que você é *mau*", times: [7.76, 8.2, 8.32, 8.66, 8.94], icon: "DripHeart" },
  { text: "Você não só é *mau*", times: [9.66, 10.42, 11.04, 11.42, 11.58], icon: "Target" },
  { text: "Você não tem", times: [12.04, 12.58, 12.86], icon: "Empty" },
  { text: "*possibilidade* nenhuma", times: [13.08, 14.14], icon: "Padlock" },
  { text: "De por si *mesmo*", times: [14.84, 15.44, 15.66, 16.04], icon: "SelfLoop" },
  { text: "se tornar *bom*", times: [16.64, 17.2, 17.58], icon: "Stairs" },
  { text: "Porque a *única* bondade", times: [18.24, 18.82, 18.94, 19.2], icon: "OneStar" },
  { text: "que existe", times: [20.02, 20.22], icon: "Sunrise" },
  { text: "é *Deus*", times: [20.7, 21.28], icon: "CrossRays", style: "hero", bg: "lime" },
  { text: "E você não", times: [21.86, 22.28, 22.76], icon: "NoEntry" },
  { text: "consegue *sozinho*", times: [23.3, 23.9], icon: "Lonely" },
  { text: "se voltar pra *Deus*", times: [24.68, 25.2, 25.52, 25.78], icon: "UTurn" },
  { text: "Mas além de não conseguir", times: [26.2, 26.72, 27.1, 27.24, 27.38], icon: "Dumbbell" },
  { text: "ser *bom*", times: [27.86, 28.24], icon: "Halo" },
  { text: "Tem uma coisa *pior*", times: [28.68, 29.14, 29.28, 29.56], icon: "Warning" },
  { text: "Você é *iludido*", times: [30.34, 30.78, 30.96], icon: "Blindfold" },
  { text: "Você não *acredita*", times: [31.64, 32.22, 32.74], icon: "Questions" },
  { text: "nisso que eu tô *falando*", times: [33.64, 34.08, 34.22, 34.34, 34.42], icon: "Megaphone" },
  { text: "E tem uma coisa *pior* do que isso", times: [34.94, 35.24, 35.36, 35.5, 35.78, 36.12, 36.34, 36.52], icon: "Chevrons" },
  { text: "Você é *religioso*", times: [36.84, 37.38, 37.54], icon: "Church", style: "hero", bg: "orange" },
  { text: "Você usa *versículos*", times: [38.28, 38.84, 39.1], icon: "Verses" },
  { text: "pra se *safar*", times: [40.06, 40.68, 41.06], icon: "Shield" },
  { text: "e *fugir*", times: [42.16, 42.48], icon: "Runner" },
  { text: "Desta *verdade* que diz", times: [43.26, 43.8, 44.26, 44.72], icon: "Bulb" },
  { text: "que *você* está", times: [45.18, 45.66, 45.98], icon: "PointDown" },
  { text: "*condenado*", times: [46.3], icon: "Gavel", style: "hero", bg: "orange" },
  { text: "A *Bíblia*", times: [47.26, 47.72], icon: "ClosedBook" },
  { text: "deixa *clara*", times: [48.42, 48.88], icon: "Glasses" },
  { text: "Todos *pecaram*", times: [49.5, 49.96], icon: "Crowd" },
  { text: "e são *destituídos*", times: [51.2, 51.46, 51.88], icon: "FallingCrown", style: "hero", bg: "orange" },
  { text: "Da *glória* de *Deus*", times: [53.16, 53.42, 53.82, 54.0], icon: "Glory" },
];
