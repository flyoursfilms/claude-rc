// Transcript of the sermon audio, with word start times in seconds.
// Words wrapped in *asterisks* get the accent (orange); ~tildes~ get an animated strike-through.
export type PhraseStyle = "normal" | "hero" | "quote";

export type Phrase = {
  text: string;
  times: number[];
  style?: PhraseStyle;
  /** Full-screen flash colour for hero phrases */
  bg?: "orange" | "lime";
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

export const OUTRO_START = 55.3;

export const PHRASES: Phrase[] = [
  { text: "Você é *mau,*", times: [0.0, 0.36, 0.52] },
  { text: "você não *presta.*", times: [0.94, 1.2, 1.4] },
  { text: "Porque se usar a *palavra*", times: [1.82, 2.34, 2.54, 2.82, 3.1] },
  { text: "*pecador*", times: [3.3], style: "hero", bg: "orange" },
  { text: "tá muito *light*", times: [4.24, 4.42, 4.66] },
  { text: "O que a *Bíblia* quer dizer", times: [5.1, 5.76, 5.88, 6.0, 6.32, 6.54] },
  { text: "com o *pecador*", times: [6.84, 7.06, 7.2] },
  { text: "É que você é *mau*", times: [7.76, 8.2, 8.32, 8.66, 8.94] },
  { text: "Você não só é *mau*", times: [9.66, 10.42, 11.04, 11.42, 11.58] },
  { text: "Você não tem", times: [12.04, 12.58, 12.86] },
  { text: "*possibilidade* nenhuma", times: [13.08, 14.14] },
  { text: "De por si *mesmo*", times: [14.84, 15.44, 15.66, 16.04] },
  { text: "se tornar *bom*", times: [16.64, 17.2, 17.58] },
  { text: "Porque a *única* bondade", times: [18.24, 18.82, 18.94, 19.2] },
  { text: "que existe", times: [20.02, 20.22] },
  { text: "é *Deus*", times: [20.7, 21.28], style: "hero", bg: "lime" },
  { text: "E você não", times: [21.86, 22.28, 22.76] },
  { text: "consegue *sozinho*", times: [23.3, 23.9] },
  { text: "se voltar pra *Deus*", times: [24.68, 25.2, 25.52, 25.78] },
  { text: "Mas além de não conseguir", times: [26.2, 26.72, 27.1, 27.24, 27.38] },
  { text: "ser *bom*", times: [27.86, 28.24] },
  { text: "Tem uma coisa *pior*", times: [28.68, 29.14, 29.28, 29.56] },
  { text: "Você é *iludido*", times: [30.34, 30.78, 30.96] },
  { text: "Você não *acredita*", times: [31.64, 32.22, 32.74] },
  { text: "nisso que eu tô *falando*", times: [33.64, 34.08, 34.22, 34.34, 34.42] },
  {
    text: "E tem uma coisa *pior* do que isso",
    times: [34.94, 35.24, 35.36, 35.5, 35.78, 36.12, 36.34, 36.52],
  },
  { text: "Você é *religioso*", times: [36.84, 37.38, 37.54], style: "hero", bg: "orange" },
  { text: "Você usa *versículos*", times: [38.28, 38.84, 39.1] },
  { text: "pra se *safar*", times: [40.06, 40.68, 41.06] },
  { text: "e *fugir*", times: [42.16, 42.48] },
  { text: "Desta *verdade* que diz", times: [43.26, 43.8, 44.26, 44.72] },
  { text: "que *você* está", times: [45.18, 45.66, 45.98] },
  { text: "*condenado*", times: [46.3], style: "hero", bg: "orange" },
  { text: "A *Bíblia*", times: [47.26, 47.72] },
  { text: "deixa *clara*", times: [48.42, 48.88] },
  { text: "Todos *pecaram*", times: [49.5, 49.96] },
  { text: "e são *destituídos*", times: [51.2, 51.46, 51.88], style: "hero", bg: "orange" },
  { text: "Da *glória* de *Deus*", times: [53.16, 53.42, 53.82, 54.0] },
];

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
