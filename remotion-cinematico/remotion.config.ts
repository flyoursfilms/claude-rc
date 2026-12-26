import { Config } from '@remotion/cli/config';

// o fundo é um shader WebGL: no render sem placa de vídeo, o ANGLE usa a CPU
Config.setChromiumOpenGlRenderer('swangle');
Config.setVideoImageFormat('jpeg');
Config.setCrf(21);
