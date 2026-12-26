import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { BookMockup } from './components/BookMockup';
import { FilmGrade } from './components/FilmGrade';
import { LightBeam } from './components/LightBeam';
import { SceneArt } from './components/SceneArt';
import { ShaderBackground } from './components/ShaderBackground';
import { DustParticles } from './DustParticles';
import { DynamicCaptions, type Word } from './DynamicCaptions';
import { DURATION_S, FADE_S, SCENES, type Scene } from './scenes';
import transcript from './transcript.json';

export type MainVideoProps = { audio: string | null; bookCover: string | null };

const SceneView = ({ scene, length, offset }: { scene: Scene; length: number; offset: number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
  const fade = offset === 0 ? 1 : interpolate(t, [0, FADE_S], [0, 1], clamp);
  const zoom = interpolate(t, [0, length], [1, 1.06], clamp);
  const drift = interpolate(t, [0, length], [0, 1], clamp);
  const layer = (depth: number): React.CSSProperties => ({
    transform: `translateX(${(0.5 - drift) * 40 * depth}px) scale(${1 + (zoom - 1) * depth})`,
    transformOrigin: '50% 62%',
  });

  return (
    <AbsoluteFill style={{ opacity: fade, filter: `blur(${(1 - fade) * 18}px)` }}>
      <AbsoluteFill style={layer(0.6)}>
        <ShaderBackground mood={scene.mood} time={offset + t} cam={drift * 0.06} sunX={scene.beamX} />
      </AbsoluteFill>
      <LightBeam x={scene.beamX} time={offset + t} />
      <AbsoluteFill style={layer(1)}>
        <SceneArt art={scene.art} />
      </AbsoluteFill>
      {/* primeiro plano desfocado: anda mais que o resto e dá o parallax */}
      <AbsoluteFill style={layer(2.4)}>
        <svg width={1080} height={1920} style={{ filter: 'blur(9px)' }}>
          <path d="M-80 2000 L-80 1780 Q90 1720 190 1800 Q260 1760 330 1850 L420 2000 Z M1160 2000 L1160 1740 Q990 1700 910 1810 Q830 1800 770 2000 Z" fill="#050603" />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const MainVideo = ({ audio, bookCover }: MainVideoProps) => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: '#050603' }}>
      {SCENES.map((scene, i) => {
        const end = SCENES[i + 1]?.from ?? DURATION_S;
        // sobrepõe a próxima cena pelo tempo do fade, para não passar por preto
        const length = end - scene.from + FADE_S;
        return (
          <Sequence key={scene.from} name={scene.art} from={Math.round(scene.from * fps)} durationInFrames={Math.round(length * fps)} premountFor={fps}>
            <SceneView scene={scene} length={length} offset={scene.from} />
          </Sequence>
        );
      })}
      <DustParticles />
      <FilmGrade />
      {bookCover ? <BookMockup cover={bookCover} /> : null}
      <Sequence name="legendas" durationInFrames={Math.round(SCENES[SCENES.length - 1].from * fps)}>
        <DynamicCaptions words={transcript as Word[]} />
      </Sequence>
      {audio ? <Audio src={staticFile(audio)} /> : null}
    </AbsoluteFill>
  );
};
