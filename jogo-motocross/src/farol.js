/* Faróis à noite. Quem é iluminado por material comum (chão, árvores, motos) recebe a luz de verdade; poeira, água e névoa, que têm
   conta própria, leem os mesmos faróis por estes vetores: posição + força, direção + abertura do facho. */
import * as T from '../lib/three.js';

export const FAROL = { uFarP: { value: [...Array(4)].map(() => new T.Vector4(0, -1e4, 0, 0)) }, uFarD: { value: [...Array(4)].map(() => new T.Vector4(1, 0, 0, .9)) }, uFarC: { value: new T.Color(0, 0, 0) } };
export const GLSL_FAROL = /* glsl */`
uniform vec4 uFarP[4], uFarD[4]; uniform vec3 uFarC;
#define FAR_COR uFarC
float farol(vec3 p){ float s = 0.; for (int i = 0; i < 4; i++) { if (uFarP[i].w <= 0.) continue; vec3 d = p - uFarP[i].xyz; float l = length(d) + .001; s += uFarP[i].w * smoothstep(uFarD[i].w, uFarD[i].w + .1, dot(d / l, uFarD[i].xyz)) / (1. + .03 * l * l); } return s; }
float farolBrilho(vec3 p, vec3 R){ float s = 0.; for (int i = 0; i < 4; i++) { if (uFarP[i].w <= 0.) continue; vec3 d = uFarP[i].xyz - p; float l = length(d) + .001; d /= l; s += uFarP[i].w * pow(max(dot(R, d), 0.), 260.) * smoothstep(uFarD[i].w - .05, uFarD[i].w + .1, -dot(d, uFarD[i].xyz)) / (1. + .01 * l * l); } return s; }
`;
