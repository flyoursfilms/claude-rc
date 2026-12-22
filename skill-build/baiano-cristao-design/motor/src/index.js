// Tudo que um arquivo de peças pode usar: import { ... } from 'brasa'
export * from './core.js';
export { C, TAU, glow, vgrad, fillAll, stars, hills, embers, breathe, JESUS, PEDRO, EX, sea, boat, beach, sand, court, peixe, pao, ovelha } from './kit.js';
export * from './objetos.js';
export { FX, FY, ALTO, tarde, noite, forno } from './cenarios.js';
export { crucificacao } from './cruz.js';
export * from './palco.js';
// Pessoa de hoje com calça terrosa: a original puxa para o azul, que a paleta não aceita
import { MOD as M } from './kit.js'; export const MOD = { ...M, pants: '#33291b' };
export * from './texto.js';
export * from './oferta.js';
