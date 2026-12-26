import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT, INK, LIME } from '../theme';

// livrinho do guia: pequeno no canto e grande quando a narração fala dele
export const BookMockup = ({ cover }: { cover: string }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < 11.6 || t > 75) return null;
  const enter = spring({ frame: frame - 11.6 * fps, fps, config: { damping: 13 } });
  const grow = spring({ frame: frame - 69.9 * fps, fps, config: { damping: 15, mass: 0.9 } });
  const leave = interpolate(t, [74.6, 75], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const h = interpolate(grow, [0, 1], [196, 700]);
  const w = h * 0.64;
  const x = interpolate(grow, [0, 1], [955, 540]);
  const y = interpolate(grow, [0, 1], [760, 1080]) + Math.sin(t * 2.1) * 8;
  const turn = -16 + 11 * Math.sin(t * 1.3);
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, perspective: 1400, opacity: leave, transform: `scale(${enter})` }}>
      <div style={{ width: '100%', height: '100%', transform: `rotateY(${turn}deg) rotateZ(${2 * Math.sin(t * 1.9)}deg)`, boxShadow: `${h * 0.04}px ${h * 0.06}px ${h * 0.08}px rgba(0,0,0,0.6)`, borderRight: `${Math.max(4, h * 0.022)}px solid #e9e1cd`, borderRadius: 6, overflow: 'hidden' }}>
        <Img src={staticFile(cover)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(0,0,0,0.35), rgba(255,255,255,0.18) 6%, transparent 14%)' }} />
      </div>
      {grow > 0.6 ? (
        <div style={{ position: 'absolute', top: h + 28, left: '50%', transform: 'translateX(-50%) rotate(-1.5deg)', background: LIME, color: INK, fontFamily: FONT, fontWeight: 800, fontSize: 46, padding: '10px 28px', borderRadius: 999, whiteSpace: 'nowrap' }}>guia na bio</div>
      ) : null}
    </div>
  );
};
