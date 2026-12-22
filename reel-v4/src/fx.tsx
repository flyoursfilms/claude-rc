// Background motion layer that switches to a different effect every second,
// per-second pop-ups on the screen edges, and the overlay transitions on phrase boundaries.
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { BRAND } from "./data";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type BeatProps = { p: number; f: number; c: string; word: string; energy: number };

const Rings: React.FC<BeatProps> = ({ p, c }) => (
  <svg width="1080" height="1920" style={{ position: "absolute" }}>
    {[0, 1, 2, 3].map((i) => {
      const r = ((p + i / 4) % 1) * 1100;
      return <circle key={i} cx={540} cy={860} r={r} fill="none" stroke={c} strokeWidth={5} opacity={0.3 * (1 - r / 1100)} />;
    })}
  </svg>
);

const Stripes: React.FC<BeatProps> = ({ p, c }) => (
  <AbsoluteFill
    style={{
      background: `repeating-linear-gradient(-35deg, ${c}1c 0px, ${c}1c 40px, transparent 40px, transparent 120px)`,
      backgroundPosition: `${p * 480}px 0px`,
    }}
  />
);

const Marquee: React.FC<BeatProps> = ({ p, c, word }) => (
  <AbsoluteFill style={{ justifyContent: "center", overflow: "hidden" }}>
    {[-1, 1].map((dir, row) => (
      <div
        key={row}
        style={{
          whiteSpace: "nowrap",
          fontFamily: "Inter Tight",
          fontWeight: 900,
          fontSize: 300,
          letterSpacing: "-0.05em",
          lineHeight: 1,
          color: "transparent",
          WebkitTextStroke: `3px ${c}`,
          opacity: 0.22,
          textTransform: "uppercase",
          translate: `${dir * (p * 700) - (dir > 0 ? 1400 : 200)}px ${row === 0 ? -520 : 620}px`,
        }}
      >
        {`${word} • ${word} • ${word} • ${word} •`}
      </div>
    ))}
  </AbsoluteFill>
);

const Burst: React.FC<BeatProps> = ({ p, c }) => (
  <svg width="1080" height="1920" style={{ position: "absolute" }}>
    {new Array(28).fill(0).map((_, i) => {
      const a = (i / 28) * Math.PI * 2 + i;
      const r = 120 + Easing.bezier(0.16, 1, 0.3, 1)(p) * (500 + (i % 5) * 80);
      return <circle key={i} cx={540 + Math.cos(a) * r} cy={860 + Math.sin(a) * r} r={6 + (i % 3) * 3} fill={c} opacity={0.42 * (1 - p)} />;
    })}
  </svg>
);

const Crosshair: React.FC<BeatProps> = ({ p, c }) => (
  <svg width="1080" height="1920" style={{ position: "absolute" }}>
    <g style={{ transformOrigin: "540px 860px", rotate: `${p * 90}deg` }}>
      <circle cx={540} cy={860} r={460} fill="none" stroke={c} strokeWidth={3} strokeDasharray="14 22" opacity={0.3} />
      <circle cx={540} cy={860} r={380} fill="none" stroke={c} strokeWidth={2} opacity={0.15} />
    </g>
    <line x1={540} y1={300} x2={540} y2={1420} stroke={c} strokeWidth={2} opacity={0.15} />
    <line x1={60} y1={860} x2={1020} y2={860} stroke={c} strokeWidth={2} opacity={0.15} />
  </svg>
);

const DotGrid: React.FC<BeatProps> = ({ p, c }) => (
  <svg width="1080" height="1920" style={{ position: "absolute" }}>
    {new Array(11 * 18).fill(0).map((_, i) => {
      const x = (i % 11) * 100 + 40;
      const y = Math.floor(i / 11) * 110 + 20;
      const d = Math.hypot(x - 540, y - 860) / 900;
      const s = Math.max(0, Math.sin((p - d) * Math.PI * 2));
      return <circle key={i} cx={x} cy={y} r={2 + s * 7} fill={c} opacity={0.14 + s * 0.3} />;
    })}
  </svg>
);

const GloryRays: React.FC<BeatProps> = ({ p, c }) => (
  <AbsoluteFill
    style={{
      background: `repeating-conic-gradient(from ${p * 40}deg at 50% 45%, ${c}26 0deg 7deg, transparent 7deg 18deg)`,
      maskImage: "radial-gradient(circle at 50% 45%, black 0%, transparent 70%)",
    }}
  />
);

const FloatingCrosses: React.FC<BeatProps> = ({ p, c }) => (
  <svg width="1080" height="1920" style={{ position: "absolute" }}>
    {new Array(14).fill(0).map((_, i) => {
      const x = ((i * 337) % 1000) + 40;
      const y = 1700 - ((p * 500 + i * 140) % 1500);
      const s = 0.6 + (i % 3) * 0.4;
      return (
        <g key={i} transform={`translate(${x} ${y}) scale(${s}) rotate(${p * 60 + i * 20})`} opacity={0.3}>
          <rect x={-4} y={-22} width={8} height={44} rx={3} fill={c} />
          <rect x={-15} y={-12} width={30} height={8} rx={3} fill={c} />
        </g>
      );
    })}
  </svg>
);

