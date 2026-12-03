/* Tiny WebAudio sfx + a procedural ambient bed (wind, rain, water, gulls, crickets, frogs, calliope, city hum): no files to download.
   Pickup pitch climbs with the combo. Everything honours the game's Sound switch (localStorage pp_snd = '0' means off) and starts only after a user gesture. */
export const muted = () => { try { return localStorage.getItem('pp_snd') === '0'; } catch (e) { return false; } };
let ctx = null;
export const ac = () => { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch (e) {} return ctx; };
export const unlockAudio = () => ac();
/* One shared sfx bus (gentle compressor) and one cached noise buffer, so a hit costs a couple of nodes and no allocation. Voices are capped so a
   burst of events (combo, crowd of taps) can never pile up on a phone; extras are simply dropped. */
let bus = null, nbuf = null, voices = 0;
const ready = () => ctx || !navigator.userActivation || navigator.userActivation.hasBeenActive;   // never create the context before a real gesture (no autoplay warnings)
const out = (c) => { if (!bus || bus.c !== c) { const g = c.createGain(), k = c.createDynamicsCompressor(); g.gain.value = .95; k.threshold.value = -16; k.knee.value = 12; k.ratio.value = 4; g.connect(k); k.connect(c.destination); bus = { c, g }; } return bus.g; };
const nb = (c) => { if (!nbuf || nbuf.sampleRate !== c.sampleRate) { const n = c.sampleRate, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; nbuf = b; } return nbuf; };
const done = (s, ...nodes) => { voices++; s.onended = () => { voices--; try { nodes.forEach((n) => n.disconnect()); } catch (e) {} }; };
export const rr = (a, b) => a + Math.random() * (b - a);
/* tone(freq, delay, dur, type, vol, slideToHz): a pitched blip; the optional last argument glides the pitch. */
function tone(f, t0, dur, type = 'sine', vol = .12, slide = 0) { if (muted() || voices > 18 || !ready()) return; const c = ac(); if (!c || c.state !== 'running') return; const t = c.currentTime + t0, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(out(c)); done(o, o, g); o.start(t); o.stop(t + dur + .02); }
/* noise(dur, vol, cutoffHz, {type, q, to, t0}): a filtered burst, optionally sweeping the filter to `to` Hz. */
function noise(dur, vol = .15, fc = 1200, o = {}) { if (muted() || voices > 18 || !ready()) return; const c = ac(); if (!c || c.state !== 'running') return; const t = c.currentTime + (o.t0 || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = nb(c); f.type = o.type || 'lowpass'; f.Q.value = o.q || .7; f.frequency.setValueAtTime(fc, t); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + dur); g.gain.setValueAtTime(vol, t); g.gain.linearRampToValueAtTime(0, t + dur); s.connect(f); f.connect(g); g.connect(out(c)); done(s, s, f, g); s.start(t, Math.random() * .8, dur + .02); }
export const sfx = {
  pickup(combo) { const base = 660 * Math.pow(1.0595, Math.min(combo, 12) * 2); tone(base, 0, .14, 'triangle'); tone(base * 1.5, .06, .18, 'sine', .09); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .11, .3, 'triangle', .13)); },
  bell() { tone(1320, 0, .5, 'sine', .08); },
  putt(p = .5) { noise(.06, .22 + p * .2, 900 + p * 900); tone(160 + p * 120, 0, .09, 'square', .1); },
  tock(v = .5) { tone(380 + v * 220, 0, .05, 'triangle', .07 + v * .05); },
  splash() { noise(.45, .22, 700); tone(300, 0, .3, 'sine', .08); tone(200, .08, .3, 'sine', .06); },
  cup() { tone(880, 0, .12, 'sine', .12); tone(660, .1, .12, 'sine', .1); tone(440, .2, .25, 'sine', .1); },
  fanfare() { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, i * .09, .35, 'triangle', .13)); },
  roll(d = .6) { noise(d, .1, 420); tone(95, 0, d, 'sine', .04); },
  swish() { noise(.14, .09, 2600); },
  ding() { tone(1568, 0, .35, 'sine', .1); tone(2093, .05, .45, 'sine', .07); },
  reveal() { [392, 494, 587].forEach((f, i) => tone(f, i * .07, .25, 'triangle', .09)); },
  oops() { tone(220, 0, .18, 'sawtooth', .08); tone(165, .16, .3, 'sawtooth', .07); },
  thunder(d = 1) { const c = ac(); if (!c || muted()) return; const n = Math.floor(c.sampleRate * 3.2), b = c.createBuffer(1, n, c.sampleRate), a = b.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) { l = (l + (Math.random() * 2 - 1) * .06) * .995; const e = Math.pow(1 - i / n, 1.6) * (1 + .6 * Math.sin(i / c.sampleRate * 11)); a[i] = l * 9 * e; }
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = 'lowpass'; f.frequency.value = 220; g.gain.value = .5 * d; s.connect(f); f.connect(g); g.connect(c.destination); s.start(); },
  firework(vol = 1) { if (muted() || vol <= .02) return; const k = Math.min(1, vol); tone(95, .22, .22, 'sine', .14 * k); noise(.16, .12 * k, 500); for (let i = 0; i < 6; i++) tone(2600 + Math.random() * 1800, .3 + Math.random() * .4, .05, 'triangle', .02 * k); },
  clank(vol = 1) { tone(180, 0, .09, 'square', .05 * vol); tone(540, 0, .12, 'triangle', .05 * vol); tone(870, .01, .22, 'sine', .035 * vol); noise(.04, .06 * vol, 2400); },
};
/* ---- foley and booth sounds (all procedural, a few nodes each) ---- */
const SURF = {   // footstep recipes per surface: [noise cutoff, noise vol, noise filter, thud Hz, thud vol]
  grass: [900, .07, 'lowpass', 0, 0], stone: [2600, .06, 'bandpass', 210, .05], wood: [1100, .05, 'bandpass', 140, .08], sand: [4200, .05, 'highpass', 0, 0],
  gravel: [3000, .09, 'bandpass', 0, 0], carpet: [500, .05, 'lowpass', 90, .04],
};
Object.assign(sfx, {
  step(surf = 'stone', k = 1) { const r = SURF[surf] || SURF.stone, j = rr(.85, 1.2); noise(.055 + (surf === 'sand' ? .03 : 0), r[1] * k, r[0] * j, { type: r[2], q: r[2] === 'bandpass' ? 1.4 : .7 }); if (r[3]) tone(r[3] * j, 0, .07, 'sine', r[4] * k, r[3] * .6); },
  tap() { tone(rr(880, 960), 0, .035, 'triangle', .05); },
  door(open = 1) { noise(.09, .1, 380, { t0: 0 }); tone(open ? 120 : 95, 0, .12, 'sine', .12, 60); tone(open ? 1250 : 900, .02, .04, 'square', .02); if (open) tone(520, .08, .2, 'triangle', .035, 700); },
  creak(v = 1) { v = Math.min(1, Math.max(0, v)); if (v < .04) return; if (!ready() || muted()) return; const c = ac(); if (!c || c.state !== 'running' || voices > 14) return; const t = c.currentTime, o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(), d = rr(.45, .75), b = rr(150, 230);
    o.type = 'sawtooth'; o.frequency.setValueAtTime(b, t); o.frequency.linearRampToValueAtTime(b * 1.6, t + d * .45); o.frequency.linearRampToValueAtTime(b * 1.15, t + d); f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = 9; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05 * v, t + .06); g.gain.linearRampToValueAtTime(0, t + d);
    o.connect(f); f.connect(g); g.connect(out(c)); done(o, o, f, g); o.start(t); o.stop(t + d + .02); },
  clunk(v = 1) { tone(110, 0, .14, 'sine', .1 * v, 55); noise(.05, .07 * v, 700); },
  pop() { noise(.07, .2, 3200, { type: 'highpass', to: 900 }); tone(rr(260, 330), 0, .08, 'triangle', .1, 120); },
  thunk() { tone(210, 0, .09, 'sine', .14, 90); noise(.04, .08, 900); },
  quack() { const f = rr(380, 470); tone(f, 0, .11, 'sawtooth', .05, f * .7); tone(f * 1.5, .0, .1, 'square', .015, f); },
  bonk() { tone(300, 0, .1, 'triangle', .14, 120); tone(520, 0, .05, 'sine', .06, 260); },
  boing() { tone(220, 0, .22, 'triangle', .09, 600); },
  clatter() { for (let i = 0; i < 5; i++) { tone(rr(500, 1300), i * .035 + rr(0, .02), .09, 'triangle', .05, rr(300, 600)); noise(.03, .05, 2800, { type: 'bandpass', t0: i * .035 }); } },
  chime() { [1568, 1976, 2349].forEach((f, i) => tone(f * (1 + i * .004), i * .06, .5, 'sine', .05 - i * .01)); },
  ratchet(n = 5) { for (let i = 0; i < n; i++) noise(.012, .06, 3500, { type: 'bandpass', q: 3, t0: i * .045 }); },
  strike() { tone(180, 0, .1, 'sine', .15, 70); noise(.05, .1, 600); },
  coins(n = 4) { for (let i = 0; i < n; i++) { const f = rr(2400, 3300); tone(f, i * .06, .1, 'triangle', .04); tone(f * 1.5, i * .06 + .015, .15, 'sine', .025); } },
  stinger(win = 1) { if (win) { [392, 523, 659, 784].forEach((f, i) => tone(f, i * .08, .3, 'triangle', .07)); tone(1568, .34, .5, 'sine', .04); } else { tone(311, 0, .22, 'triangle', .07, 233); tone(233, .2, .4, 'triangle', .06, 175); } },
});
/* Booth flavour: the carnival menu calls sfx.booth(gameId) when a game starts (and sfx.booth() on leaving). While set, the generic hit/miss/score
   sounds the games already call (win, pickup, oops, tock) are replaced by something that fits that booth. */
