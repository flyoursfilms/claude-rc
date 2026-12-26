import { AbsoluteFill, random, useCurrentFrame } from 'remotion';
import { useMemo } from 'react';

const noiseTile = () => {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d')!;
  const img = g.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.floor(random(`grain-${i}`) * 255);
    img.data.set([v, v, v, 255], i);
  }
  g.putImageData(img, 0, 0);
  return c.toDataURL();
};

export const FilmGrade = () => {
  const frame = useCurrentFrame();
  const tile = useMemo(noiseTile, []);
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, #16302c 0%, #7a5a30 62%, #241608 100%)', mixBlendMode: 'soft-light', opacity: 0.55 }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 78% 62% at 50% 48%, transparent 45%, rgba(0,0,0,0.78) 100%)' }} />
      <AbsoluteFill
        style={{
          backgroundImage: `url(${tile})`,
          backgroundPosition: `${Math.floor(random(`gx${frame}`) * 256)}px ${Math.floor(random(`gy${frame}`) * 256)}px`,
          mixBlendMode: 'overlay', opacity: 0.11,
        }}
      />
    </AbsoluteFill>
  );
};
