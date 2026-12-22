import { loadFont } from "@remotion/fonts";
import { Audio } from "@remotion/media";
import { useWindowedAudioData, visualizeAudio } from "@remotion/media-utils";
import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  Interactive,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BRAND, OUTRO_START, Phrase, PHRASES, parseWords, Word } from "./data";
import { BeatLayer, SecondPop, TransitionOverlay } from "./fx";
import { CrossIcon, ICONS, ICON_MAP, Sparkle } from "./icons";

const FONT = "Inter Tight";
for (const weight of ["600", "800", "900"]) {
  for (const subset of ["latin", "latin-ext"]) {
    loadFont({
      family: FONT,
      url: staticFile(`fonts/inter-tight-${subset}-${weight}-normal.woff2`),
      weight,
    });
  }
}

const AUDIO = staticFile("audio.wav");
const WHOOSHES = ["sfx/whoosh-short.wav", "sfx/swipe.wav", "sfx/transition-smooth-whoosh.wav"];

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
const back = Easing.bezier(0.34, 1.56, 0.64, 1);

const heroColorOf = (p: Phrase) => (p.bg === "lime" ? BRAND.lime : BRAND.orange);

// ---------- Timeline ----------
type Slot = { phrase: Phrase; words: Word[]; from: number; dur: number; index: number };
const buildSlots = (fps: number): Slot[] =>
  PHRASES.map((p, i) => {
    const from = Math.max(0, Math.round((p.times[0] - 0.12) * fps));
    const next = PHRASES[i + 1] ? PHRASES[i + 1].times[0] - 0.12 : OUTRO_START + 0.8;
    return { phrase: p, words: parseWords(p), from, dur: Math.max(10, Math.round(next * fps) - from), index: i };
  });

const keywordOf = (words: Word[]) => {
  const w = words.find((x) => x.accent) ?? [...words].sort((a, b) => b.text.length - a.text.length)[0];
  return w.text.replace(/[.,:?!]/g, "").toUpperCase();
};

// ---------- Background ----------
const Background: React.FC<{ energy: number; hero: number; heroColor: string; frame: number; glow: string }> = ({
  energy,
  hero,
  heroColor,
  frame,
  glow,
}) => (
  <AbsoluteFill style={{ backgroundColor: BRAND.olive }}>
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at ${50 + Math.sin(frame / 50) * 10}% ${44 + Math.cos(frame / 70) * 6}%, rgba(${glow},${0.08 + energy * 0.22}) 0%, rgba(${glow},0) 55%)`,
      }}
    />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 40%, ${BRAND.oliveDeep} 100%)` }} />
    <AbsoluteFill style={{ backgroundColor: heroColor, opacity: hero }} />
  </AbsoluteFill>
);

const Grain: React.FC<{ frame: number }> = ({ frame }) => (
  <svg width="100%" height="100%" style={{ position: "absolute", opacity: 0.1, mixBlendMode: "overlay", pointerEvents: "none" }}>
    <filter id="grain">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 8} />
    </filter>
    <rect width="100%" height="100%" filter="url(#grain)" />
  </svg>
);

// ---------- Header ----------
const Header: React.FC<{ dark: number }> = ({ dark }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Interactive.Div
      name="Header"
      style={{
        position: "absolute",
        top: 170,
        left: 0,
        right: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        fontFamily: FONT,
        opacity: interpolate(frame, [0, 0.5 * fps], [0, 1], clamp),
        translate: interpolate(frame, [0, 0.7 * fps], ["0px -40px", "0px 0px"], { ...clamp, easing: easeOut }),
      }}
    >
      <div style={{ fontSize: 44, fontWeight: 900, letterSpacing: "-0.025em", color: dark > 0.5 ? BRAND.olive : BRAND.lime }}>
        O Baiano Cristão<sup style={{ fontSize: 17, marginLeft: 4, color: dark > 0.5 ? BRAND.olive : BRAND.orange }}>TM</sup>
      </div>
      <div style={{ marginTop: 4, fontSize: 18, fontWeight: 600, letterSpacing: "0.18em", color: dark > 0.5 ? BRAND.olive : BRAND.limeMuted }}>
        CONTEÚDO CRISTÃO | PARCERIAS COM IGREJAS
      </div>
    </Interactive.Div>
  );
};

