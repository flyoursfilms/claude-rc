import { AbsoluteFill } from 'remotion';
import { FilmGrade } from './components/FilmGrade';
import { LightBeam } from './components/LightBeam';
import { ShaderBackground } from './components/ShaderBackground';
import { Elder, Tent } from './components/Silhouettes';
import { DustParticles } from './DustParticles';
import { CREAM, FONT, INK, LIME } from './theme';

// capa 9:16 com título, selo e personagem dentro do miolo 4:5 (y de 285 a 1635)
export const Cover = () => (
  <AbsoluteFill style={{ backgroundColor: '#050603', fontFamily: FONT }}>
    <ShaderBackground mood="dawn" time={3} cam={0.03} sunX={720} />
    <LightBeam x={720} time={1} />
    <svg width={1080} height={1920} style={{ position: 'absolute' }}>
      <Tent x={230} y={1530} s={0.8} />
      <Elder x={690} y={1600} s={1.6} />
    </svg>
    <DustParticles beamX={720} embers={30} />
    <FilmGrade />
    <AbsoluteFill style={{ top: 340, height: 'auto', alignItems: 'center', fontWeight: 900, textAlign: 'center', color: CREAM, textShadow: '0 8px 30px rgba(0,0,0,0.85)' }}>
      <div style={{ background: LIME, color: INK, textShadow: 'none', fontSize: 58, padding: '12px 34px', borderRadius: 24, transform: 'rotate(-1.5deg)', boxShadow: '0 18px 36px rgba(0,0,0,0.45)', marginBottom: 36 }}>BLOCO 2 · EP. 1</div>
      <div style={{ fontSize: 128, lineHeight: 1.02, letterSpacing: -3 }}>Saiu de casa<br />sem saber</div>
      <div style={{ fontSize: 176, lineHeight: 1.05, letterSpacing: -5, color: LIME }}>pra onde</div>
    </AbsoluteFill>
  </AbsoluteFill>
);
