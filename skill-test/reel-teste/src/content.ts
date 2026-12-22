// ============================================================================
// CONTENT: o único arquivo que muda entre vídeos (RASCUNHO gerado por draft_phrases.py: revise!).
// ============================================================================
import type { Phrase } from "./data";

/** Segundos em que começa o encerramento: duração do áudio + ~0,4 s. Vídeo total = isto + 3,5 s. */
export const OUTRO_START = 55.3;

/** Texto da capa do Reels (src/Cover.tsx). TODO: reescrever com um gancho curto. */
export const COVER = {
  stamp: "REPROVADO",
  line1: "VOCÊ",
  line2: "NÃO PRESTA?",
  sub: "A Bíblia explica",
  subAccent: "por quê",
  cta: "ASSISTA ATÉ O FINAL ▶",
};

/** Uma entrada por frase na tela. *palavra* = destaque laranja, ~palavra~ = riscada. style: "hero" = cartão de impacto (4-6 por vídeo), bg: "orange" | "lime". */
export const PHRASES: Phrase[] = [
  { text: "Você é mau,", times: [0.00, 0.36, 0.52], icon: "Storm" },
  { text: "você não *presta*", times: [0.94, 1.20, 1.40], icon: "Bubble" },
  { text: "Porque se usar", times: [1.82, 2.34, 2.54], icon: "Target" },
  { text: "a palavra *pecador,*", times: [2.82, 3.10, 3.30], icon: "OpenBook" },
  { text: "tá muito *light*", times: [4.24, 4.42, 4.66], icon: "Sunrise" },
  { text: "O que a *bíblia* quer", times: [5.10, 5.76, 5.88, 6.00, 6.32], icon: "Bulb" },
  { text: "dizer com o *pecador*", times: [6.54, 6.84, 7.06, 7.20], icon: "Apple" },
  { text: "É que você é mau", times: [7.76, 8.20, 8.32, 8.66, 8.94], icon: "Storm" },
  { text: "Você não só é mau", times: [9.66, 10.42, 11.04, 11.42, 11.58], icon: "Megaphone" },
  { text: "Você não tem", times: [12.04, 12.58, 12.86], icon: "Shield" },
  { text: "*possibilidade* nenhuma", times: [13.08, 14.14], icon: "OneStar" },
  { text: "De por si mesmo", times: [14.84, 15.44, 15.66, 16.04], icon: "Questions" },
  { text: "se *tornar* bom", times: [16.64, 17.20, 17.58], icon: "Chevrons" },
  { text: "Porque a única *bondade*", times: [18.24, 18.82, 18.94, 19.20], icon: "Halo" },
  { text: "que *existe* é Deus", times: [20.02, 20.22, 20.70, 21.28], icon: "Glory" },
  { text: "E você não *consegue* sozinho", times: [21.86, 22.28, 22.76, 23.30, 23.90], icon: "Lonely" },
  { text: "se *voltar* pra Deus", times: [24.68, 25.20, 25.52, 25.78], icon: "UTurn" },
  { text: "Mas além de não", times: [26.20, 26.72, 27.10, 27.24], icon: "Feather" },
  { text: "*conseguir* ser bom", times: [27.38, 27.86, 28.24], icon: "Verses" },
  { text: "Tem uma *coisa* pior", times: [28.68, 29.14, 29.28, 29.56], icon: "Warning" },
  { text: "Você é *iludido*", times: [30.34, 30.78, 30.96], icon: "Magnifier" },
  { text: "Você não *acredita* nisso", times: [31.64, 32.22, 32.74, 33.64], icon: "Blindfold" },
  { text: "que eu tô *falando*", times: [34.08, 34.22, 34.34, 34.42], icon: "Megaphone" },
  { text: "E tem uma *coisa*", times: [34.94, 35.24, 35.36, 35.50], icon: "Bubble" },
  { text: "pior do que isso", times: [35.78, 36.12, 36.34, 36.52], icon: "Warning" },
  { text: "Você é *religioso*", times: [36.84, 37.38, 37.54], icon: "Target" },
  { text: "Você usa *versículos* pra", times: [38.28, 38.84, 39.10, 40.06], icon: "OpenBook" },
  { text: "se safar e *fugir*", times: [40.68, 41.06, 42.16, 42.48], icon: "Runner" },
  { text: "Desta *verdade* que diz", times: [43.26, 43.80, 44.26, 44.72], icon: "Bulb" },
  { text: "que você está *condenado*", times: [45.18, 45.66, 45.98, 46.30], icon: "Gavel" },
  { text: "A *bíblia* deixa clara", times: [47.26, 47.72, 48.42, 48.88], icon: "OpenBook" },
  { text: "Todos *pecaram* e", times: [49.50, 49.96, 51.20], icon: "Crowd" },
  { text: "são *destituídos*", times: [51.46, 51.88], icon: "Sunrise" },
  { text: "Da *glória* de Deus", times: [53.16, 53.42, 53.82, 54.00], icon: "Glory" },
];
