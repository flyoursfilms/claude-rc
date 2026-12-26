# Vídeo narrativo cinematográfico (Remotion)

1080×1920, 30 fps. Exemplo pronto: Abraão (Bíblia sem Arrodeio, bloco 2, episódio 1).

```bash
npm install
npm run studio    # pré-visualização
npx remotion render MainVideo out/video.mp4
```

- `public/audio.wav` (narração e trilha) e `public/capa-guia.jpg` (capa do e-book) são opcionais e não vão para o repositório.
- `src/transcript.json`: uma entrada por palavra (`word`, `start`, `end`, em segundos) e, se quiser, `highlight` (`lime` ou `white`), `note` e `break`.
- `src/scenes.ts`: início, clima do céu e desenho de cada cena.
- O fundo é um shader procedural (sem fotos de terceiros).
