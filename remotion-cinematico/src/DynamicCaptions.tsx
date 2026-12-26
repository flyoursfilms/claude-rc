import { useMemo } from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CREAM, FONT, INK, LIME } from './theme';

export type Word = {
  word: string;
  start: number;
  end: number;
  highlight?: 'lime' | 'white';
  note?: string; // referência ou nota curta, mostrada abaixo da frase
  break?: boolean; // força o começo de um novo bloco
};

type Block = { words: Word[]; start: number; end: number; note?: string };

const MAX_WORDS = 3;

export const toBlocks = (words: Word[]): Block[] => {
  const groups: Word[][] = [];
  words.forEach((w) => {
    const current = groups[groups.length - 1];
    const prev = current?.[current.length - 1];
    const fresh = !prev || w.break || current.length >= MAX_WORDS || /[.!?:]["”]?$/.test(prev.word) || w.start - prev.end > 0.45;
    if (fresh) groups.push([w]);
    else current.push(w);
  });
  return groups.map((group, i) => ({
    words: group,
    start: group[0].start,
    // o bloco fica na tela até o próximo entrar, com no máximo 0,8 s de sobra
    end: Math.min(groups[i + 1]?.[0].start ?? Infinity, group[group.length - 1].end + 0.8),
    note: group.find((w) => w.note)?.note,
  }));
};

export const DynamicCaptions = ({ words, top = 520 }: { words: Word[]; top?: number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const blocks = useMemo(() => toBlocks(words), [words]);
  const index = blocks.findIndex((b) => t >= b.start && t < b.end);
  if (index < 0) return null;
  const block = blocks[index];
  const enter = (at: number) => spring({ frame: frame - Math.floor(at * fps), fps, config: { damping: 13, stiffness: 170, mass: 0.6 } });

  return (
    <div style={{ position: 'absolute', top, left: 60, right: 60, transform: 'translateY(-50%)', textAlign: 'center', fontFamily: FONT }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', columnGap: 22, rowGap: 18 }}>
        {block.words.map((w, i) => {
          const p = enter(w.start - 0.05);
          const tilt = (i + index) % 2 ? 2 : -2;
          const badge = w.highlight !== undefined;
          return (
            <span
              key={`${w.start}-${w.word}`}
              style={{
                display: 'inline-block', fontWeight: 900, fontSize: badge ? 96 : 84, lineHeight: 1.05,
                color: badge ? INK : CREAM,
                background: badge ? (w.highlight === 'lime' ? LIME : '#FFFFFF') : 'transparent',
                padding: badge ? '6px 30px 12px' : 0, borderRadius: 28,
                boxShadow: badge ? '0 18px 36px rgba(0,0,0,0.45)' : 'none',
                textShadow: badge ? 'none' : '0 6px 24px rgba(0,0,0,0.85)',
                opacity: Math.min(1, p * 1.6),
                transform: `translateY(${(1 - p) * 46}px) scale(${0.7 + 0.3 * p}) rotate(${badge ? tilt : 0}deg)`,
              }}
            >
              {w.word}
            </span>
          );
        })}
      </div>
      {block.note ? (
        <div style={{ marginTop: 26, fontSize: 38, fontWeight: 600, color: CREAM, opacity: 0.7 * enter(block.start + 0.15), textShadow: '0 4px 14px rgba(0,0,0,0.9)' }}>
          {block.note}
        </div>
      ) : null}
    </div>
  );
};
