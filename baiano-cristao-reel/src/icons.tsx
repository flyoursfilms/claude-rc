// Animated line illustrations, one per phrase. Every icon receives the phrase-local
// frame `f` and draws itself on, then keeps moving (secondary action) so it never sits still.
import React from "react";
import { Easing, interpolate } from "remotion";

export type IconProps = { f: number; c: string; c2: string };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
export const prog = (f: number, s: number, l = 14) => interpolate(f, [s, s + l], [0, 1], { ...clamp, easing: ease });
const back = Easing.bezier(0.34, 1.56, 0.64, 1);
const popIn = (f: number, s: number, l = 10) => interpolate(f, [s, s + l], [0, 1], { ...clamp, easing: back });

const SW = 7;
const P: React.FC<{ d: string; p: number; c: string; w?: number; fill?: string; style?: React.CSSProperties }> = ({
  d,
  p,
  c,
  w = SW,
  fill = "none",
  style,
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
  />
);

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 200 200" width="100%" height="100%" style={{ overflow: "visible" }}>
    {children}
  </svg>
);

const HEART = "M100 168 C 42 122, 18 84, 46 52 C 70 26, 98 40, 100 64 C 102 40, 130 26, 154 52 C 182 84, 158 122, 100 168 Z";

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

const Sparkle: React.FC<{ x: number; y: number; r: number; c: string; rot?: number }> = ({ x, y, r, c, rot = 0 }) => (
  <path
    transform={`translate(${x} ${y}) rotate(${rot}) scale(${r})`}
    d="M0 -10 Q1.5 -1.5 10 0 Q1.5 1.5 0 10 Q-1.5 1.5 -10 0 Q-1.5 -1.5 0 -10 Z"
    fill={c}
  />
);

// 0 — Cross with rotating rays of light
const Cross: React.FC<IconProps> = ({ f, c }) => (
  <Svg>
    <g style={{ transformOrigin: "100px 78px", rotate: `${f * 0.8}deg` }}>
      {new Array(12).fill(0).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        const p = prog(f, 8 + i, 10);
        return (
          <line
            key={i}
            x1={100 + Math.cos(a) * 62}
            y1={78 + Math.sin(a) * 62}
            x2={100 + Math.cos(a) * (62 + 26 * p)}
            y2={78 + Math.sin(a) * (62 + 26 * p)}
            stroke={c}
            strokeWidth={5}
            strokeLinecap="round"
            opacity={0.55}
          />
        );
      })}
    </g>
    <P d="M100 26 L100 176" p={prog(f, 0, 12)} c={c} w={12} />
    <P d="M62 70 L138 70" p={prog(f, 6, 12)} c={c} w={12} />
  </Svg>
);

// 1 — Heart that pulses, then cracks
const HeartCrack: React.FC<IconProps> = ({ f, c }) => {
  const crack = prog(f, 22, 10);
  const split = interpolate(f, [32, 42], [0, 1], { ...clamp, easing: ease });
  return (
    <Svg>
      <g style={{ transformOrigin: "100px 100px", scale: String(1 + Math.max(0, Math.sin(f / 3.5)) * 0.08 * (1 - split)) }}>
        <g style={{ translate: `${-8 * split}px 0px`, rotate: `${-6 * split}deg`, transformOrigin: "100px 168px" }}>
          <clipPath id="hl">
            <path d="M0 0 H100 L90 90 L108 110 L94 135 L100 200 H0 Z" />
          </clipPath>
          <g clipPath="url(#hl)">
            <P d={HEART} p={prog(f, 0, 18)} c={c} />
          </g>
        </g>
        <g style={{ translate: `${8 * split}px 0px`, rotate: `${6 * split}deg`, transformOrigin: "100px 168px" }}>
          <clipPath id="hr">
            <path d="M200 0 H100 L90 90 L108 110 L94 135 L100 200 H200 Z" />
          </clipPath>
          <g clipPath="url(#hr)">
            <P d={HEART} p={prog(f, 0, 18)} c={c} />
          </g>
        </g>
        <P d="M100 64 L90 90 L108 110 L94 135 L100 168" p={crack} c={c} w={5} />
      </g>
    </Svg>
  );
};

