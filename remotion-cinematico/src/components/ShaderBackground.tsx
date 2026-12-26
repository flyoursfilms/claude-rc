import { useEffect, useRef } from 'react';
import { AbsoluteFill } from 'remotion';
import type { Mood } from '../scenes';

type Palette = { top: number[]; horizon: number[]; glow: number[]; stars: number };
const PALETTES: Record<Mood, Palette> = {
  dusk: { top: [0.035, 0.055, 0.06], horizon: [0.62, 0.3, 0.12], glow: [1, 0.66, 0.3], stars: 0.25 },
  night: { top: [0.012, 0.02, 0.028], horizon: [0.13, 0.13, 0.09], glow: [0.75, 0.6, 0.38], stars: 1 },
  ember: { top: [0.035, 0.018, 0.012], horizon: [0.3, 0.1, 0.035], glow: [1, 0.45, 0.15], stars: 0.1 },
  dawn: { top: [0.05, 0.075, 0.085], horizon: [0.85, 0.5, 0.22], glow: [1, 0.8, 0.48], stars: 0.05 },
};

const VERT = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }';
// céu com nuvens em ruído fractal, três cordilheiras com névoa e chão de pedra
const FRAG = `
precision highp float;
uniform vec2 res; uniform float time, cam, sunX, stars;
uniform vec3 top, horizon, sunCol;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 6; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }
void main() {
  vec2 uv = vec2(gl_FragCoord.x / res.x, 1.0 - gl_FragCoord.y / res.y);
  vec2 p = vec2(uv.x, uv.y * res.y / res.x);
  vec3 col = mix(top, horizon, smoothstep(0.15, 0.68, uv.y));
  float clouds = fbm(vec2(p.x * 2.2 + time * 0.012 + cam * 0.2, p.y * 5.0));
  col = mix(col, horizon * 1.25 + 0.03, smoothstep(0.48, 0.82, clouds) * smoothstep(0.05, 0.5, uv.y) * 0.55);
  vec2 cell = floor(p * 230.0);
  float star = step(0.9965, hash(cell)) * smoothstep(0.45, 0.0, length(fract(p * 230.0) - 0.5));
  col += star * stars * (0.55 + 0.45 * sin(time * 2.0 + hash(cell + 3.0) * 40.0)) * (1.0 - smoothstep(0.35, 0.62, uv.y));
  col += sunCol * 0.55 * exp(-6.0 * length(vec2(uv.x - sunX, (uv.y - 0.62) * 2.2)));
  for (int i = 0; i < 3; i++) {
    float d = float(i);
    float x = uv.x * (2.0 + d * 0.8) + cam * (0.15 + d * 0.3) + d * 7.3;
    float ridge = 0.6 + d * 0.065 - (fbm(vec2(x, d)) - 0.5) * 0.2;
    if (uv.y > ridge) {
      float rock = fbm(vec2(x * 9.0, uv.y * 34.0));
      vec3 base = mix(horizon * 0.5, vec3(0.018, 0.016, 0.01), (d + 0.7) / 2.7);
      col = base * (0.7 + 0.6 * rock) + sunCol * 0.14 * exp(-70.0 * (uv.y - ridge));
      col = mix(col, horizon * 0.6, exp(-28.0 * (uv.y - ridge)) * 0.25 * (2.0 - d));
    }
  }
  float ground = 0.79;
  if (uv.y > ground) {
    float depth = (uv.y - ground) / (1.0 - ground);
    vec2 g = vec2((uv.x - 0.5) / (depth + 0.18) + cam * 0.8, 1.0 / (depth + 0.18));
    float tex = fbm(g * 7.0), peb = fbm(g * 26.0);
    col = mix(vec3(0.13, 0.085, 0.043), vec3(0.015, 0.014, 0.009), depth) * (0.45 + 1.1 * tex * peb * 2.0);
    col += sunCol * 0.1 * exp(-4.0 * length(vec2((uv.x - sunX) * 2.0, depth * 2.5)));
  }
  gl_FragColor = vec4(col, 1.0);
}`;

type GLState = { gl: WebGLRenderingContext; loc: (n: string) => WebGLUniformLocation | null };

const setup = (canvas: HTMLCanvasElement): GLState => {
  const gl = canvas.getContext('webgl', { preserveDrawingBuffer: true });
  if (!gl) throw new Error('WebGL indisponível (renderize com --gl=swangle)');
  const program = gl.createProgram()!;
  [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]].forEach(([type, source]) => {
    const shader = gl.createShader(type as number)!;
    gl.shaderSource(shader, source as string);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'shader');
    gl.attachShader(program, shader);
  });
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  return { gl, loc: (name) => gl.getUniformLocation(program, name) };
};

type Props = { mood: Mood; time: number; cam: number; sunX: number };

export const ShaderBackground = ({ mood, time, cam, sunX }: Props) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const state = useRef<GLState | null>(null);

  useEffect(() => {
    const canvas = ref.current!;
    state.current ??= setup(canvas);
    const { gl, loc } = state.current;
    const palette = PALETTES[mood];
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(loc('res'), canvas.width, canvas.height);
    gl.uniform1f(loc('time'), time);
    gl.uniform1f(loc('cam'), cam);
    gl.uniform1f(loc('sunX'), sunX / 1080);
    gl.uniform1f(loc('stars'), palette.stars);
    gl.uniform3fv(loc('top'), palette.top);
    gl.uniform3fv(loc('horizon'), palette.horizon);
    gl.uniform3fv(loc('sunCol'), palette.glow);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }, [mood, time, cam, sunX]);

  return (
    <AbsoluteFill>
      {/* 2/3 da resolução: mais rápido, e o leve desfoque dá profundidade de campo */}
      <canvas ref={ref} width={720} height={1280} style={{ width: '100%', height: '100%' }} />
    </AbsoluteFill>
  );
};
