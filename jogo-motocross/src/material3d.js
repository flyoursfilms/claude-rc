/* Material único das motos e do piloto: cada vértice diz a cor, o acabamento e o osso; a lama entra por cima conforme a prova anda. */
import * as T from '../lib/three.js';

let digitos = null, branco = null;
/* algarismos das placas de número, numa tira só */
function texDigitos() { if (digitos) return digitos; const c = document.createElement('canvas'); c.width = 1024; c.height = 160; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 160); x.fillStyle = '#fff'; x.font = '600 168px "Barlow Condensed", "Arial Narrow", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 0; i < 10; i++) x.fillText(String(i), i * 102.4 + 51.2, 88); digitos = new T.CanvasTexture(c); digitos.generateMipmaps = true; digitos.anisotropy = 4; return digitos; }
const texBranco = () => branco ??= Object.assign(new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1), { needsUpdate: true });

const OSSOS = 24, VERT = /* glsl */`attribute vec4 aMat; attribute vec3 aOsso; uniform float uSemCabeca, uNoite; uniform vec4 uOssos[${OSSOS * 3}]; varying vec4 vMat; varying vec3 vCorV, vRep, vNRep;
vec3 porOsso(float i, vec4 p){ int k = int(i + .5) * 3; return vec3(dot(uOssos[k], p), dot(uOssos[k + 1], p), dot(uOssos[k + 2], p)); }`;
const MOVE = 'vec3 transformed = porOsso(aOsso.x, vec4(position, 1.)); if (aOsso.z > .001) transformed = mix(transformed, porOsso(aOsso.y, vec4(position, 1.)), aOsso.z);';

