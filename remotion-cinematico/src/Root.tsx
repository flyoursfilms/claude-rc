import { Composition, getStaticFiles, Still } from 'remotion';
import { Cover } from './Cover';
import { MainVideo, type MainVideoProps } from './MainVideo';
import { DURATION_S, FPS } from './scenes';

const existe = (nome: string) => getStaticFiles().some((f) => f.name === nome);

export const Root = () => (
  <>
  <Still id="Cover" component={Cover} width={1080} height={1920} />
  <Composition
    id="MainVideo"
    component={MainVideo}
    width={1080}
    height={1920}
    fps={FPS}
    durationInFrames={Math.round(DURATION_S * FPS)}
    // áudio e capa do livro são opcionais: entram se estiverem em public/
    defaultProps={{ audio: null, bookCover: null } as MainVideoProps}
    calculateMetadata={() => ({
      props: {
        audio: existe('audio.wav') ? 'audio.wav' : null,
        bookCover: existe('capa-guia.jpg') ? 'capa-guia.jpg' : null,
      },
    })}
  />
  </>
);