// 2 — Result bars grow, then tumble down
const BarsFall: React.FC<IconProps> = ({ f, c }) => (
  <Svg>
    <P d="M20 176 L184 176" p={prog(f, 0, 10)} c={c} />
    {[40, 70, 100, 130].map((h, i) => {
      const grow = prog(f, 4 + i * 3, 10);
      const fall = interpolate(f, [26 + i * 4, 40 + i * 4], [0, 1], { ...clamp, easing: Easing.bezier(0.55, 0, 1, 0.45) });
      return (
        <rect
          key={i}
          x={32 + i * 38}
          y={170 - h * grow}
          width={26}
          height={h * grow}
          rx={4}
          fill={c}
          style={{
            transformOrigin: `${45 + i * 38}px 170px`,
            rotate: `${fall * (i % 2 ? 70 : -60)}deg`,
            translate: `0px ${fall * 60}px`,
            opacity: 1 - fall,
          }}
        />
      );
    })}
    <P d="M30 40 L80 70 L110 55 L170 120 M170 120 L150 118 M170 120 L168 100" p={prog(f, 30, 14)} c={c} w={6} />
  </Svg>
);

// 3 — Blocks drop and stack: the work is God's
const Blocks: React.FC<IconProps> = ({ f, c }) => {
  const blocks = [
    [40, 140],
    [82, 140],
    [124, 140],
    [61, 100],
    [103, 100],
    [82, 60],
  ];
  return (
    <Svg>
      {blocks.map(([x, y], i) => {
        const d = interpolate(f, [i * 4, i * 4 + 10], [-160, 0], { ...clamp, easing: Easing.bounce });
        return <rect key={i} x={x} y={y + d} width={36} height={36} rx={6} fill="none" stroke={c} strokeWidth={SW} opacity={f > i * 4 ? 1 : 0} />;
      })}
      <g style={{ transformOrigin: "100px 34px", rotate: `${f * 2}deg`, scale: String(popIn(f, 30)) }}>
        <Sparkle x={100} y={34} r={1.6} c={c} />
      </g>
    </Svg>
  );
};

// 4 — Checklist that gets ticked, then crossed out
const Checklist: React.FC<IconProps> = ({ f, c }) => (
  <Svg>
    <P d="M44 24 H156 V184 H44 Z" p={prog(f, 0, 14)} c={c} />
    {[0, 1, 2].map((i) => (
      <g key={i}>
        <P d={`M60 ${62 + i * 40} l10 10 l18 -20`} p={prog(f, 10 + i * 6, 8)} c={c} />
        <P d={`M100 ${62 + i * 40} H140`} p={prog(f, 12 + i * 6, 8)} c={c} w={5} />
      </g>
    ))}
    <P d="M30 190 L170 18" p={prog(f, 52, 10)} c={c} w={10} />
  </Svg>
);

// 5 — Hero heart: beating, with bursting particles
const HeroHeart: React.FC<IconProps> = ({ f, c }) => {
  const beat = 1 + Math.max(0, Math.sin(f / 2.4)) * 0.12;
  return (
    <Svg>
      {new Array(14).fill(0).map((_, i) => {
        const a = (i / 14) * Math.PI * 2;
        const r = ((f * 3 + i * 9) % 90) + 30;
        return <circle key={i} cx={100 + Math.cos(a) * r} cy={100 + Math.sin(a) * r} r={4} fill={c} opacity={1 - r / 120} />;
      })}
      <path d={HEART} fill={c} style={{ transformOrigin: "100px 100px", scale: String(popIn(f, 0, 10) * beat) }} />
    </Svg>
  );
};

const Gear: React.FC<{ x: number; y: number; r: number; rot: number; c: string; p: number }> = ({ x, y, r, rot, c, p }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={p}>
    {new Array(8).fill(0).map((_, i) => (
      <rect key={i} x={-7} y={-r - 12} width={14} height={18} rx={3} fill={c} transform={`rotate(${i * 45})`} />
    ))}
    <circle r={r} fill="none" stroke={c} strokeWidth={SW} />
    <circle r={r * 0.35} fill="none" stroke={c} strokeWidth={SW} />
  </g>
);