// ---------- Phrase scene ----------
const ENTER = ["whip", "zoom", "drop", "flip", "iris", "slice"] as const;

const PhraseScene: React.FC<{ slot: Slot; fps: number }> = ({ slot, fps }) => {
  const f = useCurrentFrame();
  const { phrase, words, dur, index } = slot;
  const style = phrase.style ?? "normal";
  const isHero = style === "hero";
  const isQuote = style === "quote";
  const layoutB = !isHero && index % 3 === 2; // text on top, illustration below
  const boxAccent = index % 2 === 1;
  const wordAnim = index % 5;
  const enter = ENTER[index % ENTER.length];
  const startSec = slot.from / fps;

  // Enter transition (10 frames)
  const e = interpolate(f, [0, 10], [0, 1], { ...clamp, easing: easeOut });
  const enterStyle: React.CSSProperties =
    enter === "whip"
      ? { translate: `${(1 - e) * 900}px 0px`, filter: `blur(${(1 - e) * 24}px)` }
      : enter === "zoom"
        ? { scale: String(1 + (1 - e) * 1.6), filter: `blur(${(1 - e) * 20}px)`, opacity: e }
        : enter === "drop"
          ? { translate: `0px ${interpolate(f, [0, 12], [-700, 0], { ...clamp, easing: back })}px` }
          : enter === "flip"
            ? { transform: `perspective(1400px) rotateX(${(1 - e) * 85}deg)`, opacity: e }
            : enter === "iris"
              ? { clipPath: `circle(${e * 120}% at 50% 45%)` }
              : { clipPath: `inset(0 0 ${(1 - e) * 100}% 0)`, translate: `0px ${(1 - e) * -80}px` };

  // Exit (last 6 frames)
  const x = interpolate(f, [dur - 6, dur], [0, 1], { ...clamp, easing: Easing.bezier(0.7, 0, 0.84, 0) });
  const exitStyle: React.CSSProperties =
    index % 2 === 0
      ? { opacity: 1 - x, scale: String(1 + x * 0.5), filter: `blur(${x * 18}px)` }
      : { opacity: 1 - x, translate: `${-x * 700}px 0px`, filter: `blur(${x * 18}px)` };

  const Icon = (phrase.icon && ICON_MAP[phrase.icon]) || ICONS[index % ICONS.length];
  const iconMain = isHero ? BRAND.olive : BRAND.lime;
  const iconAccent = isHero ? BRAND.oliveDeep : BRAND.orange;
  const iconFloat = Math.sin(f / 9) * 14;
  const iconTilt = Math.sin(f / 13) * 5;
  const iconPop = interpolate(f, [2, 14], [0, 1], { ...clamp, easing: back });

  const longest = Math.max(...words.map((w) => w.text.length));
  const fontSize = isHero ? Math.min(180, Math.floor(880 / (longest * 0.66))) : isQuote ? 120 : words.length > 9 ? 84 : 96;

  const textBlock = (
    <div
      style={{
        fontFamily: FONT,
        fontWeight: isHero ? 900 : 800,
        fontSize,
        lineHeight: 1.04,
        letterSpacing: "-0.045em",
        textAlign: "center",
        textTransform: isHero ? "uppercase" : "none",
        maxWidth: 940,
      }}
    >
      {words.map((w, i) => {
        const t = f - ((w.start - startSec) * fps - 2);
        const a = interpolate(t, [0, 9], [0, 1], { ...clamp, easing: easeOut });
        const spring = interpolate(t, [0, 5, 11], [isHero ? 1.7 : 1.35, 0.92, 1], clamp);
        const anim: React.CSSProperties =
          wordAnim === 0
            ? { translate: `0px ${(1 - a) * 60}px`, filter: `blur(${(1 - a) * 10}px)` }
            : wordAnim === 1
              ? { scale: String(a === 0 ? 0 : spring) }
              : wordAnim === 2
                ? { translate: `${(1 - a) * -120}px 0px`, rotate: `${(1 - a) * -12}deg` }
                : wordAnim === 3
                  ? { translate: `0px ${(1 - a) * -90}px`, scale: String(a === 0 ? 0 : spring) }
                  : { scale: String(1 + (1 - a) * 1.2), filter: `blur(${(1 - a) * 14}px)` };
        const strike = interpolate(t, [10, 20], [0, 100], { ...clamp, easing: Easing.bezier(0.65, 0, 0.35, 1) });
        const box = interpolate(t, [2, 10], [0, 100], { ...clamp, easing: easeOut });
        const useBox = w.accent && (boxAccent || isHero);
        // Palette: cream body text, orange accent words (box or underline), lime for secondary details.
        const color = isHero
          ? w.accent
            ? BRAND.lime
            : BRAND.oliveDeep
          : useBox
            ? BRAND.oliveDeep
            : w.accent
              ? BRAND.orange
              : BRAND.cream;
        const boxColor = isHero ? BRAND.olive : BRAND.orange;
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              position: "relative",
              margin: "0 0.12em",
              color,
              opacity: a > 0 ? 1 : 0,
              zIndex: 1,
              ...anim,
            }}
          >
            {useBox ? (
              <span
                style={{
                  position: "absolute",
                  left: "-0.1em",
                  right: "-0.1em",
                  top: "0.06em",
                  bottom: "-0.02em",
                  backgroundColor: boxColor,
                  borderRadius: 12,
                  zIndex: -1,
                  clipPath: `inset(0 ${100 - box}% 0 0)`,
                  rotate: "-2deg",
                  boxShadow: isHero ? undefined : "0 0 40px rgba(255,122,31,0.45)",
                }}
              />
            ) : null}
            {w.text}
            {w.accent && !useBox ? (
              <span
                style={{
                  position: "absolute",
                  left: 0,
                  bottom: "-0.02em",
                  height: 8,
                  borderRadius: 4,
                  width: `${box}%`,
                  backgroundColor: BRAND.lime,
                }}
              />
            ) : null}
            {w.strike ? (
              <span
                style={{
                  position: "absolute",
                  left: -8,
                  top: "52%",
                  height: 14,
                  width: `calc(${strike}% + 16px)`,
                  backgroundColor: BRAND.orange,
                  borderRadius: 7,
                  rotate: "-4deg",
                }}
              />
            ) : null}
          </span>
        );
      })}
    </div>
  );

  const icon = (size: number, opacity = 1) => (
    <div
      style={{
        width: size,
        height: size,
        opacity,
        translate: `0px ${iconFloat}px`,
        rotate: `${iconTilt + (1 - iconPop) * -30}deg`,
        scale: String(iconPop),
        filter: isHero ? undefined : "drop-shadow(0 0 30px rgba(255,122,31,0.35))",
      }}
    >
      <Icon f={f} c={iconMain} a={iconAccent} />
    </div>
  );

  const photoFrame = (size: number) => {
    const kb = interpolate(f, [0, dur], [1.0, 1.16], clamp);
    const tilt = index % 2 === 0 ? -3 : 3;
    const aspect = phrase.photoAspect ?? 1;
    const w = aspect > 1 ? Math.min(840, size * 1.9) : size;
    const h = w / aspect;
    return (
      <div
        style={{
          width: w,
          height: h,
          position: "relative",
          translate: `0px ${iconFloat * 0.5}px`,
          rotate: `${tilt + (1 - iconPop) * -20}deg`,
          scale: String(iconPop),
        }}
      >
        <div style={{ position: "absolute", inset: 0, translate: "16px 16px", borderRadius: 44, background: BRAND.orange }} />
        <div style={{ position: "absolute", inset: 0, borderRadius: 44, overflow: "hidden", border: `8px solid ${BRAND.lime}`, background: BRAND.oliveDeep }}>
          <Img
            src={staticFile(`photos/${phrase.photo}`)}
            style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: phrase.photoPos ?? "50% 25%", scale: String(kb), filter: "saturate(1.08) contrast(1.05)" }}
          />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(43,51,31,0) 55%, rgba(43,51,31,0.55) 100%)" }} />
        </div>
        <div style={{ position: "absolute", right: -34, bottom: -34, width: size * 0.36, height: size * 0.36, borderRadius: "50%", background: BRAND.olive, border: `6px solid ${BRAND.orange}`, padding: 14, boxSizing: "border-box" }}>
          <Icon f={f} c={BRAND.lime} a={BRAND.orange} />
        </div>
      </div>
    );
  };

  const hasPhoto = !!phrase.photo && !isHero;
  const visual = (size: number) => (hasPhoto ? photoFrame(size * 1.12) : icon(size));

  return (
    <AbsoluteFill style={{ ...exitStyle }}>
      <AbsoluteFill style={{ ...enterStyle }}>
        {isHero ? (
          <>
            <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", marginTop: -100 }}>{icon(820, 0.22)}</AbsoluteFill>
            <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", marginTop: -80, padding: "0 70px" }}>{textBlock}</AbsoluteFill>
          </>
        ) : layoutB ? (
          <>
            <div style={{ position: "absolute", top: 380, left: 70, right: 70, height: 520, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {textBlock}
            </div>
            <div style={{ position: "absolute", top: 930, left: 0, right: 0, display: "flex", justifyContent: "center" }}>{visual(400)}</div>
          </>
        ) : (
          <>
            <div style={{ position: "absolute", top: 400, left: 0, right: 0, display: "flex", justifyContent: "center" }}>{visual(isQuote ? 300 : 420)}</div>
            <div style={{ position: "absolute", top: 880, left: 70, right: 70, height: 520, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {textBlock}
            </div>
          </>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- Audio bars ----------
const Bars: React.FC<{ freqs: number[]; dark: number }> = ({ freqs, dark }) => {
  const mirrored = [...freqs.slice().reverse(), ...freqs];
  return (
    <div style={{ position: "absolute", bottom: 440, left: 0, right: 0, height: 70, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
      {mirrored.map((v, i) => (
        <div
          key={i}
          style={{
            width: 7,
            height: Math.max(7, Math.min(70, v * 420)),
            borderRadius: 4,
            backgroundColor: dark > 0.5 ? BRAND.olive : v * 420 > 40 ? BRAND.orange : BRAND.lime,
            opacity: 0.4 + Math.min(0.6, v * 2),
          }}
        />
      ))}
    </div>
  );
};

// ---------- Outro ----------
const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = ["O", "Baiano", "Cristão"];
  return (
    <AbsoluteFill
      style={{
        backgroundColor: BRAND.olive,
        justifyContent: "center",
        alignItems: "center",
        fontFamily: FONT,
        clipPath: `circle(${interpolate(frame, [0, 0.6 * fps], [0, 150], { ...clamp, easing: Easing.bezier(0.65, 0, 0.35, 1) })}% at 50% 50%)`,
      }}
    >
      <AbsoluteFill
        style={{
          background: `repeating-conic-gradient(from ${frame * 0.6}deg at 50% 50%, rgba(255,122,31,0.16) 0deg 6deg, transparent 6deg 15deg)`,
          maskImage: "radial-gradient(circle at 50% 50%, black 0%, transparent 65%)",
        }}
      />
      <svg width="1080" height="1920" style={{ position: "absolute" }}>
        {new Array(10).fill(0).map((_, i) => {
          const an = (i / 10) * Math.PI * 2 + frame / 40;
          const r = 380 + Math.sin(frame / 10 + i) * 30;
          return (
            <Sparkle
              key={i}
              x={540 + Math.cos(an) * r}
              y={960 + Math.sin(an) * r * 1.2}
              r={interpolate(frame, [20 + i * 2, 30 + i * 2], [0, 1.6 + (i % 3) * 0.5], { ...clamp, easing: back })}
              rot={frame * 2}
              c={i % 2 ? BRAND.orange : BRAND.lime}
            />
          );
        })}
      </svg>
      <div style={{ width: 170, height: 170, marginBottom: 30, scale: String(interpolate(frame, [6, 18], [0, 1], { ...clamp, easing: back })) }}>
        <CrossIcon f={Math.max(0, frame - 6)} c={BRAND.lime} a={BRAND.orange} />
      </div>
      <div style={{ display: "flex", alignItems: "flex-start", fontSize: 118, fontWeight: 900, letterSpacing: "-0.05em", color: BRAND.lime }}>
        {words.map((w, i) => (
          <div key={w} style={{ overflow: "hidden", paddingBottom: 10, marginRight: i < 2 ? "0.22em" : 0 }}>
            <div
              style={{
                translate: `0px ${interpolate(frame, [0.4 * fps + i * 5, 0.4 * fps + i * 5 + 16], [130, 0], { ...clamp, easing: easeOut })}px`,
              }}
            >
              {w}
            </div>
          </div>
        ))}
        <div
          style={{
            fontSize: 52,
            marginTop: -6,
            marginLeft: 6,
            letterSpacing: "-0.02em",
            color: BRAND.orange,
            scale: String(interpolate(frame, [1.1 * fps, 1.4 * fps], [0, 1], { ...clamp, easing: back })),
          }}
        >
          TM
        </div>
      </div>
      <Interactive.Div
        name="Outro tagline"
        style={{
          marginTop: 18,
          fontSize: 30,
          fontWeight: 800,
          letterSpacing: "0.16em",
          color: BRAND.limeMuted,
          opacity: interpolate(frame, [1.1 * fps, 1.6 * fps], [0, 1], clamp),
          translate: interpolate(frame, [1.1 * fps, 1.6 * fps], ["0px 20px", "0px 0px"], { ...clamp, easing: easeOut }),
        }}
      >
        Conteúdo Cristão | Parcerias com Igrejas
      </Interactive.Div>
      <Interactive.Div
        name="Outro line"
        style={{
          marginTop: 40,
          height: 6,
          borderRadius: 3,
          backgroundColor: BRAND.orange,
          width: interpolate(frame, [1.4 * fps, 2.1 * fps], [0, 520], { ...clamp, easing: easeOut }),
        }}
      />
      <Interactive.Div
        name="Outro CTA"
        style={{
          position: "absolute",
          bottom: 500,
          padding: "18px 40px",
          borderRadius: 60,
          backgroundColor: BRAND.orange,
          color: BRAND.oliveDeep,
          fontSize: 34,
          fontWeight: 900,
          letterSpacing: "0.06em",
          boxShadow: "0 0 50px rgba(255,122,31,0.55)",
          scale: String(
            interpolate(frame, [2 * fps, 2.4 * fps], [0, 1], { ...clamp, easing: back }) * (1 + Math.max(0, Math.sin(frame / 5)) * 0.05),
          ),
        }}
      >
        SIGA • COMPARTILHE • ORE
      </Interactive.Div>
    </AbsoluteFill>
  );
};

// ---------- Main ----------
export const Reel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const slots = buildSlots(fps);
  const outroFrom = Math.round(OUTRO_START * fps);

  const { audioData, dataOffsetInSeconds } = useWindowedAudioData({ src: AUDIO, frame, fps, windowInSeconds: 30 });
  const freqs = audioData
    ? visualizeAudio({ fps, frame, audioData, numberOfSamples: 64, optimizeFor: "speed", dataOffsetInSeconds }).slice(0, 22)
    : new Array(22).fill(0);
  const energy = Math.min(1, freqs.slice(0, 10).reduce((a, b) => a + b, 0) / 2.5);

  // Current phrase & hero background amount/colour
  const current = slots.find((s) => frame >= s.from && frame < s.from + s.dur) ?? slots[slots.length - 1];
  let hero = 0;
  let heroColor = BRAND.orange;
  slots.forEach((s) => {
    if (s.phrase.style !== "hero") return;
    const h = interpolate(frame, [s.from, s.from + 3, s.from + s.dur - 4, s.from + s.dur], [0, 1, 1, 0], clamp);
    if (h > hero) {
      hero = h;
      heroColor = heroColorOf(s.phrase);
    }
  });

  // Camera: a different move every second (push / drift / tilt) + punches on accent words + shake on hero words
  const sec = Math.floor(t);
  const p = t - sec;
  const move = sec % 3;
  let punch = 0;
  let shake = 0;
  slots.forEach((s) =>
    s.words.forEach((w) => {
      const d = frame - (w.start * fps - 1);
      if (d < 0 || d > 14) return;
      if (w.accent || s.phrase.style === "hero") punch += interpolate(d, [0, 2, 14], [0, s.phrase.style === "hero" ? 0.09 : 0.05, 0], clamp);
      if (s.phrase.style === "hero") shake += interpolate(d, [0, 10], [14, 0], clamp);
    }),
  );
  const kick = interpolate(p, [0, 0.15], [0.02, 0], clamp);
  const baseScale = move === 0 ? 1 + p * 0.04 : move === 1 ? 1.035 - p * 0.03 : 1.02;
  const camScale = baseScale + punch + kick;
  const camRot = (move === 2 ? (p - 0.5) * 3 : Math.sin(t * 0.9) * 0.8) + (sec % 2 ? 1 : -1) * punch * 8;
  const camX = Math.sin(frame * 1.7) * shake + (move === 1 ? (p - 0.5) * 44 : 0);
  const camY = Math.cos(frame * 2.3) * shake + (move === 2 ? (0.5 - p) * 44 : 0);

  const dark = hero > 0.5;
  const warm = sec % 2 === 1; // orange on odd seconds, lime on even seconds

  return (
    <AbsoluteFill style={{ backgroundColor: BRAND.olive, overflow: "hidden" }}>
      <Audio src={AUDIO} />
      <Background energy={energy} hero={hero} heroColor={heroColor} frame={frame} glow={warm ? "255,122,31" : "221,255,0"} />
      {frame < outroFrom ? (
        <>
          <BeatLayer t={t} frame={frame} c={dark ? BRAND.olive : warm ? BRAND.orange : BRAND.lime} word={keywordOf(current.words)} energy={energy} />
          <SecondPop t={t} c={dark ? BRAND.olive : BRAND.orange} c2={dark ? BRAND.oliveDeep : BRAND.lime} />
        </>
      ) : null}

      <AbsoluteFill style={{ scale: String(camScale), rotate: `${camRot}deg`, translate: `${camX}px ${camY}px` }}>
        {slots.map((s) => (
          <Sequence key={s.index} from={s.from} durationInFrames={s.dur} name={`Frase ${s.index + 1}`} layout="absolute-fill">
            <PhraseScene slot={s} fps={fps} />
          </Sequence>
        ))}
      </AbsoluteFill>

      <Header dark={hero} />
      <Sequence from={0} durationInFrames={outroFrom} layout="absolute-fill" name="Barras de áudio">
        <Bars freqs={freqs} dark={hero} />
      </Sequence>
      <div
        style={{
          position: "absolute",
          bottom: 410,
          left: 90,
          height: 5,
          borderRadius: 3,
          width: (900 * frame) / durationInFrames,
          backgroundColor: dark ? BRAND.olive : BRAND.orange,
          opacity: 0.85,
        }}
      />

      {/* Transition overlays + sound effects on every phrase change */}
      {slots.slice(1).map((s) => (
        <Sequence key={`tr${s.index}`} from={s.from - 8} durationInFrames={18} name={`Transição ${s.index + 1}`} layout="absolute-fill">
          <TransitionAt type={s.index % 4} col={s.phrase.style === "hero" ? BRAND.olive : s.index % 2 ? BRAND.orange : BRAND.lime} />
        </Sequence>
      ))}
      {slots.slice(1).map((s) => (
        <Sequence key={`sw${s.index}`} from={s.from - 4} durationInFrames={20} name={`Whoosh ${s.index + 1}`}>
          <Audio src={staticFile(WHOOSHES[s.index % WHOOSHES.length])} volume={0.45} />
        </Sequence>
      ))}
      {slots.map((s) => (
        <Sequence key={`pop${s.index}`} from={s.from + 4} durationInFrames={10} name={`Pop ${s.index + 1}`}>
          <Audio src={staticFile(s.phrase.style === "hero" ? "sfx/click-deep.wav" : "sfx/pop-bubble.wav")} volume={s.phrase.style === "hero" ? 0.7 : 0.25} />
        </Sequence>
      ))}

      <Sequence from={outroFrom - 8} durationInFrames={18} layout="absolute-fill" name="Transição final">
        <TransitionAt type={2} col={BRAND.orange} />
      </Sequence>
      <Sequence from={outroFrom - 4} durationInFrames={20} name="Whoosh final">
        <Audio src={staticFile("sfx/transition-smooth-whoosh.wav")} volume={0.5} />
      </Sequence>
      <Sequence from={outroFrom + 40} durationInFrames={30} name="Conquista final">
        <Audio src={staticFile("sfx/success-celebrate.wav")} volume={0.4} />
      </Sequence>
      <Sequence from={outroFrom} name="Encerramento" layout="absolute-fill">
        <Outro />
      </Sequence>

      <Grain frame={frame} />
    </AbsoluteFill>
  );
};

const TransitionAt: React.FC<{ type: number; col: string }> = ({ type, col }) => {
  const f = useCurrentFrame() - 8; // 0 = phrase start
  return <TransitionOverlay type={type} f={f} col={col} />;
};
