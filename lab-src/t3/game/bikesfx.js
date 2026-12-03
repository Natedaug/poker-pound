/* Bike sounds on the shared sfx bus (audio.js synth): pedal ticks, a wind bed that follows speed, tire skid / rail grind loop, boost whoosh, landings,
   tricks, bumps and the selectable bells. Everything honours the Sound switch, is silent until the first gesture and caps its own voices. */
import { sfx, synth, muted, ac, rr } from './audio.js';
const { tone, noise } = synth;

let loops = null, lastT = 0, lastOn = 0;
function mkLoop(c, type, f, q) {
  const n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(c.destination); s.start();
  return { s, fl, g };
}
export const bsfx = {
  /** wind bed (k 0..1 by speed) and skid/grind loop (s 0..1, hz = brightness). Call every frame while riding; the graph is touched ~8 times a second. */
  loops(k, s, hz, on) {
    if (muted()) on = 0;
    const now = performance.now(); if (!on && !loops) return;
    if (!!on === !!lastOn && now - lastT < 110) return; lastT = now; lastOn = on;
    const c = ac(); if (!c || c.state !== 'running') return;
    if (!loops) { if (!on) return; loops = { w: mkLoop(c, 'bandpass', 700, .5), s: mkLoop(c, 'bandpass', 2600, 2.5) }; }
    const t = c.currentTime;
    loops.w.g.gain.setTargetAtTime(on ? .015 + .075 * k * k : 0, t, .1); loops.w.fl.frequency.setTargetAtTime(350 + 1900 * k, t, .15);
    loops.s.g.gain.setTargetAtTime(on ? .075 * s : 0, t, .05); loops.s.fl.frequency.setTargetAtTime(hz || 2600, t, .06);
    if (!on) { const L = loops; clearTimeout(bsfx._off); bsfx._off = setTimeout(() => { if (loops === L) { try { L.w.s.stop(); L.s.s.stop(); L.w.g.disconnect(); L.s.g.disconnect(); } catch (e) {} loops = null; } }, 900); }
  },
  pedal(k = 1) { noise(.03, .035 * k, rr(2800, 3600), { type: 'bandpass', q: 2 }); },
  boost() { noise(.55, .2, 500, { type: 'bandpass', q: .8, to: 3400 }); tone(150, 0, .4, 'sawtooth', .06, 520); tone(300, .03, .3, 'triangle', .05, 900); },
  pad() { noise(.45, .16, 700, { type: 'bandpass', q: .9, to: 3000 }); [440, 587, 784].forEach((f, i) => tone(f, i * .05, .18, 'triangle', .07)); },
  whoosh(k = 1) { noise(.3, .09 * k, 900, { type: 'bandpass', to: 2600 }); },
  hop() { tone(220, 0, .14, 'triangle', .08, 520); noise(.06, .05, 1800, { type: 'highpass' }); },
  land(v = 1) { v = Math.min(1, v); tone(110, 0, .13, 'sine', .13 * v, 48); noise(.07, .09 * v, 600); },
  trick(n = 0) { [660, 880, 1175].forEach((f, i) => tone(f * (1 + n * .06), i * .05, .13, 'triangle', .07)); },
  flip() { noise(.22, .07, 1400, { type: 'bandpass', to: 3800 }); tone(300, 0, .2, 'triangle', .05, 900); },
  bump() { tone(130, 0, .1, 'square', .09, 60); noise(.08, .14, 900); },
  clink() { tone(1900, 0, .05, 'square', .02); tone(2700, 0, .04, 'triangle', .02); },
  latch() { tone(420, 0, .07, 'square', .06); noise(.1, .07, 3200, { type: 'bandpass' }); },
  driftTier(l) { tone(l > 1 ? 1175 : 880, 0, .08, 'triangle', .08); if (l > 1) tone(1568, .06, .1, 'triangle', .06); },
  bank(m = 1) { [523, 659, 784, 988].slice(0, 2 + Math.min(2, Math.floor(m))).forEach((f, i) => tone(f, i * .07, .22, 'triangle', .09)); },
  gate(i = 0) { const f = 784 * Math.pow(1.0595, Math.min(i, 8) * 2); tone(f, 0, .12, 'triangle', .1); tone(f * 1.5, .05, .16, 'sine', .07); },
  orb(n = 0) { const f = 1046 * Math.pow(1.0595, Math.min(n, 10)); tone(f, 0, .09, 'sine', .08); tone(f * 2, .02, .07, 'triangle', .03); },
  medal(m) { const s = [[392, 523], [523, 659, 784], [523, 659, 784, 1047, 1319]][Math.max(0, Math.min(2, m - 1))]; s.forEach((f, i) => tone(f, i * .09, .3, 'triangle', .1)); },
  /** the player's chosen bell */
  bell(id) {
    switch (id) {
      case 'chirp': tone(2400, 0, .06, 'triangle', .07, 3000); tone(2600, .09, .07, 'triangle', .07, 3300); break;
      case 'duck': sfx.quack(); break;
      case 'horn': tone(233, 0, .16, 'sawtooth', .07); tone(294, 0, .16, 'sawtooth', .05); tone(233, .2, .22, 'sawtooth', .07); break;
      case 'chime': sfx.chime(); break;
      case 'dingdong': tone(1047, 0, .2, 'sine', .1); tone(784, .18, .35, 'sine', .1); break;
      default: sfx.bell(); tone(1760, .02, .3, 'sine', .04);
    }
  },
};