// 6 — Gears turning: "o que a gente faz"
const Gears: React.FC<IconProps> = ({ f, c }) => (
  <Svg>
    <Gear x={78} y={90} r={38} rot={f * 4} c={c} p={popIn(f, 0)} />
    <Gear x={142} y={140} r={26} rot={-f * 6 + 20} c={c} p={popIn(f, 5)} />
  </Svg>
);

// 7 — ECG: chaotic line becoming a steady heartbeat
const ECG_PATH = (() => {
  const pts: string[] = ["M6 100"];
  const chaos = [40, 160, 60, 150, 30, 140, 80, 170, 50];
  chaos.forEach((y, i) => pts.push(`L${14 + i * 9} ${y}`));
  for (let x = 100; x <= 190; x += 45) {
    pts.push(`L${x} 100 L${x + 8} 100 L${x + 14} 70 L${x + 20} 130 L${x + 26} 100 L${x + 45} 100`);
  }
  return pts.join(" ");
})();
const ECG: React.FC<IconProps> = ({ f, c }) => (
  <Svg>
    <P d={ECG_PATH} p={prog(f, 0, 40)} c={c} w={6} />
    <path
      d={HEART}
      fill={c}
      transform="translate(150 24) scale(0.25)"
      style={{ transformOrigin: "175px 49px", scale: String(popIn(f, 38) * (1 + Math.max(0, Math.sin(f / 4)) * 0.2)) }}
    />
  </Svg>
);

// 8 / quote — Footprints walking forward
const Footprints: React.FC<IconProps> = ({ f, c }) => (
  <Svg>
    {new Array(6).fill(0).map((_, i) => {
      const x = i % 2 ? 118 : 82;
      const y = 180 - i * 30;
      const o = popIn(f, i * 5, 8);
      return (
        <g key={i} transform={`translate(${x} ${y})`} opacity={o * interpolate(f - i * 5, [0, 40], [1, 0.35], clamp)}>
          <ellipse rx={12} ry={18} fill={c} />
          <circle cy={-26} r={4} fill={c} />
          <circle cx={-7} cy={-24} r={3.5} fill={c} />
          <circle cx={7} cy={-24} r={3.5} fill={c} />
        </g>
      );
    })}
  </Svg>
);

// 9 — Desert: sun rising, dunes, someone walking alone
const Desert: React.FC<IconProps> = ({ f, c }) => (
  <Svg>
    <circle cx={140} cy={interpolate(f, [0, 40], [130, 60], { ...clamp, easing: ease })} r={24} fill={c} opacity={0.9} />
    <P d="M0 150 Q50 110 100 150 T200 140" p={prog(f, 0, 16)} c={c} />
    <P d="M0 180 Q60 150 120 180 T200 176" p={prog(f, 6, 16)} c={c} />
    <g style={{ translate: `${interpolate(f, [10, 90], [-10, 50], clamp)}px 0px` }}>
      <Person x={50} y={110} s={0.55} c={c} p={prog(f, 10, 10)} />
    </g>
  </Svg>
);

// 10 — Two people come together, heart appears
const TwoPeople: React.FC<IconProps> = ({ f, c }) => {
  const m = interpolate(f, [0, 20], [0, 1], { ...clamp, easing: ease });
  return (
    <Svg>
      <Person x={40 + 32 * m} y={130} c={c} />
      <Person x={160 - 32 * m} y={130} c={c} />
      <path d={HEART} fill={c} transform="translate(80 10) scale(0.2)" style={{ transformOrigin: "100px 30px", scale: String(popIn(f, 20)) }} />
    </Svg>
  );
};

