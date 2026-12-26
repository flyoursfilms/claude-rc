import { AbsoluteFill } from 'remotion';

export const LightBeam = ({ x, time }: { x: number; time: number }) => {
  const pulse = 0.72 + 0.14 * Math.sin(time * 1.7) + 0.06 * Math.sin(time * 4.3);
  const sway = 1.6 * Math.sin(time * 0.45);
  return (
    <AbsoluteFill style={{ mixBlendMode: 'screen', opacity: pulse }}>
      {[{ w: 620, blur: 60, a: 0.3 }, { w: 300, blur: 30, a: 0.32 }, { w: 90, blur: 16, a: 0.28 }].map((b, i) => (
        <div
          key={b.w}
          style={{
            position: 'absolute', left: x - b.w / 2, top: -200, width: b.w, height: 1900,
            background: `linear-gradient(180deg, rgba(255,226,170,${b.a}) 0%, rgba(255,205,130,${b.a * 0.7}) 55%, rgba(255,190,110,0) 100%)`,
            clipPath: 'polygon(38% 0, 62% 0, 100% 100%, 0 100%)',
            filter: `blur(${b.blur}px)`,
            transformOrigin: '50% 0',
            transform: `rotate(${sway * (1 + i * 0.3)}deg)`,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};
