import { loadFont } from '@remotion/fonts';
import { staticFile } from 'remotion';

export const FONT = 'Inter Tight';
export const LIME = '#CCFF00';
export const CREAM = '#F6EEDA';
export const INK = '#0E120A';

['600', '800', '900'].forEach((weight) => {
  loadFont({ family: FONT, weight, url: staticFile(`fonts/inter-tight-latin-${weight}-normal.woff2`) });
});