// 11 — Eye with falling tears
const Tears: React.FC<IconProps> = ({ f, c }) => (
  <Svg>
    <P d="M30 70 Q100 10 170 70 Q100 130 30 70 Z" p={prog(f, 0, 14)} c={c} />
    <circle cx={100} cy={70} r={18 * popIn(f, 8)} fill={c} />
    {[0, 1, 2].map((i) => {
      const loop = (f - 12 - i * 9 + 60) % 27;
      const y = 104 + loop * 3.4;
      return f > 12 + i * 9 ? (
        <path key={i} transform={`translate(${92 + i * 8} ${y}) scale(0.9)`} d="M0 -12 Q9 2 0 10 Q-9 2 0 -12 Z" fill={c} opacity={1 - loop / 27} />
      ) : null;
    })}
  </Svg>
);

// 12 — Drops rising towards the light
const DropsRise: React.FC<IconProps> = ({ f, c }) => (
  <Svg>
    <circle cx={100} cy={30} r={22 + Math.sin(f / 4) * 4} fill={c} opacity={popIn(f, 0)} />
    {new Array(5).fill(0).map((_, i) => {
      const loop = (f + i * 7) % 35;
      const y = 180 - loop * 4;
      return <path key={i} transform={`translate(${60 + i * 20} ${y}) rotate(180)`} d="M0 -12 Q9 2 0 10 Q-9 2 0 -12 Z" fill={c} opacity={loop / 35} />;
    })}
    <P d="M100 170 L100 70 M84 86 L100 70 L116 86" p={prog(f, 4, 14)} c={c} />
  </Svg>
);

// 13 — Candle flame (prayer)
const Flame: React.FC<IconProps> = ({ f, c }) => (
  <Svg>
    <circle cx={100} cy={80} r={48 + Math.sin(f / 3) * 6} fill={c} opacity={0.15} />
    <P d="M78 110 H122 V186 H78 Z" p={prog(f, 0, 14)} c={c} />
    <path
      d="M100 40 Q126 74 112 94 Q100 108 88 94 Q74 74 100 40 Z"
      fill={c}
      style={{ transformOrigin: "100px 104px", scale: `${1 + Math.sin(f / 2.2) * 0.06} ${popIn(f, 8) * (1 + Math.sin(f / 1.7) * 0.1)}` }}
    />
  </Svg>
);

// 14 — Light from above on a figure with lifted hands
const SunRays: React.FC<IconProps> = ({ f, c }) => (
  <Svg>
    {new Array(7).fill(0).map((_, i) => (
      <P key={i} d={`M100 10 L${30 + i * 23} 150`} p={prog(f, i * 2, 14)} c={c} w={3} style={{ opacity: 0.4 + 0.3 * Math.sin(f / 5 + i) }} />
    ))}
    <circle cx={100} cy={10} r={20} fill={c} />
    <Person x={100} y={150} s={0.8} c={c} p={prog(f, 10, 12)} arms="up" />
  </Svg>
);

// 15 — A door opening with light pouring out
const Door: React.FC<IconProps> = ({ f, c }) => {
  const o = interpolate(f, [8, 28], [0, 1], { ...clamp, easing: ease });
  return (
    <Svg>
      <polygon points={`60,30 140,30 ${140 + 50 * o},190 ${60 - 50 * o},190`} fill={c} opacity={0.25 * o} />
      <rect x={60} y={30} width={80} height={150} fill={c} opacity={o * 0.9} />
      <P d="M54 186 V24 H146 V186" p={prog(f, 0, 12)} c={c} />
      <g style={{ transformOrigin: "60px 105px", scale: `${1 - o * 0.75} 1` }}>
        <rect x={60} y={30} width={80} height={150} fill="#2B331F" stroke={c} strokeWidth={SW} />
        <circle cx={126} cy={110} r={5} fill={c} />
      </g>
    </Svg>
  );
};

