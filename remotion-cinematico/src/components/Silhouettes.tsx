// recortes em contraluz. origem: pés (ou base) no ponto (0, 0)
const BODY = '#150f09';
const rim = 'drop-shadow(-4px -3px 1px rgba(255,196,118,0.85)) drop-shadow(0 0 22px rgba(255,170,80,0.3))';

type Place = { x: number; y: number; s?: number; flip?: boolean };
const Shape = ({ x, y, s = 1, flip = false, children }: Place & { children: React.ReactNode }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} fill={BODY} style={{ filter: rim }}>{children}</g>
);
const Shadow = ({ w }: { w: number }) => <ellipse rx={w} ry={w * 0.09} fill="rgba(0,0,0,0.6)" />;

export const Elder = ({ sway = 0, ...p }: Place & { sway?: number }) => (
  <Shape {...p}>
    <Shadow w={120} />
    <path d="M-78 0 C-62 -120 -66 -230 -40 -318 C-20 -346 28 -346 46 -316 C70 -230 58 -110 82 0 Z" />
    <path d={`M-40 -316 C-96 -240 ${-100 + sway} -120 ${-116 + sway} -18 L-60 -10 Z`} />
    <path d="M-30 -362 C-34 -428 46 -434 48 -374 C62 -366 50 -352 46 -350 C48 -312 24 -280 6 -292 C-8 -304 -26 -326 -30 -362 Z" />
    <path d="M30 -280 L108 -216 L96 -196 L22 -240 Z" />
    <rect x="100" y="-372" width="13" height="372" rx="6" />
  </Shape>
);

// rapaz: sem barba e sem cajado
export const Youth = (p: Place) => (
  <Shape {...p}>
    <Shadow w={90} />
    <path d="M-30 0 L-38 -104 C-44 -170 -40 -230 -22 -262 C-4 -282 28 -280 40 -258 C50 -220 46 -168 38 -104 L46 0 L18 0 L6 -82 L-4 0 Z" />
    <path d="M-10 -296 C-16 -356 48 -362 48 -312 L58 -296 L46 -294 C46 -272 30 -262 14 -266 C-2 -272 -8 -282 -10 -296 Z" />
    <path d="M26 -246 L78 -176 L64 -164 L14 -212 Z" />
  </Shape>
);

export const Woman = ({ bow = 0, ...p }: Place & { bow?: number }) => (
  <Shape {...p}>
    <Shadow w={105} />
    {/* vestido com cintura e barra em movimento */}
    <path d="M-82 0 C-58 -80 -40 -160 -30 -206 C-44 -250 -40 -288 -18 -306 L26 -304 C44 -280 42 -240 32 -206 C52 -140 62 -70 88 0 Q40 -14 2 -4 Q-40 -16 -82 0 Z" />
    <path d="M18 -276 C40 -250 60 -226 84 -214 L80 -198 C52 -204 28 -218 8 -240 Z" />
    <g transform={`rotate(${bow} 0 -300)`}>
      {/* véu caindo nas costas e rosto de perfil */}
      <path d="M-4 -398 C-52 -396 -58 -340 -62 -296 C-66 -250 -86 -200 -92 -168 C-60 -182 -30 -236 -20 -292 L10 -310 C-2 -330 -2 -364 22 -378 C18 -392 8 -398 -4 -398 Z" />
      <path d="M2 -386 C28 -390 40 -372 40 -356 L50 -340 L39 -336 C40 -318 30 -306 16 -304 L14 -292 L-8 -296 C-14 -330 -18 -372 2 -386 Z" />
    </g>
  </Shape>
);

export const Tent = ({ glow = 1, ...p }: Place & { glow?: number }) => (
  <Shape {...p}>
    <path d="M-250 0 Q-150 -170 0 -300 Q150 -170 250 0 Z" />
    <path d="M-62 0 L0 -188 L62 0 Z" fill={`rgba(255,186,90,${0.85 * glow})`} />
  </Shape>
);

export const House = (p: Place) => (
  <Shape {...p}>
    <path d="M-150 0 L-150 -300 L-168 -300 L-168 -334 L168 -334 L168 -300 L150 -300 L150 0 Z" />
    <rect x="-40" y="-180" width="80" height="180" rx="36" fill="#ffc774" />
  </Shape>
);

export const Idol = ({ horns = false, ...p }: Place & { horns?: boolean }) => (
  <Shape {...p}>
    <path d="M-70 0 L-70 -26 L-46 -26 L-30 -200 L30 -200 L46 -26 L70 -26 L70 0 Z" />
    <circle cy="-236" r="46" />
    {horns ? <path d="M-40 -262 L-76 -338 L-10 -278 Z M40 -262 L76 -338 L10 -278 Z" /> : null}
    <circle cx="-16" cy="-238" r="7" fill="#ff8a2a" />
    <circle cx="16" cy="-238" r="7" fill="#ff8a2a" />
  </Shape>
);

export const Cradle = ({ rock = 0, ...p }: Place & { rock?: number }) => (
  <Shape {...p}>
    <g transform={`rotate(${rock} 0 -80)`}>
      <path d="M-160 -150 L160 -150 L122 -34 L-122 -34 Z" />
      <path d="M-150 -34 Q0 40 150 -34" fill="none" stroke={BODY} strokeWidth="22" strokeLinecap="round" />
    </g>
  </Shape>
);

export const Baby = (p: Place) => (
  <g transform={`translate(${p.x} ${p.y}) scale(${p.s ?? 1})`}>
    <circle r="150" fill="url(#halo)" />
    <ellipse cy="14" rx="76" ry="44" fill="#eadfc0" transform="rotate(-10)" />
    <circle cx="-56" cy="-10" r="34" fill="#9c6843" />
    <path d="M-10 -24 Q-30 18 -16 52 M26 -28 Q6 16 20 50" stroke="#a8894f" strokeWidth="6" fill="none" />
  </g>
);

export const Wood = (p: Place) => (
  <Shape {...p}>
    {[0, 1, 2, 3, 4].map((i) => (
      <rect key={i} x={-90 + (i % 2) * 12} y={-90 + i * 18} width="175" height="17" rx="8" fill={i % 2 ? '#7a4e28' : '#5a381c'} />
    ))}
  </Shape>
);

export const Altar = (p: Place) => (
  <Shape {...p}>
    {[[-120, -50, 90], [-25, -50, 80], [60, -50, 75], [-85, -98, 85], [5, -98, 90], [-40, -142, 95]].map(([x, y, w]) => (
      <rect key={`${x}${y}`} x={x} y={y} width={w} height="48" rx="18" />
    ))}
  </Shape>
);
