export const FPS = 30;
export const DURATION_S = 84;
export const FADE_S = 0.45;

export type Mood = 'dusk' | 'night' | 'ember' | 'dawn';
export type Art =
  | 'journey' | 'title' | 'abram' | 'idols' | 'call' | 'road' | 'nation' | 'cradle' | 'stars'
  | 'hagar' | 'newName' | 'laughter' | 'question' | 'isaac' | 'wait' | 'guide' | 'next' | 'wood' | 'brand';

export type Scene = { from: number; mood: Mood; art: Art; beamX: number };

// cada cena começa na palavra que ela ilustra (segundos)
export const SCENES: Scene[] = [
  { from: 0, mood: 'dusk', art: 'journey', beamX: 760 },
  { from: 5.2, mood: 'ember', art: 'title', beamX: 540 },
  { from: 11.4, mood: 'night', art: 'abram', beamX: 600 },
  { from: 14, mood: 'ember', art: 'idols', beamX: 540 },
  { from: 17.6, mood: 'night', art: 'call', beamX: 540 },
  { from: 21.2, mood: 'dawn', art: 'road', beamX: 760 },
  { from: 26.6, mood: 'night', art: 'nation', beamX: 540 },
  { from: 29.1, mood: 'ember', art: 'cradle', beamX: 720 },
  { from: 33.1, mood: 'night', art: 'stars', beamX: 620 },
  { from: 38.6, mood: 'dusk', art: 'hagar', beamX: 420 },
  { from: 46.4, mood: 'night', art: 'newName', beamX: 540 },
  { from: 51.8, mood: 'dusk', art: 'laughter', beamX: 700 },
  { from: 54.9, mood: 'night', art: 'question', beamX: 540 },
  { from: 58.4, mood: 'dawn', art: 'isaac', beamX: 540 },
  { from: 64.6, mood: 'dusk', art: 'wait', beamX: 700 },
  { from: 68, mood: 'ember', art: 'guide', beamX: 540 },
  { from: 75, mood: 'night', art: 'next', beamX: 540 },
  { from: 77.8, mood: 'dawn', art: 'wood', beamX: 800 },
  { from: 80.45, mood: 'ember', art: 'brand', beamX: 540 },
];
