import { useEffect, useRef } from 'react';
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from 'remotion';

type Kind = 'dust' | 'ember';
type Props = { dust?: number; embers?: number; beamX?: number };

// posição calculada direto do tempo: cada quadro sai igual em qualquer ordem de render
const particle = (kind: Kind, i: number, t: number) => {
  const r = (k: string) => random(`${kind}-${i}-${k}`);
  const depth = 0.3 + 0.7 * r('z');
  if (kind === 'dust') {
    const x = r('x') * 1080 + Math.sin(t * (0.25 + r('f') * 0.4) + r('p') * 6.3) * 45 * depth;
    const y = (((r('y') * 1920 + t * (6 + 16 * r('v')) * depth) % 1920) + 1920) % 1920;
    return { x, y, size: 1 + 3.4 * depth * r('s'), alpha: 0.25 + 0.5 * depth, depth };
  }
  const life = 3.2 + 3 * r('l');
  const age = (t + r('o') * life) % life;
  const p = age / life;
  // brasa: empuxo para cima que perde força, com turbulência lateral crescente
  const y = 1900 - (260 + 320 * r('v')) * age * depth + 16 * age * age;
  const x = r('x') * 1080 + Math.sin(age * (1.4 + 2 * r('f')) + r('p') * 6.3) * (14 + 60 * p);
  return { x, y, size: (1.6 + 3.8 * r('s')) * depth * (1 - 0.6 * p), alpha: Math.sin(Math.PI * p) * (0.7 + 0.3 * Math.sin(t * 17 + i)), depth };
};

export const DustParticles = ({ dust = 130, embers = 46, beamX = 540 }: Props) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  useEffect(() => {
    const g = ref.current!.getContext('2d')!;
    const t = frame / fps;
    g.clearRect(0, 0, width, height);
    g.globalCompositeOperation = 'lighter';
    const draw = (kind: Kind, i: number) => {
      const q = particle(kind, i, t);
      // a poeira acende quando passa dentro do feixe de luz
      const lit = kind === 'dust' ? Math.exp(-(((q.x - beamX) / (80 + q.y * 0.16)) ** 2)) : 1;
      const a = Math.max(0, q.alpha * (kind === 'dust' ? 0.18 + 0.82 * lit : 1));
      const rgb = kind === 'dust' ? '255,228,180' : '255,140,45';
      const radius = q.size * (kind === 'ember' ? 4 : 2.4);
      const grad = g.createRadialGradient(q.x, q.y, 0, q.x, q.y, radius);
      grad.addColorStop(0, `rgba(${rgb},${a})`);
      grad.addColorStop(0.3, `rgba(${rgb},${a * 0.5})`);
      grad.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = grad;
      g.fillRect(q.x - radius, q.y - radius, radius * 2, radius * 2);
    };
    for (let i = 0; i < dust; i += 1) draw('dust', i);
    for (let i = 0; i < embers; i += 1) draw('ember', i);
  }, [frame, fps, width, height, dust, embers, beamX]);

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <canvas ref={ref} width={width} height={height} />
    </AbsoluteFill>
  );
};