const EFFECTS = [Rings, Marquee, Burst, Stripes, Crosshair, GloryRays, DotGrid, FloatingCrosses];
// Shuffled order so consecutive seconds never repeat the same family
const ORDER = [0, 1, 2, 5, 3, 6, 4, 7, 1, 5, 2, 0, 6, 3, 7, 4];

export const BeatLayer: React.FC<{ t: number; frame: number; c: string; word: string; energy: number }> = ({
  t,
  frame,
  c,
  word,
  energy,
}) => {
  const sec = Math.floor(t);
  const p = t - sec;
  const Effect = EFFECTS[ORDER[sec % ORDER.length]];
  const fade = interpolate(p, [0, 0.12, 0.88, 1], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <Effect p={p} f={frame} c={c} word={word} energy={energy} />
    </AbsoluteFill>
  );
};

// ---------- A fresh set of pop-ups on the screen edges every second ----------
export const SecondPop: React.FC<{ t: number; c: string; c2: string }> = ({ t, c, c2 }) => {
  const sec = Math.floor(t);
  const p = t - sec;
  const kind = sec % 4;
  const rnd = (i: number) => {
    const x = Math.sin((sec + 1) * 12.9898 + i * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  const s = interpolate(p, [0, 0.2, 0.75, 1], [0, 1, 1, 0], { ...clamp, easing: Easing.bezier(0.34, 1.56, 0.64, 1) });
  return (
    <svg width="1080" height="1920" style={{ position: "absolute", pointerEvents: "none" }}>
      {new Array(6).fill(0).map((_, i) => {
        const left = rnd(i) < 0.5;
        const x = left ? 36 + rnd(i + 3) * 150 : 894 + rnd(i + 3) * 150;
        const y = 260 + rnd(i + 9) * 1380 - p * 60;
        const col = i % 2 ? c : c2;
        const size = 0.8 + rnd(i + 20) * 1.1;
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${s * size}) rotate(${p * (i % 2 ? 120 : -120)})`} opacity={0.75}>
            {kind === 0 ? (
              <path d="M0 -22 Q3 -3 22 0 Q3 3 0 22 Q-3 3 -22 0 Q-3 -3 0 -22 Z" fill={col} />
            ) : kind === 1 ? (
              <circle r={16} fill="none" stroke={col} strokeWidth={6} />
            ) : kind === 2 ? (
              <g fill={col}>
                <rect x={-4} y={-18} width={8} height={36} rx={3} />
                <rect x={-18} y={-4} width={36} height={8} rx={3} />
              </g>
            ) : (
              <path d="M0 -18 L17 14 H-17 Z" fill="none" stroke={col} strokeWidth={6} strokeLinejoin="round" />
            )}
          </g>
        );
      })}
    </svg>
  );
};

// ---------- Transition overlays (played around a phrase start) ----------
export const TransitionOverlay: React.FC<{ type: number; f: number; col: string }> = ({ type, f, col }) => {
  if (type === 0) {
    // diagonal bar sweeps across
    const x = interpolate(f, [-6, 6], [-1600, 1600], { ...clamp, easing: Easing.bezier(0.65, 0, 0.35, 1) });
    return (
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <div style={{ position: "absolute", left: 0, top: -400, width: 520, height: 2800, backgroundColor: col, rotate: "18deg", translate: `${x}px 0px` }} />
        <div style={{ position: "absolute", left: 0, top: -400, width: 90, height: 2800, backgroundColor: BRAND.cream, opacity: 0.6, rotate: "18deg", translate: `${x - 200}px 0px` }} />
      </AbsoluteFill>
    );
  }
  if (type === 1) {
    // flash
    return <AbsoluteFill style={{ backgroundColor: col, opacity: interpolate(f, [-1, 0, 5], [0, 0.6, 0], clamp) }} />;
  }
  if (type === 2) {
    // iris ring expanding
    const r = interpolate(f, [-4, 8], [0, 1500], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
    return (
      <svg width="1080" height="1920" style={{ position: "absolute" }}>
        <circle cx={540} cy={860} r={r} fill="none" stroke={col} strokeWidth={interpolate(f, [-4, 8], [140, 0], clamp)} />
      </svg>
    );
  }
  // type 3: horizontal shutter slices
  return (
    <AbsoluteFill>
      {new Array(6).fill(0).map((_, i) => {
        const w = interpolate(f, [-5 + i * 0.6, 0 + i * 0.6, 6 + i * 0.6], [0, 1, 0], clamp);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              top: i * 320,
              height: 320,
              left: i % 2 ? undefined : 0,
              right: i % 2 ? 0 : undefined,
              width: `${w * 100}%`,
              backgroundColor: col,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