// 16 — Personal invitation: envelope opens, letter "VOCÊ" rises
const Envelope: React.FC<IconProps> = ({ f, c, c2 }) => {
  const open = interpolate(f, [10, 20], [1, -1], clamp);
  const rise = interpolate(f, [18, 32], [0, -56], { ...clamp, easing: ease });
  return (
    <Svg>
      <g style={{ translate: `0px ${rise}px` }}>
        <rect x={48} y={90} width={104} height={80} rx={6} fill={c} />
        <text x={100} y={138} textAnchor="middle" fontSize={22} fontWeight={900} fill={c2} fontFamily="Inter Tight">
          VOCÊ
        </text>
      </g>
      <rect x={30} y={100} width={140} height={90} rx={8} fill={c2} stroke={c} strokeWidth={SW} />
      <path d="M30 100 L100 150 L170 100" fill="none" stroke={c} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M30 100 L100 50 L170 100" fill={c2} stroke={c} strokeWidth={SW} strokeLinejoin="round" style={{ transformOrigin: "100px 100px", scale: `1 ${open}` }} />
    </Svg>
  );
};

// 17 — Label stamped with a big X
const XStamp: React.FC<IconProps> = ({ f, c }) => (
  <Svg>
    <g style={{ rotate: "-8deg", transformOrigin: "100px 100px", scale: String(popIn(f, 0)) }}>
      <P d="M30 70 H140 L170 100 L140 130 H30 Z" p={1} c={c} />
      <circle cx={140} cy={100} r={7} fill={c} />
      <P d="M48 100 H110" p={prog(f, 6, 10)} c={c} w={5} />
    </g>
    <P d="M40 40 L160 160" p={prog(f, 26, 7)} c={c} w={14} />
    <P d="M160 40 L40 160" p={prog(f, 31, 7)} c={c} w={14} />
  </Svg>
);

// 18 — Chain breaks apart: freedom
const ChainBreak: React.FC<IconProps> = ({ f, c }) => {
  const s = interpolate(f, [22, 32], [0, 1], { ...clamp, easing: ease });
  const shake = f < 22 ? Math.sin(f * 2.5) * 2 * (f / 22) : 0;
  return (
    <Svg>
      <g style={{ translate: `${-30 * s + shake}px ${10 * s}px`, rotate: `${-12 * s}deg`, transformOrigin: "70px 100px" }}>
        <rect x={20} y={80} width={80} height={40} rx={20} fill="none" stroke={c} strokeWidth={10} />
      </g>
      <g style={{ translate: `${30 * s - shake}px ${-10 * s}px`, rotate: `${12 * s}deg`, transformOrigin: "130px 100px" }}>
        <rect x={100} y={80} width={80} height={40} rx={20} fill="none" stroke={c} strokeWidth={10} />
      </g>
      {s > 0
        ? new Array(8).fill(0).map((_, i) => {
            const a = (i / 8) * Math.PI * 2;
            const r = 10 + s * 50;
            return <Sparkle key={i} x={100 + Math.cos(a) * r} y={100 + Math.sin(a) * r} r={0.8 * (1 - s * 0.6)} c={c} />;
          })
        : null}
    </Svg>
  );
};

// 19 — Crown and sparkles (Jesus é maravilhoso)
const Crown: React.FC<IconProps> = ({ f, c }) => (
  <Svg>
    <P d="M30 150 L40 70 L75 110 L100 50 L125 110 L160 70 L170 150 Z" p={prog(f, 0, 16)} c={c} w={9} />
    <P d="M30 170 H170" p={prog(f, 10, 10)} c={c} w={9} />
    {[
      [30, 30],
      [170, 36],
      [100, 20],
      [190, 110],
      [10, 110],
    ].map(([x, y], i) => (
      <Sparkle key={i} x={x} y={y} r={popIn(f, 12 + i * 3) * (1 + 0.3 * Math.sin(f / 3 + i))} rot={f * 3} c={c} />
    ))}
  </Svg>
);

