import { AbsoluteFill, interpolate, random, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { Art } from '../scenes';
import { CREAM, FONT, INK, LIME } from '../theme';
import { Altar, Baby, Cradle, Elder, House, Idol, Tent, Woman, Wood, Youth } from './Silhouettes';

const FLOOR = 1610;

// selo que entra com mola; "at" é contado a partir do início da cena, em segundos
const Card = ({ children, at, y, x = 540, size = 92, color = LIME, tilt = -2 }: {
  children: string; at: number; y: number; x?: number; size?: number; color?: string; tilt?: number;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - at * fps, fps, config: { damping: 12, stiffness: 140, mass: 0.7 } });
  if (frame < at * fps) return null;
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${tilt}deg) scale(${p})`,
        background: color, color: INK, fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1,
        padding: `${size * 0.22}px ${size * 0.42}px`, borderRadius: 26, whiteSpace: 'nowrap',
        boxShadow: '0 22px 40px rgba(0,0,0,0.45)',
      }}
    >
      {children}
    </div>
  );
};

export const SceneArt = ({ art }: { art: Art }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const walk = (a: number, b: number, from = 0, to = 3) => interpolate(t, [from, to], [a, b], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const bob = (speed = 7, amp = 5) => Math.abs(Math.sin(t * speed)) * -amp;
  const breathe = 4 * Math.sin(t * 2);
  const rise = (at: number) => spring({ frame: frame - at * fps, fps, config: { damping: 14 } });

  const drawings: Record<Art, React.ReactNode> = {
    journey: (<><House x={190} y={FLOOR - 70} /><Elder x={walk(380, 700, 2, 5.2)} y={FLOOR + bob()} s={1.25} sway={14 * Math.sin(t * 5)} /></>),
    title: null,
    abram: (<><Tent x={210} y={FLOOR - 70} s={0.95} /><Elder x={650} y={FLOOR + breathe} s={1.6} /></>),
    idols: (
      <>
        {[[230, 1.1, 0.2], [540, 1.55, 0.4], [850, 1.1, 0.6]].map(([x, s, at], i) => (
          <Idol key={x} x={x} y={1470 + (1 - rise(at)) * 500} s={s} horns={i === 1} />
        ))}
        <Woman x={240} y={FLOOR + 90} s={0.9} bow={18} />
      </>
    ),
    call: <Elder x={540} y={FLOOR + 30 + breathe} s={1.55} />,
    road: (<><House x={830} y={1500} s={0.45 * rise(3.8)} /><Elder x={walk(300, 540, 3, 4.6)} y={FLOOR + 20 + (t > 3 && t < 4.6 ? bob() : 0)} s={1.3} /></>),
    nation: (
      <>
        {Array.from({ length: 90 }, (_, i) => {
          const row = Math.floor(i / 10);
          const p = rise(1.1 + i * 0.012);
          return (
            <g key={i} transform={`translate(${70 + (i % 10) * 100 + (row % 2) * 45} ${1230 + row * 68}) scale(${p})`} fill="#ffdf9e" style={{ filter: 'drop-shadow(0 0 12px rgba(255,180,80,0.9))' }}>
              <circle cy="-48" r="11" />
              <path d="M-18 0 L0 -36 L18 0 Z" />
            </g>
          );
        })}
      </>
    ),
    cradle: (<><Woman x={300} y={FLOOR} s={1.4} bow={16} /><Cradle x={740} y={FLOOR - 40} rock={6 * Math.sin(t * 2)} /></>),
    stars: (
      <>
        {Array.from({ length: 170 }, (_, i) => (
          <circle key={i} cx={random(`sx${i}`) * 1080} cy={150 + random(`sy${i}`) * 950} r={(1.5 + 3 * random(`sr${i}`)) * rise(3.1 + random(`sd${i}`) * 1.6)} fill="#fff4d6" opacity={0.55 + 0.45 * Math.sin(t * 3 + i)} />
        ))}
        <Tent x={250} y={FLOOR} s={1.05} glow={0.7} />
        <Elder x={walk(330, 690, 1.3, 2.6)} y={FLOOR + 40} s={1.3} />
      </>
    ),
    hagar: (
      <>
        <Tent x={540} y={1470} s={0.65} />
        <Woman x={250} y={FLOOR + 40} s={1.25} bow={14} />
        <Woman x={walk(1200, 800, 1.6, 2.7)} y={FLOOR + 40} s={1.25} flip />
        {t > 4 ? <Baby x={650} y={1290} s={rise(4) * 0.9} /> : null}
        <path d="M540 640 L480 820 L590 960 L500 1150 L600 1320 L500 1500 L570 1700" fill="none" stroke="#ff7a2a" strokeWidth="11" strokeDasharray="1500" strokeDashoffset={walk(1500, 0, 5.3, 6.5)} style={{ filter: 'drop-shadow(0 0 16px #ff5a14)' }} />
      </>
    ),
    newName: <Elder x={540} y={FLOOR + 40 + breathe} s={1.6} />,
    laughter: (<><Tent x={720} y={FLOOR + 40} s={1.8} /><Woman x={720} y={FLOOR} s={1.05} /><Elder x={210} y={FLOOR + 50} s={1.25} /></>),
    question: (<><Tent x={830} y={FLOOR} s={0.75} /><Elder x={380} y={FLOOR + 50 + breathe} s={1.4} /></>),
    isaac: (
      <>
        <Elder x={250} y={FLOOR + 50} s={1.3} />
        <Woman x={850} y={FLOOR + 50} s={1.25} flip />
        {t > 3 ? <Baby x={540} y={1240 + breathe} s={rise(3) * 1.5} /> : null}
      </>
    ),
    wait: <Elder x={walk(420, 680, 0.4, 3.4)} y={walk(1660, 1500, 0.4, 3.4) + bob()} s={walk(1.3, 0.95, 0.4, 3.4)} />,
    guide: null,
    next: (<><Altar x={540} y={1420} s={1.6} /><Wood x={540} y={1190 + 6 * Math.sin(t * 2)} s={1.3} /></>),
    wood: (
      <>
        <path d="M-60 1920 Q420 1620 860 1100 L1140 1150 L1140 1920 Z" fill="#171a0c" />
        <Altar x={880} y={1110} s={0.8} />
        <g transform={`translate(${walk(240, 530, 0, 2.6)} ${walk(1700, 1430, 0, 2.6) + bob()})`}>
          <Youth x={0} y={0} s={1.3} />
          <Wood x={-55} y={-230} s={0.95} />
        </g>
      </>
    ),
    brand: null,
  };

  const cards: Partial<Record<Art, React.ReactNode>> = {
    journey: <Card at={0.05} y={860} x={330} size={110} color={CREAM}>75 anos</Card>,
    title: (
      <>
        <Card at={2} y={860} size={170}>BLOCO 2</Card>
        <Card at={2.7} y={1100} size={96} color={CREAM} tilt={1.5}>EPISÓDIO 1</Card>
        <Card at={4.3} y={1330} size={70} tilt={-1}>SEGUIR</Card>
      </>
    ),
    idols: <Card at={1.2} y={900} size={72} color={CREAM} tilt={1.5}>outros deuses</Card>,
    nation: <Card at={0.4} y={900} size={96} color={CREAM}>PROMESSA</Card>,
    newName: <Card at={2.9} y={900} size={130}>ABRAÃO</Card>,
    laughter: (<><Card at={2.2} y={1000} x={560} size={90}>ha</Card><Card at={2.45} y={900} x={780} size={120} tilt={2}>ha</Card></>),
    question: <Card at={1.4} y={930} size={240} color={CREAM}>?</Card>,
    next: (<><Card at={0.3} y={820} size={60} color={CREAM}>BLOCO 2 · EP. 2</Card><Card at={1.3} y={1560} size={84}>ISAQUE NO ALTAR</Card></>),
  };

  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <radialGradient id="halo"><stop offset="0" stopColor="#ffd68a" stopOpacity="0.85" /><stop offset="1" stopColor="#ffb454" stopOpacity="0" /></radialGradient>
        </defs>
        {drawings[art]}
      </svg>
      {cards[art]}
      {art === 'brand' ? (
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 130, lineHeight: 1.02, textAlign: 'center', color: CREAM, transform: `scale(${0.85 + 0.15 * rise(0.2)})`, opacity: rise(0.2) }}>
          <span style={{ color: LIME }}>O BAIANO</span>
          <span>CRISTÃO™</span>
          <span style={{ fontSize: 36, fontWeight: 600, opacity: 0.7, marginTop: 24 }}>Gênesis 11–21</span>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
