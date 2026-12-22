import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BRAND } from "./data";
import { ICONS } from "./icons";

// Debug-only: shows every illustration in a grid at the current frame.
export const IconSheet: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: BRAND.olive, flexDirection: "row", flexWrap: "wrap", alignContent: "flex-start" }}>
      {ICONS.map((Icon, i) => (
        <div key={i} style={{ width: 200, height: 210, padding: 14, position: "relative" }}>
          <div style={{ position: "absolute", top: 2, left: 8, color: "#fff", fontSize: 16, fontFamily: "sans-serif" }}>{i}</div>
          <div style={{ width: 172, height: 172, marginTop: 14 }}>
            <Icon f={f} c={BRAND.lime} a={BRAND.orange} />
          </div>
        </div>
      ))}
    </AbsoluteFill>
  );
};
