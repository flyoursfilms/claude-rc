// Animated line illustrations, one per phrase. Every icon receives the phrase-local
// frame `f`, draws itself on, then keeps moving so it never sits still.
// c = main colour (lime), a = accent colour (orange)
import React from "react";
import { Easing, interpolate } from "remotion";

export type IconProps = { f: number; c: string; a: string };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const back = Easing.bezier(0.34, 1.56, 0.64, 1);
const prog = (f: number, s: number, l = 14) => interpolate(f, [s, s + l], [0, 1], { ...clamp, easing: ease });
const popIn = (f: number, s: number, l = 10) => interpolate(f, [s, s + l], [0, 1], { ...clamp, easing: back });
const loop = (f: number, period: number, offset = 0) => (((f + offset) % period) + period) % period / period;

const SW = 7;
const P: React.FC<{ d: string; p?: number; c: string; w?: number; fill?: string; style?: React.CSSProperties; opacity?: number }> = ({
  d,
  p = 1,
  c,
  w = SW,
  fill = "none",
  style,
  opacity,
}) => (
  <path
    d={d}
    pathLength={1}
    strokeDasharray="1 1"
    strokeDashoffset={1 - p}
    stroke={c}
    strokeWidth={w}
    strokeLinecap="round"
    strokeLinejoin="round"
    fill={fill}
    style={style}
    opacity={opacity}
  />
);

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 200 200" width="100%" height="100%" style={{ overflow: "visible" }}>
    {children}
  </svg>
);

const HEART = "M100 168 C 42 122, 18 84, 46 52 C 70 26, 98 40, 100 64 C 102 40, 130 26, 154 52 C 182 84, 158 122, 100 168 Z";
const DROP = "M0 -12 Q9 2 0 10 Q-9 2 0 -12 Z";

const starPath = (cx: number, cy: number, R: number, r: number, n = 5) =>
  "M" +
  Array.from({ length: n * 2 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / n;
    const rad = i % 2 ? r : R;
    return `${(cx + Math.cos(a) * rad).toFixed(1)},${(cy + Math.sin(a) * rad).toFixed(1)}`;
  }).join("L") +
  "Z";

export const Sparkle: React.FC<{ x: number; y: number; r: number; c: string; rot?: number }> = ({ x, y, r, c, rot = 0 }) => (
  <path
    transform={`translate(${x} ${y}) rotate(${rot}) scale(${r})`}
    d="M0 -10 Q1.5 -1.5 10 0 Q1.5 1.5 0 10 Q-1.5 1.5 -10 0 Q-1.5 -1.5 0 -10 Z"
    fill={c}
  />
);