// 20 — Spinning globe with a pin dropping
const Globe: React.FC<IconProps> = ({ f, c }) => {
  const phase = f / 12;
  const pin = interpolate(f, [16, 28], [-120, 0], { ...clamp, easing: Easing.bounce });
  return (
    <Svg>
      <circle cx={100} cy={110} r={70} fill="none" stroke={c} strokeWidth={SW} opacity={popIn(f, 0)} />
      {[0, 1, 2].map((i) => (
        <ellipse key={i} cx={100} cy={110} rx={Math.abs(Math.cos(phase + (i * Math.PI) / 3)) * 70} ry={70} fill="none" stroke={c} strokeWidth={4} opacity={0.6} />
      ))}
      <P d="M32 90 H168 M32 130 H168" p={prog(f, 4, 12)} c={c} w={4} />
      <g style={{ translate: `0px ${pin}px` }} opacity={f > 16 ? 1 : 0}>
        <path d="M112 118 C 96 96, 96 80, 112 74 C 128 80, 128 96, 112 118 Z" fill={c} stroke="#2B331F" strokeWidth={3} />
        <circle cx={112} cy={88} r={5} fill="#2B331F" />
      </g>
    </Svg>
  );
};

// 21 — Hourglass flipping
const Hourglass: React.FC<IconProps> = ({ f, c }) => {
  const sand = interpolate(f, [4, 40], [0, 1], clamp);
  const flip = interpolate(f, [42, 54], [0, 180], { ...clamp, easing: ease });
  return (
    <Svg>
      <g style={{ transformOrigin: "100px 100px", rotate: `${flip}deg`, scale: String(popIn(f, 0)) }}>
        <P d="M56 30 H144 M56 170 H144 M64 30 C64 80, 136 80, 136 100 C136 120, 64 120, 64 170 M136 30 C136 80, 64 80, 64 100 C64 120, 136 120, 136 170" p={1} c={c} />
        <polygon points={`${72 + sand * 26},${44 + sand * 40} ${128 - sand * 26},${44 + sand * 40} 100,92`} fill={c} />
        <polygon points={`100,${164 - sand * 40} ${70},164 130,164`} fill={c} />
        <line x1={100} y1={92} x2={100} y2={164} stroke={c} strokeWidth={3} strokeDasharray="4 6" strokeDashoffset={-f * 2} />
      </g>
    </Svg>
  );
};

// 22 — Father and child walking together
const BigSmall: React.FC<IconProps> = ({ f, c }) => {
  const bob = Math.abs(Math.sin(f / 4)) * 4;
  return (
    <Svg>
      <g style={{ translate: `0px ${-bob}px` }}>
        <Person x={80} y={120} s={1.15} c={c} p={prog(f, 0, 12)} />
      </g>
      <g style={{ translate: `0px ${-Math.abs(Math.sin(f / 4 + 1)) * 4}px` }}>
        <Person x={140} y={150} s={0.7} c={c} p={prog(f, 6, 12)} arms="up" />
      </g>
      <P d="M100 122 Q115 112 126 120" p={prog(f, 16, 8)} c={c} w={5} />
      <P d="M10 192 H190" p={prog(f, 0, 20)} c={c} w={4} />
    </Svg>
  );
};

// 23 — Heart embracing a group of people
const HeartGroup: React.FC<IconProps> = ({ f, c }) => (
  <Svg>
    <g style={{ transformOrigin: "100px 100px", scale: String(1 + Math.max(0, Math.sin(f / 4)) * 0.05) }}>
      <P d={HEART} p={prog(f, 14, 24)} c={c} w={8} />
    </g>
    <g transform="translate(0 6)">
      <Person x={74} y={112} s={0.5} c={c} p={popIn(f, 0)} />
      <Person x={100} y={104} s={0.6} c={c} p={popIn(f, 4)} />
      <Person x={126} y={112} s={0.5} c={c} p={popIn(f, 8)} />
    </g>
  </Svg>
);

export const ICONS: React.FC<IconProps>[] = [
  Cross,
  HeartCrack,
  BarsFall,
  Blocks,
  Checklist,
  HeroHeart,
  Gears,
  ECG,
  Footprints,
  Desert,
  TwoPeople,
  Tears,
  DropsRise,
  Flame,
  SunRays,
  Door,
  Envelope,
  XStamp,
  ChainBreak,
  Crown,
  Globe,
  Hourglass,
  BigSmall,
  HeartGroup,
];

export { Cross as CrossIcon, Sparkle };