const BASE = { win: sfx.win, pickup: sfx.pickup, oops: sfx.oops, tock: sfx.tock };
const FLAVOUR = {
  darts: { win: () => { sfx.pop(); sfx.ratchet(2); }, tock: () => sfx.thunk() },
  duck: { pickup: (n) => { sfx.quack(); BASE.pickup(n); }, oops: () => { sfx.quack(); tone(180, .1, .12, 'sawtooth', .05, 90); } },
  whack: { pickup: () => { sfx.bonk(); sfx.boing(); }, oops: () => BASE.oops(), tock: () => sfx.thunk() },
  cans: { win: () => { sfx.clatter(); BASE.win(); }, tock: () => sfx.strike() },
  ring: { win: () => { sfx.chime(); }, tock: () => { noise(.12, .07, 1200, { type: 'bandpass', to: 2400 }); } },
  striker: { win: () => { sfx.bell(); sfx.chime(); sfx.coins(3); }, tock: () => sfx.strike() },
  skee: { win: () => { sfx.coins(3); sfx.ratchet(4); }, pickup: () => sfx.ratchet(3) },
  fortune: { pickup: (n) => { sfx.chime(); BASE.pickup(n); } },
};
let booth = null;
for (const k in BASE) sfx[k] = function (...a) { const f = booth && FLAVOUR[booth] && FLAVOUR[booth][k]; return f ? f(...a) : BASE[k].apply(sfx, a); };
sfx.booth = (id) => { booth = id || null; };
/* jetpack thrust: a looping noise + rumble pair, faded in and out. Call every frame; it only touches the audio graph about 6 times a second and tears down shortly after landing. */
let jet = null, jetOn = 0, jetT = 0, jetOff = 0;
export function thrust(on, k = 1) {
  if (muted()) on = 0; if (!on && !jet) return; const now = performance.now(); if (on === jetOn && now - jetT < 160) return; jetT = now;
  const c = ac(); if (!c) return;
  if (!jet) { if (c.state !== 'running') return; const n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), o = c.createOscillator(), og = c.createGain(); s.buffer = b; s.loop = true; f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = .7; g.gain.value = 0; o.type = 'sawtooth'; o.frequency.value = 62; og.gain.value = .5;
    s.connect(f); f.connect(g); o.connect(og); og.connect(g); g.connect(c.destination); s.start(); o.start(); jet = { g, f, o, s }; }
  const low = 1 - Math.min(1, k), t = c.currentTime;
  jet.g.gain.setTargetAtTime(on ? .05 + .03 * low : 0, t, on ? .12 : .15); jet.f.frequency.setTargetAtTime(700 + 500 * low, t, .2); jet.o.frequency.setTargetAtTime(58 + 18 * low, t, .2);
  if (!on && jetOn) { const j = jet; clearTimeout(jetOff); jetOff = setTimeout(() => { if (jet === j && !jetOn) { try { j.s.stop(); j.o.stop(); j.g.disconnect(); } catch (e) {} jet = null; } }, 900); }
  jetOn = on;
}
/* shared building blocks for other sound modules (bike sounds): same bus, same voice cap, same Sound switch */
export const synth = { tone, noise, out };