export function materialMoto(comum, { folha = null, piloto = false } = {}) {
  const u = { uOssos: { value: [...Array(OSSOS * 3)].map((_, i) => new T.Vector4(i % 3 === 0 ? 1 : 0, i % 3 === 1 ? 1 : 0, i % 3 === 2 ? 1 : 0, 0)) }, uFolha: { value: folha ?? texBranco() }, uDigitos: { value: texDigitos() }, uNum: { value: new T.Vector3(-1, 7, -1) }, uCorNum: { value: new T.Color(0x111214) }, uSujo: { value: 0 }, uCorLama: { value: new T.Color(.2, .1, .05) }, uMolhado: { value: 0 }, uRuido: comum.uRuido, uCorre: { value: 0 }, uFarol: { value: 1 }, uFreio: { value: 0 }, uCores: { value: [...Array(8)].map(() => new T.Color(1, 1, 1)) }, uBrilhoL: { value: 1 }, uSemCabeca: { value: 0 }, uSome: { value: 1 }, uTelaL: { value: new T.Vector2(0, 1) }, uPlano: { value: 1 }, uNoite: comum.uNoite, uRebote: comum.uRebote };
  const m = new T.MeshStandardMaterial({ roughness: 1, metalness: 1, side: T.DoubleSide }); m.userData.u = u; if (piloto) m.defines = { ...m.defines, PILOTO: 1 };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u); s.vertexShader = VERT + '\n' + s.vertexShader.replace('#include <uv_pars_vertex>', '#include <uv_pars_vertex>\nvarying vec2 vU; attribute vec3 color;').replace('#include <beginnormal_vertex>', 'vec3 objectNormal = porOsso(aOsso.x, vec4(normal, 0.)); if (aOsso.z > .001) objectNormal = mix(objectNormal, porOsso(aOsso.y, vec4(normal, 0.)), aOsso.z);').replace('#include <begin_vertex>', MOVE + /* glsl */` float tv = aMat.w; bool some = false; if (tv > 19.5) { tv -= 20.; some = uSemCabeca > .5; }
      #ifdef PILOTO
      if (uSemCabeca > .5 && (aOsso.x > 15.5 || (aOsso.x > 6.5 && aOsso.x < 9.5) || (aOsso.x < 6.5 && aOsso.y > 6.5 && aOsso.y < 7.5))) some = true; /* em primeira pessoa ficam só a bacia e as pernas */
      #endif
      if (uNoite < .5 && tv > 12.5 && tv < 14.5) some = true; if (some) transformed = vec3(0., -500., 0.); vMat = vec4(aMat.xyz, tv); vCorV = color; vU = uv; vRep = position; vNRep = normal;`);
    s.fragmentShader = `varying vec4 vMat; varying vec3 vCorV, vRep, vNRep; varying vec2 vU; uniform sampler2D uFolha, uDigitos, uRuido; uniform vec3 uNum, uCorNum, uCorLama, uCores[8]; uniform float uSujo, uMolhado, uCorre, uFarol, uFreio, uBrilhoL, uSome, uNoite; uniform vec3 uRebote; uniform vec2 uTelaL; uniform float uPlano; float lamaM; vec3 luzM;
    float r3(vec3 p, vec3 n){ vec3 w = abs(n); w /= w.x + w.y + w.z + .001; return texture2D(uRuido, p.zy).r * w.x + texture2D(uRuido, p.xz).r * w.y + texture2D(uRuido, p.xy).r * w.z; }\n` + s.fragmentShader.replace('#include <map_fragment>', /* glsl */`if (uSome < .999 && fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) >= uSome) discard; int tp = int(vMat.w + .5); if (tp == 14) tp = 2; float rug = vMat.x, met = vMat.y; luzM = vec3(0.); vec3 cb = vCorV;
      #ifdef PILOTO
      int cs = int(vCorV.r + .5); float gu = vU.x * 6.28318, gv = vU.y;
      if (tp == 9) { float a = min(vU.x, 1. - vU.x) * 6.28318, el = (vU.y - .5) * 3.14159, fx = el - (.02 + (a - .9) * .3), t2 = 3.14159 - a; cs = 6; if (a > .72 && abs(fx) < .11) cs = 1; else if (a > .72 && abs(fx) < .15) cs = 5; if (el < -.4 && a < 1.25) cs = 1; if (el > .42 && (a < .2 * (1.5 - el * .5) || t2 < .24)) cs = 1; if (a < .76 && el > -.27 && el < .37) cs = 5; if (el < -.98) cs = 5; }
      else if (tp == 10) { float lat = abs(cos(gu)), fr = sin(gu); cs = 0; if (lat > .74 + .12 * sin(gv * 8. - .6) && gv < .86) cs = 1; if (abs(gv - .74 - .1 * abs(cos(gu)) + .06 * fr) < .022) cs = 1; if (gv < .15) cs = 2; if (gv > .94) cs = 5; tp = 3; }
      else if (tp == 11) { cs = 0; if (gv < .15 || gv > .7 + .035 * sin(gu)) cs = 1; if (abs(gv - .665 - .035 * sin(gu)) < .012) cs = 5; if (gv > .965) cs = 5; tp = 3; }
      else if (tp == 12) { cs = 2; float f = sin(gu + gv * 5.); if (gv > .1 && gv < .56 && f > .72 - gv * .3) cs = 1; else if (gv > .1 && gv < .58 && f > .6 - gv * .3) cs = 5; tp = 3; }
      cb = uCores[cs] * vCorV.g;
      if (tp == 17) { /* luva: dorso na cor da luva, palma preta com costura, borracha na cor da camisa */ float za = vU.x, w = fwidth(za) + .004, fb = fwidth(vU.y) * .7 + .004, b = smoothstep(-fb, fb, vU.y); cb = mix(uCores[5] * 1.5, uCores[3], smoothstep(-w, w, za)); cb *= 1. - .4 * smoothstep(.05 + w, .02, abs(za - .1)); cb = mix(cb, uCores[0], b); cb *= vCorV.g; rug = mix(rug, .42, b); tp = b > .5 ? 0 : 3; }
      #endif
      if (tp == 1) { /* o lado da pintura sai da posição, ponto a ponto: sem emenda no meio do tanque */ vec2 q = uPlano > .5 ? vec2(vU.x, .5 * clamp((vRep.y - .1) / 1.35, .002, .998)) : vU, gx = dFdx(q), gy = dFdy(q); if (uPlano > .5 && vRep.z >= 0.) q.y += .5; cb = textureGrad(uFolha, q, gx, gy).rgb; }
      else if (tp == 2) { luzM = cb * (cb.b < cb.r * .5 ? .5 + 1.8 * uNoite + (5. + 6. * uNoite) * uFreio : 7. * uFarol * (1. + 5. * uNoite)) * uBrilhoL; }
      else if (tp == 3) { float t = r3(vRep * 21., vNRep); cb *= .82 + .3 * t; rug = min(1., rug + .1 * t); }
      else if (tp == 4) { cb *= .9 + .2 * r3(vRep * 6., vNRep); }
      else if (tp == 5) { float e = fract(vU.x * .5 + uCorre), a = abs(e - .5) * 2.; cb *= .25 + .9 * smoothstep(.12, .3, a) * step(.08, vU.y) * step(vU.y, .92); }
      else if (tp == 6) { vec2 q = vec2(vU.x, vU.y); float nd = (uNum.x >= 0. ? 1. : 0.) + 1. + (uNum.z >= 0. ? 1. : 0.), larg = .3, x0 = .5 - nd * larg * .5, dx = (q.x - x0) / larg, k = floor(dx); float d = -1.; if (k >= 0. && k < nd) d = nd < 1.5 ? uNum.y : nd < 2.5 ? (uNum.x >= 0. ? (k < .5 ? uNum.x : uNum.y) : (k < .5 ? uNum.y : uNum.z)) : (k < .5 ? uNum.x : k < 1.5 ? uNum.y : uNum.z); if (d >= 0. && q.y > .16 && q.y < .84) { float t = textureLod(uDigitos, vec2((d + .5 + (fract(dx) - .5) * .86) * .1, (q.y - .16) / .68), 0.).r; cb = mix(cb, uCorNum, smoothstep(.4, .6, t)); } }
      else if (tp == 7) { /* acrílico fumê: escuro, liso, com o céu refletido e a borda mais clara */ float fz = pow(1. - abs(dot(normalize(vNormal), normalize(vViewPosition))), 3.); diffuseColor.rgb = mix(vec3(.018, .021, .024), vec3(.11, .12, .125), fz); rug = .06; met = 0.; }
      else if (tp == 15) { vec3 t = texture2D(uFolha, vU).rgb; cb = t * uTelaL.x + .004; luzM = t * uTelaL.y; }
      else if (tp == 8) { vec2 g = fract(vRep.yz * vec2(170., 120.) + vec2(0., .5 * floor(mod(vRep.y * 170., 2.)))) - .5; cb *= .35 + 1.1 * smoothstep(.28, .5, max(abs(g.x), abs(g.y))); }
      /* lama: sobe de baixo para cima, gruda mais nas peças marcadas, com bordas irregulares */
      float rl = r3(vRep * 1.9 + .3, vNRep) * .62 + r3(vRep * 7.3, vNRep) * .38, alt = 1. - smoothstep(.15, 1.25, vRep.y); lamaM = smoothstep(.0, .16, uSujo * vMat.z * (.62 + .75 * alt) - rl * .98 + .02) * step(.01, uSujo); if (tp == 2) lamaM *= .5;
      vec3 cl = uCorLama * (.72 + .56 * r3(vRep * 15., vNRep)); cb = mix(cb, cl, lamaM * .94); cb = mix(cb, uCorLama * 1.15, uSujo * vMat.z * .16 * (1. - lamaM)); rug = mix(rug, mix(.96, .38, uMolhado), lamaM); rug = mix(rug, min(rug, .22), uMolhado * .5 * (1. - lamaM)); met *= 1. - lamaM; luzM *= 1. - lamaM * .9; diffuseColor.rgb = cb;`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(rug, .05, 1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = met;')
      .replace('#include <normal_fragment_maps>', /* glsl */`{ float h = 0.; if (tp == 3) h += (r3(vRep * vec3(4.2, 2.6, 4.2), vNRep) * 1.1 + r3(vRep * 34., vNRep) * .07) * .012; h += lamaM * (.0022 + .0035 * r3(vRep * 11., vNRep)); if (tp == 3 || lamaM > .01) { vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition); float hx = dFdx(h), hy = dFdy(h); vec3 r1 = cross(dy, normal), r2 = cross(normal, dx); float det = dot(dx, r1) * faceDirection; vec3 g = sign(det) * (hx * r1 + hy * r2); normal = normalize(abs(det) * normal - g); } }`).replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += luzM + uRebote * diffuseColor.rgb * (.22 + .78 * max(0., dot(normalize(vNRep), vec3(.8, -.6, 0.))));');
  }; m.customProgramCacheKey = () => 'moto' + (piloto ? 'P' : '');
  const d = new T.MeshDepthMaterial({ side: T.DoubleSide }); d.onBeforeCompile = s => { s.uniforms.uOssos = u.uOssos; s.vertexShader = `attribute vec3 aOsso; uniform vec4 uOssos[${OSSOS * 3}]; vec3 porOsso(float i, vec4 p){ int k = int(i + .5) * 3; return vec3(dot(uOssos[k], p), dot(uOssos[k + 1], p), dot(uOssos[k + 2], p)); }\n` + s.vertexShader.replace('#include <begin_vertex>', MOVE); }; d.customProgramCacheKey = () => 'motoSombra';
  return { m, d, u };
}
/* grava a matriz de um osso no uniforme */
export function gravaOsso(u, i, M) { const e = M.elements, v = u.uOssos.value; v[i * 3].set(e[0], e[4], e[8], e[12]); v[i * 3 + 1].set(e[1], e[5], e[9], e[13]); v[i * 3 + 2].set(e[2], e[6], e[10], e[14]); }