const Person: React.FC<{ x: number; y: number; s?: number; c: string; p?: number; arms?: "down" | "up" }> = ({
  x,
  y,
  s = 1,
  c,
  p = 1,
  arms = "down",
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={0} cy={-46} r={13} stroke={c} strokeWidth={SW} fill="none" opacity={p} />
    <P d="M0 -30 L0 10 M0 10 L-14 44 M0 10 L14 44" p={p} c={c} />
    <P d={arms === "up" ? "M0 -20 L-20 -44 M0 -20 L20 -44" : "M0 -20 L-18 2 M0 -20 L18 2"} p={p} c={c} />
  </g>
);

const CrossShape: React.FC<{ x: number; y: number; s?: number; c: string; p?: number; w?: number }> = ({ x, y, s = 1, c, p = 1, w = 12 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d="M0 -50 L0 50" p={p} c={c} w={w} />
    <P d="M-30 -22 L30 -22" p={p} c={c} w={w} />
  </g>
);

// ---------------------------------------------------------------- 0 storm cloud over the heart: "Você é mau"
const Storm: React.FC<IconProps> = ({ f, c, a }) => {
  const flash = Math.sin(f / 2.2) > 0.55 ? 1 : 0.25;
  return (
    <Svg>
      <g style={{ translate: `${Math.sin(f / 14) * 8}px 0px` }}>
        <P d="M52 112 C26 112 20 82 44 76 C46 50 82 42 96 62 C112 44 148 54 144 80 C170 82 172 112 146 112 Z" p={prog(f, 0, 16)} c={c} w={8} />
      </g>
      <polygon points="104,100 82,142 100,142 88,184 128,128 108,128 122,100" fill={a} opacity={prog(f, 8, 4) * flash} />
      {[0, 1, 2, 3].map((i) => {
        const l = loop(f, 18, i * 5);
        return <line key={i} x1={62 + i * 24} y1={124 + l * 60} x2={58 + i * 24} y2={136 + l * 60} stroke={c} strokeWidth={5} strokeLinecap="round" opacity={(1 - l) * 0.8} />;
      })}
    </Svg>
  );
};

// ---------------------------------------------------------------- 1 "REPROVADO" stamp: "você não presta"
const Stamp: React.FC<IconProps> = ({ f, a, c }) => {
  const drop = interpolate(f, [0, 8], [2.4, 1], { ...clamp, easing: Easing.bezier(0.5, 0, 1, 0.6) });
  const shake = f > 8 && f < 20 ? Math.sin(f * 3) * (20 - f) * 0.5 : 0;
  return (
    <Svg>
      <g style={{ transformOrigin: "100px 100px", scale: String(drop), rotate: "-12deg", translate: `${shake}px 0px`, opacity: f > 0 ? 1 : 0 }}>
        <rect x={14} y={64} width={172} height={72} rx={12} fill="none" stroke={a} strokeWidth={9} />
        <rect x={24} y={74} width={152} height={52} rx={8} fill="none" stroke={a} strokeWidth={3} />
        <text x={100} y={115} textAnchor="middle" fontSize={27} fontWeight={900} fill={a} fontFamily="Inter Tight" letterSpacing={0}>
          REPROVADO
        </text>
      </g>
      {f > 8
        ? new Array(10).fill(0).map((_, i) => {
            const an = (i / 10) * Math.PI * 2;
            const t = prog(f, 8, 12);
            return <line key={i} x1={100 + Math.cos(an) * (70 + t * 20)} y1={100 + Math.sin(an) * (50 + t * 20)} x2={100 + Math.cos(an) * (82 + t * 46)} y2={100 + Math.sin(an) * (62 + t * 36)} stroke={c} strokeWidth={4} strokeLinecap="round" opacity={1 - t} />;
          })
        : null}
    </Svg>
  );
};

// ---------------------------------------------------------------- 2 speech bubble: "a palavra"
const Bubble: React.FC<IconProps> = ({ f, c, a }) => (
  <Svg>
    <g style={{ transformOrigin: "100px 100px", scale: String(1 + Math.sin(f / 8) * 0.03) }}>
      <P d="M26 36 H174 V136 H96 L62 172 V136 H26 Z" p={prog(f, 0, 14)} c={c} />
    </g>
    {f < 26
      ? [0, 1, 2].map((i) => <circle key={i} cx={74 + i * 26} cy={86 - Math.abs(Math.sin(f / 3 + i * 0.9)) * 12} r={7} fill={a} opacity={prog(f, 8, 6)} />)
      : [0, 1, 2].map((i) => <P key={i} d={`M50 ${64 + i * 22} H${i === 2 ? 110 : 150}`} p={prog(f, 26 + i * 4, 8)} c={a} w={6} />)}
  </Svg>
);

// ---------------------------------------------------------------- 3 apple with a bite: "pecador"
const Apple: React.FC<IconProps> = ({ f, c, a }) => (
  <Svg>
    <defs>
      <mask id="appleMask">
        <rect x={-50} y={-50} width={300} height={300} fill="white" />
        <circle cx={162} cy={92} r={26 * popIn(f, 14, 8)} fill="black" />
      </mask>
    </defs>
    <g style={{ transformOrigin: "100px 120px", rotate: `${Math.sin(f / 10) * 5}deg`, scale: String(popIn(f, 0, 12)) }}>
      <g mask="url(#appleMask)">
        <P d="M100 66 C 70 44, 30 66, 36 114 C 42 160, 78 188, 100 172 C 122 188, 158 160, 164 114 C 170 66, 130 44, 100 66 Z" p={1} c={c} w={9} />
      </g>
      <P d="M100 66 L94 38" p={prog(f, 4, 8)} c={c} w={8} />
      <path d="M98 50 C 100 30 116 20 138 20 C 138 42 122 56 98 50 Z" fill={a} style={{ transformOrigin: "98px 50px", rotate: `${Math.sin(f / 6) * 8}deg` }} />
    </g>
    {[0, 1, 2].map((i) => {
      const l = loop(f, 28, i * 9);
      return f > 16 ? <circle key={i} cx={176 + i * 6} cy={110 + l * 50} r={4} fill={a} opacity={1 - l} /> : null;
    })}
  </Svg>
);

// ---------------------------------------------------------------- 4 feather: "light"
const Feather: React.FC<IconProps> = ({ f, c, a }) => (
  <Svg>
    <g style={{ transformOrigin: "100px 100px", rotate: `${Math.sin(f / 9) * 14}deg`, translate: `${Math.sin(f / 7) * 18}px ${Math.sin(f / 11) * 14}px` }}>
      <P d="M152 26 C 90 36, 46 88, 42 170 C 104 152, 152 108, 152 26 Z" p={prog(f, 0, 18)} c={c} w={8} />
      <P d="M42 170 L128 58" p={prog(f, 8, 14)} c={a} w={6} />
      {[0, 1, 2, 3].map((i) => (
        <P key={i} d={`M${60 + i * 16} ${150 - i * 22} L${92 + i * 12} ${138 - i * 18}`} p={prog(f, 14 + i * 3, 8)} c={c} w={4} />
      ))}
    </g>
  </Svg>
);

// ---------------------------------------------------------------- 5 open book: "Bíblia"
const OpenBook: React.FC<IconProps> = ({ f, c, a }) => {
  const flip = Math.cos(loop(f, 34) * Math.PI * 2);
  return (
    <Svg>
      <circle cx={100} cy={106} r={70 + Math.sin(f / 6) * 6} fill={a} opacity={0.14} />
      <P d="M100 62 C 70 44, 40 46, 20 56 V160 C 40 150, 70 148, 100 166 Z" p={prog(f, 0, 14)} c={c} />
      <P d="M100 62 C 130 44, 160 46, 180 56 V160 C 160 150, 130 148, 100 166 Z" p={prog(f, 0, 14)} c={c} />
      {[0, 1, 2].map((i) => (
        <P key={i} d={`M36 ${80 + i * 20} H84`} p={prog(f, 10 + i * 3, 8)} c={a} w={5} />
      ))}
      <g style={{ transformOrigin: "100px 100px", scale: `${flip} 1` }} opacity={f > 12 ? 1 : 0}>
        <path d="M100 62 C 130 44, 160 46, 180 56 V160 C 160 150, 130 148, 100 166 Z" fill={a} opacity={0.35} />
      </g>
    </Svg>
  );
};

// ---------------------------------------------------------------- 6 magnifier over a person: "com o pecador"
const Magnifier: React.FC<IconProps> = ({ f, c, a }) => {
  const cx = 100 + Math.sin(f / 12) * 34;
  return (
    <Svg>
      <Person x={100} y={118} s={1.15} c={c} p={prog(f, 0, 12)} />
      <g style={{ translate: `${cx - 100}px ${Math.sin(f / 8) * 6}px`, scale: String(popIn(f, 6)) , transformOrigin: "100px 90px" }}>
        <circle cx={100} cy={88} r={36} fill={a} fillOpacity={0.18} stroke={a} strokeWidth={9} />
        <P d="M126 114 L158 150" p={1} c={a} w={12} />
        <path d="M80 72 Q88 62 100 62" fill="none" stroke={c} strokeWidth={4} strokeLinecap="round" opacity={0.8} />
      </g>
    </Svg>
  );
};

// ---------------------------------------------------------------- 7 heart dripping darkness: "você é mau"
const DripHeart: React.FC<IconProps> = ({ f, c, a }) => (
  <Svg>
    <g style={{ transformOrigin: "100px 100px", scale: String(1 + Math.max(0, Math.sin(f / 3.5)) * 0.06) }}>
      <path d={HEART} fill="rgba(0,0,0,0.35)" opacity={prog(f, 6, 10)} />
      <P d={HEART} p={prog(f, 0, 16)} c={c} w={8} />
    </g>
    {[0, 1, 2].map((i) => {
      const l = loop(f, 26, i * 8);
      return f > 10 ? <path key={i} transform={`translate(${78 + i * 22} ${150 + l * 40})`} d={DROP} fill={a} opacity={1 - l * 0.8} /> : null;
    })}
  </Svg>
);

// ---------------------------------------------------------------- 8 target on a person: "Você não só é mau"
const Target: React.FC<IconProps> = ({ f, c, a }) => {
  const pulse = 1 + Math.sin(f / 5) * 0.05;
  return (
    <Svg>
      <g style={{ transformOrigin: "100px 100px", scale: String(pulse), rotate: `${f * 2}deg` }}>
        <circle cx={100} cy={100} r={80} fill="none" stroke={c} strokeWidth={5} strokeDasharray="18 14" opacity={prog(f, 0, 10)} />
      </g>
      <circle cx={100} cy={100} r={56 * prog(f, 4, 10)} fill="none" stroke={c} strokeWidth={5} />
      <P d="M100 6 V50 M100 150 V194 M6 100 H50 M150 100 H194" p={prog(f, 8, 8)} c={a} w={7} />
      <Person x={100} y={116} s={0.6} c={a} p={prog(f, 10, 10)} />
    </Svg>
  );
};

// ---------------------------------------------------------------- 9 empty / zero: "Você não tem"
const Empty: React.FC<IconProps> = ({ f, c, a }) => (
  <Svg>
    <g style={{ transformOrigin: "100px 100px", rotate: `${f * 1.5}deg` }}>
      <circle cx={100} cy={100} r={78} fill="none" stroke={c} strokeWidth={5} strokeDasharray="6 16" opacity={prog(f, 0, 8)} />
    </g>
    <P d="M100 44 A56 56 0 1 1 99.9 44" p={prog(f, 2, 14)} c={c} w={9} />
    <P d="M56 144 L144 56" p={prog(f, 12, 10)} c={a} w={12} />
    {[0, 1, 2, 3, 4].map((i) => {
      const l = loop(f, 30, i * 6);
      return f > 14 ? <circle key={i} cx={70 + i * 16} cy={110 - l * 60} r={4} fill={c} opacity={(1 - l) * 0.8} /> : null;
    })}
  </Svg>
);

// ---------------------------------------------------------------- 10 padlock: "possibilidade nenhuma"
const Padlock: React.FC<IconProps> = ({ f, c, a }) => {
  const sh = interpolate(f, [4, 14], [-34, 0], { ...clamp, easing: Easing.bounce });
  const shake = f > 14 ? Math.sin(f * 2.4) * Math.max(0, 6 - (f - 14) * 0.4) : 0;
  return (
    <Svg>
      <g style={{ translate: `${shake}px 0px` }}>
        <P d="M72 98 V70 C72 28 128 28 128 70 V98" p={prog(f, 0, 6)} c={c} w={11} style={{ translate: `0px ${sh}px` }} />
        <rect x={52} y={98} width={96} height={80} rx={14} fill={a} opacity={popIn(f, 0, 8)} />
        <circle cx={100} cy={132} r={10} fill="rgba(0,0,0,0.55)" />
        <rect x={96} y={134} width={8} height={22} rx={4} fill="rgba(0,0,0,0.55)" />
      </g>
    </Svg>
  );
};

// ---------------------------------------------------------------- 11 loop back to self: "De por si mesmo"
const SelfLoop: React.FC<IconProps> = ({ f, c, a }) => (
  <Svg>
    <g style={{ transformOrigin: "100px 100px", rotate: `${f * 4}deg` }}>
      <P d="M164 100 A64 64 0 1 1 100 36" p={prog(f, 0, 18)} c={a} w={8} />
      <P d="M100 36 L116 22 M100 36 L118 48" p={prog(f, 14, 6)} c={a} w={8} />
    </g>
    <Person x={100} y={122} s={0.85} c={c} p={prog(f, 4, 12)} />
  </Svg>
);

// ---------------------------------------------------------------- 12 stairs, ball rolls back: "se tornar bom"
const Stairs: React.FC<IconProps> = ({ f, c, a }) => {
  const l = loop(f, 40);
  const x = 166 - l * 128;
  const y = 66 + (166 - x) * 0.74 + Math.abs(Math.sin(l * Math.PI * 7)) * -12;
  return (
    <Svg>
      <P d="M16 176 H56 V146 H96 V116 H136 V86 H184" p={prog(f, 0, 18)} c={c} />
      <g transform={`translate(${x} ${y})`}>
        <circle r={13} fill={a} />
        <line x1={-9} y1={0} x2={9} y2={0} stroke="rgba(0,0,0,0.5)" strokeWidth={3} style={{ transformOrigin: "0px 0px", rotate: `${-l * 900}deg` }} />
      </g>
    </Svg>
  );
};

// ---------------------------------------------------------------- 13 single star: "única"
const OneStar: React.FC<IconProps> = ({ f, c, a }) => (
  <Svg>
    {new Array(8).fill(0).map((_, i) => {
      const an = (i / 8) * Math.PI * 2 + f / 30;
      return <circle key={i} cx={100 + Math.cos(an) * 84} cy={104 + Math.sin(an) * 84} r={4} fill={c} opacity={0.35 + 0.3 * Math.sin(f / 4 + i)} />;
    })}
    <g style={{ transformOrigin: "100px 104px", scale: String(popIn(f, 0, 12) * (1 + Math.sin(f / 5) * 0.05)), rotate: `${Math.sin(f / 12) * 8}deg` }}>
      <path d={starPath(100, 104, 74, 32)} fill={a} fillOpacity={0.3} stroke={c} strokeWidth={8} strokeLinejoin="round" />
    </g>
    <Sparkle x={162} y={36} r={popIn(f, 12) * 1.4} c={c} rot={f * 3} />
    <Sparkle x={38} y={44} r={popIn(f, 16) * 1.1} c={a} rot={-f * 3} />
  </Svg>
);

// ---------------------------------------------------------------- 14 sun rising over horizon: "que existe"
const Sunrise: React.FC<IconProps> = ({ f, c, a }) => {
  const rise = interpolate(f, [0, 22], [60, 0], { ...clamp, easing: ease });
  return (
    <Svg>
      <defs>
        <clipPath id="skyClip">
          <rect x={-40} y={-40} width={280} height={190} />
        </clipPath>
      </defs>
      <g clipPath="url(#skyClip)">
        <g style={{ translate: `0px ${rise}px` }}>
          {new Array(13).fill(0).map((_, i) => {
            const an = Math.PI + (i / 12) * Math.PI;
            const len = 22 + Math.sin(f / 3 + i) * 10;
            return <line key={i} x1={100 + Math.cos(an) * 66} y1={150 + Math.sin(an) * 66} x2={100 + Math.cos(an) * (66 + len)} y2={150 + Math.sin(an) * (66 + len)} stroke={c} strokeWidth={6} strokeLinecap="round" />;
          })}
          <circle cx={100} cy={150} r={52} fill={a} />
        </g>
      </g>
      <P d="M16 150 H184" p={prog(f, 0, 12)} c={c} w={8} />
    </Svg>
  );
};

// ---------------------------------------------------------------- 15 cross with rotating rays: "Deus"
const CrossRays: React.FC<IconProps> = ({ f, c, a }) => (
  <Svg>
    <g style={{ transformOrigin: "100px 90px", rotate: `${f * 1.2}deg` }}>
      {new Array(14).fill(0).map((_, i) => {
        const an = (i / 14) * Math.PI * 2;
        const p = prog(f, 4 + i * 0.8, 10);
        return <line key={i} x1={100 + Math.cos(an) * 70} y1={90 + Math.sin(an) * 70} x2={100 + Math.cos(an) * (70 + 28 * p)} y2={90 + Math.sin(an) * (70 + 28 * p)} stroke={a} strokeWidth={6} strokeLinecap="round" opacity={0.7} />;
      })}
    </g>
    <P d="M100 30 L100 170" p={prog(f, 0, 12)} c={c} w={14} />
    <P d="M60 74 L140 74" p={prog(f, 5, 12)} c={c} w={14} />
  </Svg>
);

// ---------------------------------------------------------------- 16 no-entry sign over a person: "E você não"
const NoEntry: React.FC<IconProps> = ({ f, c, a }) => {
  const s = interpolate(f, [0, 10], [2, 1], { ...clamp, easing: back });
  return (
    <Svg>
      <Person x={100} y={118} s={0.9} c={c} p={prog(f, 0, 12)} />
      <g style={{ transformOrigin: "100px 100px", scale: String(s * (1 + Math.sin(f / 5) * 0.03)) }}>
        <circle cx={100} cy={100} r={78} fill="none" stroke={a} strokeWidth={12} />
        <P d="M46 154 L154 46" p={prog(f, 4, 8)} c={a} w={14} />
      </g>
    </Svg>
  );
};

// ---------------------------------------------------------------- 17 lonely person in a spotlight: "sozinho"
const Lonely: React.FC<IconProps> = ({ f, c, a }) => (
  <Svg>
    <polygon points="100,4 28,186 172,186" fill={a} opacity={0.14 + Math.sin(f / 4) * 0.05} />
    <ellipse cx={100} cy={184} rx={46 + Math.sin(f / 6) * 4} ry={8} fill="none" stroke={c} strokeWidth={4} opacity={0.7} />
    <g style={{ translate: `${Math.sin(f / 12) * 6}px 0px` }}>
      <Person x={100} y={138} s={0.95} c={c} p={prog(f, 0, 14)} />
    </g>
    {[0, 1, 2].map((i) => (
      <circle key={i} cx={30 + i * 70} cy={60 + Math.sin(f / 7 + i) * 8} r={3} fill={c} opacity={0.4} />
    ))}
  </Svg>
);

// ---------------------------------------------------------------- 18 u-turn towards the cross: "se voltar pra Deus"
const UTurn: React.FC<IconProps> = ({ f, c, a }) => (
  <Svg>
    <P d="M36 176 C 36 96, 70 62, 124 62" p={prog(f, 0, 16)} c={c} w={9} />
    <P d="M110 44 L128 62 L110 80" p={prog(f, 14, 6)} c={c} w={9} />
    <g style={{ transformOrigin: "160px 60px", scale: String(popIn(f, 12, 10) * (1 + Math.sin(f / 5) * 0.06)) }}>
      {new Array(8).fill(0).map((_, i) => {
        const an = (i / 8) * Math.PI * 2 + f / 20;
        return <line key={i} x1={160 + Math.cos(an) * 34} y1={60 + Math.sin(an) * 34} x2={160 + Math.cos(an) * 46} y2={60 + Math.sin(an) * 46} stroke={a} strokeWidth={5} strokeLinecap="round" />;
      })}
      <CrossShape x={160} y={60} s={0.5} c={a} w={14} />
    </g>
  </Svg>
);

// ---------------------------------------------------------------- 19 heavy dumbbell drops: "não conseguir"
const Dumbbell: React.FC<IconProps> = ({ f, c, a }) => {
  const d = interpolate(f, [0, 12], [-130, 0], { ...clamp, easing: Easing.bounce });
  return (
    <Svg>
      <g style={{ translate: `0px ${d}px` }}>
        <rect x={26} y={78} width={20} height={72} rx={6} fill={a} />
        <rect x={154} y={78} width={20} height={72} rx={6} fill={a} />
        <rect x={46} y={90} width={14} height={48} rx={5} fill={c} />
        <rect x={140} y={90} width={14} height={48} rx={5} fill={c} />
        <rect x={60} y={108} width={80} height={12} rx={6} fill={c} />
      </g>
      <P d="M10 158 H190" p={prog(f, 0, 10)} c={c} w={6} />
      {f > 11
        ? [-1, 1].map((s) => {
            const t = prog(f, 11, 14);
            return <path key={s} d={`M${100 + s * 60} 152 q${s * 14 * t} -${16 * t} ${s * 30 * t} -${4 * t}`} stroke={c} strokeWidth={5} strokeLinecap="round" fill="none" opacity={1 - t} />;
          })
        : null}
    </Svg>
  );
};

// ---------------------------------------------------------------- 20 halo falls off: "ser bom"
const Halo: React.FC<IconProps> = ({ f, c, a }) => {
  const fall = interpolate(f, [18, 40], [0, 1], { ...clamp, easing: Easing.bezier(0.55, 0, 1, 0.45) });
  const wob = f < 18 ? Math.sin(f * 1.1) * 3 : 0;
  return (
    <Svg>
      <Person x={100} y={134} s={1.05} c={c} p={prog(f, 0, 12)} />
      <g style={{ translate: `${wob + fall * 44}px ${fall * 120}px`, rotate: `${wob * 3 + fall * 110}deg`, transformOrigin: "100px 60px", opacity: 1 - fall * 0.9 }}>
        <ellipse cx={100} cy={52} rx={30} ry={9} fill="none" stroke={a} strokeWidth={8} opacity={prog(f, 6, 8)} />
      </g>
    </Svg>
  );
};

// ---------------------------------------------------------------- 21 warning triangle: "uma coisa pior"
const Warning: React.FC<IconProps> = ({ f, c, a }) => {
  const flash = 0.5 + 0.5 * Math.sin(f / 2.4);
  return (
    <Svg>
      <g style={{ transformOrigin: "100px 110px", scale: String(popIn(f, 0, 10) * (1 + Math.max(0, Math.sin(f / 4)) * 0.06)), rotate: `${Math.sin(f / 5) * 3}deg` }}>
        <path d="M100 26 L180 166 H20 Z" fill={a} fillOpacity={0.15 + flash * 0.3} stroke={a} strokeWidth={11} strokeLinejoin="round" />
        <P d="M100 78 V120" p={prog(f, 6, 8)} c={c} w={12} />
        <circle cx={100} cy={142} r={8} fill={c} opacity={prog(f, 12, 4)} />
      </g>
    </Svg>
  );
};

// ---------------------------------------------------------------- 22 blindfold: "iludido"
const Blindfold: React.FC<IconProps> = ({ f, c, a }) => {
  const flap = Math.sin(f / 3);
  return (
    <Svg>
      <circle cx={100} cy={102} r={62} fill="none" stroke={c} strokeWidth={8} opacity={prog(f, 0, 12)} />
      <g style={{ transformOrigin: "100px 90px", rotate: "-5deg", scale: `${prog(f, 6, 10)} 1` }}>
        <rect x={34} y={76} width={132} height={30} rx={6} fill={a} />
      </g>
      <P d={`M162 88 q ${14 + flap * 4} -${6 + flap * 3} 24 ${6 + flap * 6} M162 94 q ${12 + flap * 4} ${6 + flap * 3} 20 ${22 + flap * 4}`} p={prog(f, 12, 8)} c={a} w={8} />
      <P d="M76 138 Q100 124 124 138" p={prog(f, 14, 8)} c={c} w={7} />
    </Svg>
  );
};

// ---------------------------------------------------------------- 23 question marks: "não acredita"
const Questions: React.FC<IconProps> = ({ f, c, a }) => (
  <Svg>
    <Person x={100} y={150} s={0.9} c={c} p={prog(f, 0, 12)} />
    {[0, 1, 2].map((i) => {
      const l = loop(f, 34, i * 11);
      const x = [64, 100, 138][i];
      return (
        <text
          key={i}
          x={x}
          y={86 - l * 70}
          textAnchor="middle"
          fontSize={52 + i * 6}
          fontWeight={900}
          fill={i === 1 ? a : c}
          fontFamily="Inter Tight"
          opacity={Math.min(1, l * 6) * (1 - l * 0.9)}
          style={{ transformOrigin: `${x}px ${86 - l * 70}px`, rotate: `${(i - 1) * 16}deg` }}
        >
          ?
        </text>
      );
    })}
  </Svg>
);

// ---------------------------------------------------------------- 24 megaphone: "nisso que eu tô falando"
const Megaphone: React.FC<IconProps> = ({ f, c, a }) => (
  <Svg>
    <g style={{ transformOrigin: "70px 100px", rotate: `${Math.sin(f / 3) * 3}deg`, scale: String(popIn(f, 0, 10)) }}>
      <path d="M44 84 L122 46 V154 L44 116 Z" fill="none" stroke={c} strokeWidth={8} strokeLinejoin="round" />
      <rect x={24} y={84} width={20} height={32} rx={5} fill={c} />
      <P d="M64 122 L72 160 H92 L86 130" p={prog(f, 4, 10)} c={c} w={7} />
    </g>
    {[0, 1, 2].map((i) => {
      const l = loop(f, 30, i * 7);
      return (
        <path key={i} d={`M${142 + i * 16} ${78 - i * 6} Q${158 + i * 16} 100 ${142 + i * 16} ${122 + i * 6}`} fill="none" stroke={a} strokeWidth={7} strokeLinecap="round" opacity={Math.max(0.15, 1 - Math.abs(l - 0.5) * 2) * prog(f, 8 + i * 3, 6)} />
      );
    })}
  </Svg>
);

// ---------------------------------------------------------------- 25 cascading chevrons: "pior do que isso"
const Chevrons: React.FC<IconProps> = ({ f, c, a }) => (
  <Svg>
    {[0, 1, 2].map((i) => {
      const l = loop(f, 24, -i * 6);
      return <P key={i} d={`M38 ${30 + i * 44} L100 ${78 + i * 44} L162 ${30 + i * 44}`} p={prog(f, i * 4, 8)} c={i === 2 ? a : c} w={14} opacity={0.4 + (1 - l) * 0.6} style={{ translate: `0px ${l * 10}px` }} />;
    })}
    <circle cx={100} cy={184} r={8 + Math.sin(f / 3) * 2} fill={a} opacity={prog(f, 14, 6)} />
  </Svg>
);

// ---------------------------------------------------------------- 26 church: "religioso"
const Church: React.FC<IconProps> = ({ f, c, a }) => (
  <Svg>
    <P d="M44 180 V110 L100 74 L156 110 V180 Z" p={prog(f, 0, 16)} c={c} w={8} />
    <P d="M100 74 V40" p={prog(f, 8, 8)} c={c} w={7} />
    <P d="M86 140 H114 V180 H86 Z" p={prog(f, 12, 8)} c={c} w={6} />
    <circle cx={100} cy={112} r={9} fill="none" stroke={c} strokeWidth={5} opacity={prog(f, 14, 6)} />
    <g style={{ transformOrigin: "100px 24px", scale: String(popIn(f, 14, 10) * (1 + Math.sin(f / 5) * 0.08)) }}>
      <CrossShape x={100} y={26} s={0.42} c={a} w={14} />
    </g>
    {new Array(6).fill(0).map((_, i) => {
      const an = (i / 6) * Math.PI * 2 + f / 16;
      return <line key={i} x1={100 + Math.cos(an) * 30} y1={26 + Math.sin(an) * 30} x2={100 + Math.cos(an) * 40} y2={26 + Math.sin(an) * 40} stroke={a} strokeWidth={4} strokeLinecap="round" opacity={prog(f, 16, 8)} />;
    })}
  </Svg>
);

// ---------------------------------------------------------------- 27 verses highlighted: "versículos"
const Verses: React.FC<IconProps> = ({ f, c, a }) => (
  <Svg>
    <P d="M46 20 H154 V180 H46 Z" p={prog(f, 0, 14)} c={c} w={7} />
    {[0, 1, 2, 3, 4].map((i) => (
      <P key={i} d={`M64 ${46 + i * 26} H${i === 4 ? 110 : 136}`} p={prog(f, 6 + i * 2, 8)} c={c} w={5} />
    ))}
    <rect x={58} y={36} width={84 * prog(f, 12, 10)} height={20} rx={4} fill={a} opacity={0.6} />
    <rect x={58} y={88} width={84 * prog(f, 24, 10)} height={20} rx={4} fill={a} opacity={0.6} />
    <rect x={58} y={140} width={52 * prog(f, 34, 10)} height={20} rx={4} fill={a} opacity={0.6} />
  </Svg>
);

// ---------------------------------------------------------------- 28 shield: "pra se safar"
const Shield: React.FC<IconProps> = ({ f, c, a }) => {
  const sweep = interpolate(loop(f, 40), [0, 1], [-60, 260]);
  return (
    <Svg>
      <defs>
        <clipPath id="shieldClip">
          <path d="M100 22 L166 46 V100 C166 142 134 170 100 184 C66 170 34 142 34 100 V46 Z" />
        </clipPath>
      </defs>
      <g style={{ transformOrigin: "100px 100px", scale: String(popIn(f, 0, 12)), rotate: `${Math.sin(f / 8) * 3}deg` }}>
        <path d="M100 22 L166 46 V100 C166 142 134 170 100 184 C66 170 34 142 34 100 V46 Z" fill={a} fillOpacity={0.14} stroke={c} strokeWidth={9} strokeLinejoin="round" />
        <g clipPath="url(#shieldClip)">
          <rect x={sweep - 20} y={0} width={30} height={220} fill={c} opacity={0.35} style={{ transformOrigin: "100px 100px", rotate: "20deg" }} />
        </g>
        <CrossShape x={100} y={102} s={0.8} c={a} p={prog(f, 8, 10)} w={12} />
      </g>
    </Svg>
  );
};

// ---------------------------------------------------------------- 29 running person: "fugir"
const Runner: React.FC<IconProps> = ({ f, c, a }) => {
  const ph = f / 2.2;
  const leg = (an: number) => {
    const kx = 100 + Math.sin(an) * 26;
    const ky = 112 + Math.cos(an) * 24;
    const fx = kx + Math.sin(an - 0.7) * 28;
    const fy = ky + Math.cos(an - 0.7) * 28;
    return `M100 112 L${kx.toFixed(1)} ${ky.toFixed(1)} L${fx.toFixed(1)} ${fy.toFixed(1)}`;
  };
  const arm = (an: number) => `M100 76 L${(100 + Math.sin(an) * 24).toFixed(1)} ${(92 + Math.cos(an) * 12).toFixed(1)} L${(100 + Math.sin(an) * 40).toFixed(1)} ${(86 + Math.cos(an) * 18).toFixed(1)}`;
  return (
    <Svg>
      <g style={{ translate: `0px ${-Math.abs(Math.sin(ph)) * 6}px`, rotate: "8deg", transformOrigin: "100px 120px" }}>
        <circle cx={108} cy={52} r={14} fill="none" stroke={a} strokeWidth={SW} />
        <path d="M104 68 L100 112" stroke={a} strokeWidth={SW} strokeLinecap="round" />
        <path d={leg(Math.sin(ph) * 0.9)} stroke={a} strokeWidth={SW} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d={leg(-Math.sin(ph) * 0.9)} stroke={a} strokeWidth={SW} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d={arm(-Math.sin(ph) * 0.9)} stroke={a} strokeWidth={SW} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d={arm(Math.sin(ph) * 0.9)} stroke={a} strokeWidth={SW} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
      {[0, 1, 2, 3].map((i) => {
        const l = loop(f, 14, i * 4);
        return <line key={i} x1={80 - l * 60 + 40} y1={60 + i * 26} x2={50 - l * 60 + 40} y2={60 + i * 26} stroke={c} strokeWidth={5} strokeLinecap="round" opacity={1 - l} />;
      })}
      <P d="M10 170 H190" p={prog(f, 0, 10)} c={c} w={5} />
    </Svg>
  );
};

// ---------------------------------------------------------------- 30 lightbulb on: "verdade"
const Bulb: React.FC<IconProps> = ({ f, c, a }) => {
  const on = f > 10 ? (f < 16 ? (f % 3 === 0 ? 0.3 : 1) : 1) : 0;
  return (
    <Svg>
      {new Array(10).fill(0).map((_, i) => {
        const an = Math.PI + (i / 9) * Math.PI;
        const len = 14 + Math.sin(f / 3 + i) * 6;
        return <line key={i} x1={100 + Math.cos(an) * 74} y1={92 + Math.sin(an) * 74} x2={100 + Math.cos(an) * (74 + len)} y2={92 + Math.sin(an) * (74 + len)} stroke={a} strokeWidth={6} strokeLinecap="round" opacity={on} />;
      })}
      <path d="M100 36 C 62 36 46 70 60 100 C 68 116 76 122 76 138 H124 C124 122 132 116 140 100 C154 70 138 36 100 36 Z" fill={a} fillOpacity={0.9 * on} />
      <P d="M100 36 C 62 36 46 70 60 100 C 68 116 76 122 76 138 H124 C124 122 132 116 140 100 C154 70 138 36 100 36 Z" p={prog(f, 0, 14)} c={c} w={8} />
      <P d="M80 154 H120 M86 168 H114 M94 182 H106" p={prog(f, 6, 10)} c={c} w={7} />
    </Svg>
  );
};

// ---------------------------------------------------------------- 31 arrow pointing at you: "você"
const PointDown: React.FC<IconProps> = ({ f, c, a }) => {
  const b = Math.abs(Math.sin(f / 5)) * 16;
  return (
    <Svg>
      <Person x={100} y={150} s={1.05} c={c} p={prog(f, 0, 12)} />
      <g style={{ translate: `0px ${b}px` }}>
        <P d="M100 14 V74" p={prog(f, 4, 10)} c={a} w={14} />
        <P d="M70 48 L100 78 L130 48" p={prog(f, 10, 8)} c={a} w={14} />
      </g>
    </Svg>
  );
};

// ---------------------------------------------------------------- 32 gavel: "condenado"
const Gavel: React.FC<IconProps> = ({ f, c, a }) => {
  const lt = f % 36;
  const angle =
    lt < 10
      ? interpolate(lt, [0, 10], [55, 0], { ...clamp, easing: Easing.bezier(0.6, 0, 1, 0.6) })
      : lt < 15
        ? Math.sin((lt - 10) * 0.9) * 6
        : interpolate(lt, [15, 34], [0, 55], { ...clamp, easing: ease });
  const hit = lt >= 10 && lt < 20 ? prog(lt, 10, 10) : 0;
  const shake = lt >= 10 && lt < 18 ? Math.sin(lt * 4) * (18 - lt) * 0.6 : 0;
  return (
    <Svg>
      <g style={{ translate: `${shake}px 0px` }}>
        <path d="M14 152 H110 V180 H14 Z" fill={c} fillOpacity={0.25} stroke={c} strokeWidth={7} strokeLinejoin="round" />
        <g style={{ transformOrigin: "176px 122px", rotate: `${angle}deg` }}>
          <rect x={34} y={92} width={44} height={58} rx={10} fill={a} />
          <rect x={78} y={116} width={98} height={12} rx={6} fill={c} />
        </g>
      </g>
      {hit > 0
        ? [0, 1, 2, 3, 4].map((i) => {
            const an = Math.PI + (i / 4) * Math.PI * 0.9 + 0.1;
            return <line key={i} x1={56 + Math.cos(an) * (30 + hit * 10)} y1={150 + Math.sin(an) * (30 + hit * 10)} x2={56 + Math.cos(an) * (44 + hit * 26)} y2={150 + Math.sin(an) * (44 + hit * 26)} stroke={c} strokeWidth={5} strokeLinecap="round" opacity={1 - hit} />;
          })
        : null}
    </Svg>
  );
};

// ---------------------------------------------------------------- 33 closed book with cross: "Bíblia"
const ClosedBook: React.FC<IconProps> = ({ f, c, a }) => (
  <Svg>
    <circle cx={100} cy={100} r={78 + Math.sin(f / 6) * 5} fill={a} opacity={0.13} />
    <g style={{ translate: `0px ${Math.sin(f / 9) * 6}px`, rotate: `${Math.sin(f / 12) * 4}deg`, transformOrigin: "100px 100px" }}>
      <P d="M54 24 H146 V176 H54 Z" p={prog(f, 0, 16)} c={c} w={8} />
      <P d="M70 24 V176" p={prog(f, 6, 10)} c={c} w={5} />
      <P d="M146 36 H158 V164 H146" p={prog(f, 10, 10)} c={c} w={5} />
      <CrossShape x={108} y={84} s={0.9} c={a} p={prog(f, 12, 12)} w={11} />
      <P d="M84 140 H132" p={prog(f, 18, 8)} c={c} w={5} />
    </g>
  </Svg>
);

// ---------------------------------------------------------------- 34 eyeglasses with a glint: "clara"
const Glasses: React.FC<IconProps> = ({ f, c, a }) => {
  const gl = interpolate(loop(f, 34), [0, 1], [-50, 70]);
  return (
    <Svg>
      <defs>
        <clipPath id="lensL">
          <circle cx={58} cy={104} r={34} />
        </clipPath>
        <clipPath id="lensR">
          <circle cx={142} cy={104} r={34} />
        </clipPath>
      </defs>
      <g style={{ transformOrigin: "100px 104px", scale: String(popIn(f, 0, 12)) }}>
        <circle cx={58} cy={104} r={34} fill={a} fillOpacity={0.14} stroke={c} strokeWidth={8} />
        <circle cx={142} cy={104} r={34} fill={a} fillOpacity={0.14} stroke={c} strokeWidth={8} />
        <path d="M92 100 Q100 88 108 100" fill="none" stroke={c} strokeWidth={8} strokeLinecap="round" />
        <path d="M24 98 L6 84 M176 98 L194 84" fill="none" stroke={c} strokeWidth={8} strokeLinecap="round" />
        <g clipPath="url(#lensL)">
          <rect x={gl} y={60} width={16} height={90} fill={a} opacity={0.8} style={{ transformOrigin: "58px 104px", rotate: "20deg" }} />
        </g>
        <g clipPath="url(#lensR)">
          <rect x={gl + 84} y={60} width={16} height={90} fill={a} opacity={0.8} style={{ transformOrigin: "142px 104px", rotate: "20deg" }} />
        </g>
      </g>
      <Sparkle x={168} y={54} r={popIn(f, 12) * 1.3} c={a} rot={f * 3} />
    </Svg>
  );
};

// ---------------------------------------------------------------- 35 a row of people, all marked: "Todos pecaram"
const Crowd: React.FC<IconProps> = ({ f, c, a }) => (
  <Svg>
    {[0, 1, 2, 3, 4].map((i) => {
      const marked = f > 22 + i * 4;
      const col = marked ? a : c;
      return (
        <g key={i} style={{ translate: `0px ${marked ? Math.sin((f - i * 4) / 3) * 3 : 0}px` }}>
          <Person x={26 + i * 37} y={134} s={0.55} c={col} p={popIn(f, i * 3, 8)} />
          {marked ? <circle cx={26 + i * 37} cy={66} r={5} fill={a} /> : null}
        </g>
      );
    })}
    <P d="M10 176 H190" p={prog(f, 0, 14)} c={c} w={5} />
  </Svg>
);

// ---------------------------------------------------------------- 36 crown falling: "destituídos"
const FallingCrown: React.FC<IconProps> = ({ f, c, a }) => {
  const fall = interpolate(f, [14, 44], [0, 1], { ...clamp, easing: Easing.bezier(0.55, 0, 1, 0.45) });
  return (
    <Svg>
      <g style={{ translate: `${fall * 26}px ${fall * 130}px`, rotate: `${fall * 40}deg`, transformOrigin: "100px 110px", opacity: 1 - fall * 0.85 }}>
        <P d="M30 150 L40 70 L75 110 L100 50 L125 110 L160 70 L170 150 Z" p={prog(f, 0, 14)} c={c} w={10} />
        <P d="M30 170 H170" p={prog(f, 8, 8)} c={c} w={10} />
        <circle cx={100} cy={46} r={7} fill={a} opacity={prog(f, 10, 6)} />
      </g>
      {f > 14
        ? new Array(6).fill(0).map((_, i) => {
            const l = prog(f, 14 + i * 2, 24);
            return <Sparkle key={i} x={40 + i * 24} y={100 + l * 90} r={0.9 * (1 - l)} c={i % 2 ? a : c} rot={f * 4} />;
          })
        : null}
    </Svg>
  );
};

// ---------------------------------------------------------------- 37 radiant glory: "glória de Deus"
const Glory: React.FC<IconProps> = ({ f, c, a }) => (
  <Svg>
    <g style={{ transformOrigin: "100px 100px", rotate: `${f * 1.4}deg` }}>
      {new Array(18).fill(0).map((_, i) => {
        const an = (i / 18) * Math.PI * 2;
        const p = prog(f, i * 0.6, 10);
        const len = (i % 2 ? 18 : 32) * p;
        return <line key={i} x1={100 + Math.cos(an) * 62} y1={100 + Math.sin(an) * 62} x2={100 + Math.cos(an) * (62 + len)} y2={100 + Math.sin(an) * (62 + len)} stroke={i % 2 ? c : a} strokeWidth={6} strokeLinecap="round" />;
      })}
    </g>
    <circle cx={100} cy={100} r={48 * popIn(f, 2, 12)} fill={a} fillOpacity={0.25} stroke={c} strokeWidth={8} />
    <CrossShape x={100} y={100} s={0.8} c={c} p={prog(f, 8, 12)} w={12} />
    {[0, 1, 2].map((i) => (
      <Sparkle key={i} x={100 + Math.cos(f / 14 + i * 2.1) * 92} y={100 + Math.sin(f / 14 + i * 2.1) * 92} r={popIn(f, 10 + i * 3) * 1.2} c={a} rot={f * 3} />
    ))}
  </Svg>
);

export const ICONS: React.FC<IconProps>[] = [
  Storm, // 0  Você é mau,
  Stamp, // 1  você não presta.
  Bubble, // 2  Porque se usar a palavra
  Apple, // 3  pecador (hero)
  Feather, // 4  tá muito light
  OpenBook, // 5  O que a Bíblia quer dizer
  Magnifier, // 6  com o pecador
  DripHeart, // 7  É que você é mau
  Target, // 8  Você não só é mau
  Empty, // 9  Você não tem
  Padlock, // 10 possibilidade nenhuma
  SelfLoop, // 11 De por si mesmo
  Stairs, // 12 se tornar bom
  OneStar, // 13 Porque a única bondade
  Sunrise, // 14 que existe
  CrossRays, // 15 é Deus (hero)
  NoEntry, // 16 E você não
  Lonely, // 17 consegue sozinho
  UTurn, // 18 se voltar pra Deus
  Dumbbell, // 19 Mas além de não conseguir
  Halo, // 20 ser bom
  Warning, // 21 Tem uma coisa pior
  Blindfold, // 22 Você é iludido
  Questions, // 23 Você não acredita
  Megaphone, // 24 nisso que eu tô falando
  Chevrons, // 25 E tem uma coisa pior do que isso
  Church, // 26 Você é religioso (hero)
  Verses, // 27 Você usa versículos
  Shield, // 28 pra se safar
  Runner, // 29 e fugir
  Bulb, // 30 Desta verdade que diz
  PointDown, // 31 que você está
  Gavel, // 32 condenado (hero)
  ClosedBook, // 33 A Bíblia
  Glasses, // 34 deixa clara
  Crowd, // 35 Todos pecaram
  FallingCrown, // 36 e são destituídos (hero)
  Glory, // 37 Da glória de Deus
];


export const Waterfall: React.FC<IconProps> = ({ f, c, a }) => {
  const p1 = prog(f, 0, 16);
  const p2 = prog(f, 6, 16);
  return (
    <Svg>
      <P d="M18 70 L18 150 L72 150 L72 70" p={p1} c={c} />
      <P d="M128 70 L128 150 L182 150 L182 70" p={p1} c={c} />
      <P d="M18 70 L72 70 M128 70 L182 70" p={p2} c={c} />
      {[0, 1, 2, 3, 4].map((i) => {
        const x = 82 + i * 9;
        const t = loop(f, 18, i * 5);
        return <line key={i} x1={x} x2={x} y1={70 + t * 40} y2={92 + t * 40} stroke={i % 2 ? a : c} strokeWidth={5} strokeLinecap="round" opacity={popIn(f, 8)} />;
      })}
      {[0, 1].map((i) => {
        const t = loop(f, 30, i * 15);
        return <ellipse key={i} cx={100} cy={152} rx={14 + t * 34} ry={4 + t * 7} fill="none" stroke={a} strokeWidth={5} opacity={(1 - t) * popIn(f, 10)} />;
      })}
      <P d="M10 152 Q 30 144 50 152 T 90 152 T 130 152 T 170 152 T 192 152" p={p2} c={a} w={5} />
    </Svg>
  );
};

export const Flame: React.FC<IconProps> = ({ f, c, a }) => {
  const sway = Math.sin(f / 5) * 4;
  const pulse = 1 + Math.sin(f / 4) * 0.04;
  return (
    <Svg>
      <g style={{ transformOrigin: "100px 170px", transform: `scale(${pulse}) skewX(${sway}deg)` }}>
        <P d="M100 20 C 112 52, 150 70, 150 116 C 150 148, 128 172, 100 172 C 72 172, 50 148, 50 116 C 50 92, 66 80, 74 62 C 84 76, 90 80, 94 78 C 92 56, 94 36, 100 20 Z" p={prog(f, 0, 20)} c={c} />
        <P d="M100 100 C 108 118, 126 124, 126 144 C 126 158, 114 168, 100 168 C 86 168, 74 158, 74 144 C 74 128, 92 120, 100 100 Z" p={prog(f, 8, 16)} c={a} fill={a} opacity={0.9} />
      </g>
      {[0, 1, 2].map((i) => {
        const t = loop(f, 34, i * 11);
        return <circle key={i} cx={70 + i * 30 + Math.sin(f / 6 + i) * 6} cy={60 - t * 50} r={4 - t * 2} fill={i % 2 ? c : a} opacity={(1 - t) * popIn(f, 12)} />;
      })}
    </Svg>
  );
};

/** Illustrations by name. Add new ones here; phrases pick them with `icon: "Name"` in content.ts. */
export const ICON_MAP: Record<string, React.FC<IconProps>> = {
  Storm,
  Stamp,
  Bubble,
  Apple,
  Feather,
  OpenBook,
  Magnifier,
  DripHeart,
  Target,
  Empty,
  Padlock,
  SelfLoop,
  Stairs,
  OneStar,
  Sunrise,
  CrossRays,
  NoEntry,
  Lonely,
  UTurn,
  Dumbbell,
  Halo,
  Warning,
  Blindfold,
  Questions,
  Megaphone,
  Chevrons,
  Church,
  Verses,
  Shield,
  Runner,
  Bulb,
  PointDown,
  Gavel,
  ClosedBook,
  Glasses,
  Crowd,
  FallingCrown,
  Glory,
  Waterfall,
  Flame,
};

export { CrossRays as CrossIcon };
