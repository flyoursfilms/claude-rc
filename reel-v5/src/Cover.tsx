import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { BRAND, COVER } from "./data";

const FONT = "Inter Tight";
for (const weight of ["600", "800", "900"]) {
  for (const subset of ["latin", "latin-ext"]) {
    loadFont({ family: FONT, url: staticFile(`fonts/inter-tight-${subset}-${weight}-normal.woff2`), weight });
  }
}

const Sparkle: React.FC<{ x: number; y: number; s: number; c: string; r?: number }> = ({ x, y, s, c, r = 0 }) => (
  <path
    transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}
    d="M0 -22 Q3 -3 22 0 Q3 3 0 22 Q-3 3 -22 0 Q-3 -3 0 -22 Z"
    fill={c}
  />
);

// Reels cover. Key content stays inside the centre 1080x1350 band so the profile grid crop (4:5) shows it all.
export const Cover: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: BRAND.olive, fontFamily: FONT, overflow: "hidden" }}>
      {/* glow + vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 46%, rgba(255,122,31,0.28) 0%, rgba(255,122,31,0) 55%)" }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 40%, ${BRAND.oliveDeep} 100%)` }} />
      {/* rays */}
      <AbsoluteFill
        style={{
          background: "repeating-conic-gradient(from 8deg at 50% 46%, rgba(221,255,0,0.09) 0deg 6deg, transparent 6deg 15deg)",
          maskImage: "radial-gradient(circle at 50% 46%, black 0%, transparent 72%)",
        }}
      />
      <svg width="1080" height="1920" style={{ position: "absolute" }}>
        <Sparkle x={140} y={520} s={1.6} c={BRAND.orange} r={10} />
        <Sparkle x={930} y={470} s={1.2} c={BRAND.lime} />
        <Sparkle x={970} y={1200} s={1.8} c={BRAND.orange} r={-12} />
        <Sparkle x={110} y={1290} s={1.1} c={BRAND.lime} />
        <Sparkle x={880} y={760} s={0.8} c={BRAND.orange} />
        <circle cx={90} cy={900} r={14} fill="none" stroke={BRAND.lime} strokeWidth={6} opacity={0.8} />
        <path d="M985 930 l30 52 h-60 Z" fill="none" stroke={BRAND.orange} strokeWidth={7} strokeLinejoin="round" opacity={0.9} />
      </svg>

      {/* logo lockup */}
      <div style={{ position: "absolute", top: 380, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ fontSize: 56, fontWeight: 900, letterSpacing: "-0.025em", color: BRAND.lime }}>
          O Baiano Cristão<sup style={{ fontSize: 21, marginLeft: 4, color: BRAND.orange }}>TM</sup>
        </div>
        <div style={{ marginTop: 6, fontSize: 21, fontWeight: 600, letterSpacing: "0.18em", color: BRAND.limeMuted }}>
          CONTEÚDO CRISTÃO | PARCERIAS COM IGREJAS
        </div>
      </div>

      {/* stamp */}
      <div
        style={{
          position: "absolute",
          top: 560,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            rotate: "-9deg",
            border: `10px solid ${BRAND.orange}`,
            borderRadius: 18,
            padding: "8px 30px",
            color: BRAND.orange,
            fontSize: 54,
            fontWeight: 900,
            letterSpacing: "0.04em",
            boxShadow: `0 0 0 4px ${BRAND.olive}, 0 0 0 7px ${BRAND.orange}`,
          }}
        >
          {COVER.stamp}
        </div>
      </div>

      {/* headline */}
      <div style={{ position: "absolute", top: 760, left: 60, right: 60, textAlign: "center", fontWeight: 900, letterSpacing: "-0.05em", lineHeight: 0.94 }}>
        <div style={{ fontSize: Math.min(190, Math.floor(900 / (COVER.line1.length * 0.7))), color: BRAND.cream }}>{COVER.line1}</div>
        <div style={{ display: "flex", justifyContent: "center", marginTop: 14 }}>
          <span
            style={{
              fontSize: Math.min(150, Math.floor(920 / (COVER.line2.length * 0.68))),
              whiteSpace: "nowrap",
              color: BRAND.oliveDeep,
              backgroundColor: BRAND.orange,
              padding: "0 26px 8px",
              borderRadius: 22,
              rotate: "-2deg",
              boxShadow: "0 0 90px rgba(255,122,31,0.55)",
            }}
          >
            {COVER.line2}
          </span>
        </div>
      </div>

      {/* sub line */}
      <div style={{ position: "absolute", top: 1175, left: 0, right: 0, textAlign: "center", fontSize: 46, fontWeight: 800, letterSpacing: "-0.02em", color: BRAND.cream }}>
        {COVER.sub} <span style={{ color: BRAND.lime }}>{COVER.subAccent}</span>
      </div>

      {/* CTA chip */}
      <div style={{ position: "absolute", top: 1285, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div
          style={{
            backgroundColor: BRAND.lime,
            color: BRAND.oliveDeep,
            fontSize: 34,
            fontWeight: 900,
            letterSpacing: "0.06em",
            padding: "16px 38px",
            borderRadius: 60,
          }}
        >
          {COVER.cta}
        </div>
      </div>
    </AbsoluteFill>
  );
};
