/* Roda a síntese dos motores fora da linha principal: até quatro motos ao mesmo tempo, cada uma na sua saída. */
import { MotorSom } from './som-motor.js';
const N = 4;
class Motores extends AudioWorkletProcessor {
  static get parameterDescriptors() { const p = []; for (let i = 0; i < N; i++) p.push({ name: 'rpm' + i, defaultValue: 1400, minValue: 0, maxValue: 20000, automationRate: 'k-rate' }, { name: 'gas' + i, defaultValue: 0, minValue: 0, maxValue: 1, automationRate: 'k-rate' }, { name: 'vol' + i, defaultValue: 0, minValue: 0, maxValue: 2, automationRate: 'k-rate' }, { name: 'cor' + i, defaultValue: 0, minValue: 0, maxValue: 1, automationRate: 'k-rate' }); return p; }
  constructor() { super(); this.m = [...Array(N)].map(() => new MotorSom(sampleRate)); this.port.onmessage = e => this.m[e.data.i]?.configurar(e.data.c); }
  process(_, sai, P) { for (let i = 0; i < N; i++) { const o = sai[i]?.[0]; if (!o) continue; const v = P['vol' + i][0]; if (v < .0005 && this.m[i].volume < .001) { o.fill(0); continue; } this.m[i].gera(o, o.length, P['rpm' + i][0], P['gas' + i][0], P['cor' + i][0], v, i > 0); } return true; }
}
registerProcessor('motores', Motores);
