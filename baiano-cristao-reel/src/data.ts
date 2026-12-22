// Transcript of the sermon audio, with word start times in seconds.
// Words wrapped in *asterisks* get the lime accent; ~tildes~ get an animated strike-through.
export type PhraseStyle = "normal" | "hero" | "quote";

export type Phrase = {
  text: string;
  times: number[];
  style?: PhraseStyle;
};

export const BRAND = {
  olive: "#39432A",
  oliveDeep: "#2B331F",
  lime: "#DDFF00",
  limeMuted: "#9DB01C",
  cream: "#F3F6E4",
};

export const OUTRO_START = 57.4;

export const PHRASES: Phrase[] = [
  {
    text: "*Jesus* não quer o seu resultado antes de ter *você.*",
    times: [0, 0.4, 0.64, 0.86, 0.94, 1.02, 1.46, 1.76, 1.9, 2.04],
  },
  { text: "E se for perder *você,*", times: [3.16, 3.58, 3.7, 3.88, 4.16] },
  { text: "Ele *abandona* os resultados.", times: [5.38, 5.8, 6.14, 6.22] },
  {
    text: "Porque a obra é de *Deus,* não é sua.",
    times: [7.66, 7.92, 8.02, 8.2, 8.36, 8.42, 8.58, 8.66, 8.74],
  },
  {
    text: "Não pense você que Ele quer o que você *faz.*",
    times: [10.48, 10.68, 10.94, 12.46, 12.86, 12.96, 13.16, 13.22, 13.34, 13.52],
  },
  { text: "Ele quer *você.*", times: [14.7, 15.12, 15.24], style: "hero" },
  {
    text: "Ele não quer o que a gente faz.",
    times: [17.78, 18.2, 18.36, 18.5, 18.58, 18.64, 18.72, 18.78],
  },
  {
    text: "*Jesus* estabiliza o nosso *coração.*",
    times: [19.36, 19.7, 20.68, 20.84, 20.94],
  },
  { text: "Venha *comigo.*", times: [21.62, 21.85], style: "quote" },
  {
    text: "O *segredo* não é ficar sozinho no deserto.",
    times: [22.52, 22.68, 23.1, 23.22, 23.32, 23.52, 24.14, 24.42],
  },
  {
    text: "É com *quem* a gente fica.",
    times: [24.98, 25.08, 25.14, 25.32, 25.42, 25.5],
  },
  {
    text: "O *segredo* não é se choramos,",
    times: [26.96, 27.38, 27.8, 27.92, 28.78, 29.26],
  },
  { text: "mas pra *quem* choramos.", times: [29.8, 29.92, 30.08, 30.22] },
  {
    text: "O *segredo* não é orar,",
    times: [31.18, 31.66, 32.08, 32.24, 32.36],
  },
  { text: "mas pra *quem* oramos.", times: [32.7, 32.84, 33.02, 33.16] },
  {
    text: "Ele fala: Venha *comigo.*",
    times: [34.24, 34.38, 34.76, 34.9],
    style: "quote",
  },
  {
    text: "O *convite* de *Jesus* é *pessoal.*",
    times: [36.2, 36.3, 36.6, 36.76, 36.96, 37.12],
  },
  {
    text: "O convite de Jesus não é ~evangélico.~",
    times: [38.58, 38.7, 39.06, 39.2, 39.36, 39.5, 39.56],
  },
  {
    text: "O convite de Jesus não é ~religioso.~",
    times: [41.06, 41.2, 41.54, 41.7, 41.96, 42.16, 42.26],
  },
  {
    text: "Jesus é *maravilhoso.*",
    times: [43.7, 44.18, 44.36],
    style: "hero",
  },
  {
    text: "Ele não olha pra nós e vê missão na África,",
    times: [45.76, 46.0, 46.14, 46.28, 46.42, 46.64, 46.92, 47.18, 48.12, 48.3],
  },
  {
    text: "apesar de esperar de nós isso.",
    times: [48.76, 49.08, 49.42, 50.26, 50.58, 50.84],
  },
  {
    text: "Como *filhos* que trabalham com Ele.",
    times: [51.5, 51.98, 52.42, 52.56, 52.98, 53.14],
  },
  {
    text: "Mas Ele quer *a gente* antes de ter qualquer coisa da gente.",
    times: [53.9, 54.12, 54.26, 54.6, 54.76, 55.0, 55.24, 55.44, 55.68, 55.92, 56.26, 56.42],
  },
];

export type Word = { text: string; start: number; accent: boolean; strike: boolean };

// Splits a phrase into words, carrying *accent* / ~strike~ markers across multi-word spans.
export const parseWords = (p: Phrase): Word[] => {
  const raw = p.text.split(" ");
  let inAccent = false;
  let inStrike = false;
  const words = raw.map((tok, i) => {
    let t = tok;
    const openA = t.startsWith("*");
    const openS = t.startsWith("~");
    if (openA) inAccent = true;
    if (openS) inStrike = true;
    const accent = inAccent;
    const strike = inStrike;
    if (t.endsWith("*") || t.endsWith("*,") || t.endsWith("*.")) inAccent = false;
    if (t.endsWith("~")) inStrike = false;
    t = t.replace(/[*~]/g, "");
    return { text: t, start: p.times[i] ?? p.times[p.times.length - 1], accent, strike };
  });
  if (raw.length !== p.times.length) {
    throw new Error(`Word/time mismatch in "${p.text}": ${raw.length} vs ${p.times.length}`);
  }
  return words;
};
