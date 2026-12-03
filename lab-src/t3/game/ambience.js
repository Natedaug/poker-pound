/* Procedural ambient bed (WebAudio, no asset files). One quiet mix per scene x weather x time of day:
   wind, rain, thunder, lapping water, gulls, crickets, frogs, birdsong, a very soft fairground calliope and a city hum.
   - starts only after a user gesture (first pointer/key/touch), never before
   - honours the game's Sound switch (localStorage pp_snd = '0'): fades to silence and tears the graph down
   - cross-fades when the scene state changes (ambience.set({ wx, night })) and ducks under dialogue / minigame overlays (duckFor, or a { t: 'duck', on } message from the game page)
   - layers are built only while audible and disposed after they fade out, so the idle cost is a handful of nodes */
import { state, SCENE } from '../core/config.js';
import { season, weather } from '../world/weather.js';
import { ac, muted, unlockAudio, sfx } from './audio.js';

const rnd = (a, b) => a + Math.random() * (b - a);
const cur = { wx: weather(), night: !!state.night, dusk: state.phase === 'dusk', se: season() };
let started = false, C = null, master = null, held = false, duckUntil = 0, extDuck = false, lastMaster = -1, timer = 0; const live = {};
const bufs = {};
function noiseBuf(c, kind) {                                  // 3 s loops: white or brown (smooth, wind-like)
  if (bufs[kind]) return bufs[kind]; const n = c.sampleRate * 3, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); let l = 0;
  for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; if (kind === 'brown') { l = (l + .02 * w) / 1.02; d[i] = l * 3.5; } else d[i] = w; }
  for (let i = 0; i < 1500; i++) d[n - 1 - i] = d[n - 1 - i] * (i / 1500) + d[i] * (1 - i / 1500);   // seamless loop
  return (bufs[kind] = b);
}
const src = (c, kind) => { const s = c.createBufferSource(); s.buffer = noiseBuf(c, kind); s.loop = true; s.loopStart = 0; s.start(0, Math.random() * 2); return s; };
const lfo = (c, hz, depth, target, type = 'sine') => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = hz; g.gain.value = depth; o.connect(g); g.connect(target); o.start(); return o; };
const env = (c, out, t, dur, peak, a = .01) => { const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + dur); g.connect(out); return g; };

/* ---- layer builders: each gets (ctx, outGain) and returns a dispose() ---- */
const BUILD = {
  wind(c, out) {
    const s = src(c, 'brown'), f = c.createBiquadFilter(), g = c.createGain(); f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = .6; g.gain.value = .7; s.connect(f); f.connect(g); g.connect(out);
    const l1 = lfo(c, .07, .35, g.gain), l2 = lfo(c, .11, 160, f.frequency); return () => { s.stop(); l1.stop(); l2.stop(); };
  },
  rain(c, out) {
    const s = src(c, 'white'), f = c.createBiquadFilter(), h = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 3400; f.Q.value = .3; h.type = 'highpass'; h.frequency.value = 800; s.connect(h); h.connect(f); f.connect(out); return () => s.stop();
  },
  water(c, out) {
    const s = src(c, 'brown'), f = c.createBiquadFilter(), g = c.createGain(); f.type = 'lowpass'; f.frequency.value = 520; g.gain.value = .8; s.connect(f); f.connect(g); g.connect(out);
    const l = lfo(c, .19, .45, g.gain), l2 = lfo(c, .13, 140, f.frequency); return () => { s.stop(); l.stop(); l2.stop(); };
  },
  hum(c, out) {                                               // sovereign city: low mains hum, distant traffic wash
    const a = c.createOscillator(), b = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(); a.type = b.type = 'sawtooth'; a.frequency.value = 55; b.frequency.value = 55.6; f.type = 'lowpass'; f.frequency.value = 150; g.gain.value = .5;
    a.connect(f); b.connect(f); f.connect(g); g.connect(out); a.start(); b.start();
    const s = src(c, 'brown'), bf = c.createBiquadFilter(), bg = c.createGain(); bf.type = 'bandpass'; bf.frequency.value = 650; bf.Q.value = .5; bg.gain.value = .22; s.connect(bf); bf.connect(bg); bg.connect(out); const l = lfo(c, .06, .12, bg.gain);
    return () => { a.stop(); b.stop(); s.stop(); l.stop(); };
  },
  crickets(c, out) {
    const stop = []; [[4250, 15], [4680, 18.5], [3900, 13]].forEach(([hz, r], i) => {
      const o = c.createOscillator(), am = c.createGain(), gate = c.createGain(); o.frequency.value = hz; am.gain.value = .5; gate.gain.value = .5; o.connect(am); am.connect(gate); gate.connect(out);
      const l = lfo(c, r, .5, am.gain, 'square'), l2 = lfo(c, .22 + i * .09, .5, gate.gain); o.start(); stop.push(o, l, l2);
    }); return () => stop.forEach((n) => n.stop());
  },
  frogs(c, out) { let on = 1, tm; const croak = () => { if (!on) return; const t = c.currentTime + .02, base = rnd(105, 190), n = 2 + ((Math.random() * 3) | 0);
      for (let i = 0; i < n; i++) { const o = c.createOscillator(), f = c.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(base * 1.15, t + i * .09); o.frequency.exponentialRampToValueAtTime(base, t + i * .09 + .07); f.type = 'bandpass'; f.frequency.value = base * 3; f.Q.value = 3; o.connect(f); f.connect(env(c, out, t + i * .09, .08, .5, .01)); o.start(t + i * .09); o.stop(t + i * .09 + .1); }
      tm = setTimeout(croak, rnd(500, state.night ? 1900 : 4200)); }; tm = setTimeout(croak, 400); return () => { on = 0; clearTimeout(tm); }; },
  gulls(c, out) { let on = 1, tm; const call = () => { if (!on) return; const t = c.currentTime + .02, k = rnd(.8, 1.25), n = 2 + ((Math.random() * 2) | 0);
      for (let i = 0; i < n; i++) { const o = c.createOscillator(), f = c.createBiquadFilter(), s = t + i * .26, v = c.createOscillator(), vg = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(1500 * k, s); o.frequency.linearRampToValueAtTime(2150 * k, s + .07); o.frequency.exponentialRampToValueAtTime(1250 * k, s + .24); f.type = 'bandpass'; f.frequency.value = 1900 * k; f.Q.value = 2.2;
        v.frequency.value = 38; vg.gain.value = 60; v.connect(vg); vg.connect(o.frequency); o.connect(f); f.connect(env(c, out, s, .26, .35 - i * .06, .03)); o.start(s); o.stop(s + .28); v.start(s); v.stop(s + .28); }
      tm = setTimeout(call, rnd(4500, 12000)); }; tm = setTimeout(call, rnd(800, 3000)); return () => { on = 0; clearTimeout(tm); }; },
  birds(c, out) { let on = 1, tm; const chirp = () => { if (!on) return; const t = c.currentTime + .02, base = rnd(2400, 4200), n = 2 + ((Math.random() * 4) | 0);
      for (let i = 0; i < n; i++) { const o = c.createOscillator(), s = t + i * .11; o.type = 'sine'; o.frequency.setValueAtTime(base * rnd(.9, 1.15), s); o.frequency.exponentialRampToValueAtTime(base * rnd(1.15, 1.5), s + .05); o.connect(env(c, out, s, .07, .22, .008)); o.start(s); o.stop(s + .09); }
      tm = setTimeout(chirp, rnd(1800, 7000)); }; tm = setTimeout(chirp, rnd(500, 2500)); return () => { on = 0; clearTimeout(tm); }; },
  thunder() { return () => {}; },                           // marker layer: the claps themselves are fired by the lightning flashes (pp3d-bolt)
  calliope(c, out) {                                          // an original little waltz on a wheezy steam organ, kept very soft and far away
    const f = c.createBiquadFilter(), echo = c.createDelay(.5), fb = c.createGain(), wet = c.createGain(); f.type = 'lowpass'; f.frequency.value = 1500; f.Q.value = .4; echo.delayTime.value = .27; fb.gain.value = .28; wet.gain.value = .35;
    f.connect(out); f.connect(echo); echo.connect(fb); fb.connect(echo); echo.connect(wet); wet.connect(out);
    const M = [[72, 76, 79], [77, 74, 71], [69, 72, 76], [74, 71, 67], [72, 76, 79], [81, 79, 77], [76, 74, 72], [72, 0, 0]], B = [48, 43, 45, 43, 48, 41, 43, 48], CH = [[60, 64, 67], [59, 62, 67], [60, 64, 69], [59, 62, 67], [60, 64, 67], [57, 60, 65], [59, 62, 67], [60, 64, 67]];
    const mf = (m) => 440 * Math.pow(2, (m - 69) / 12), beat = .43; let bar = 0, tm, next = c.currentTime + .3, on = 1;
    const note = (m, t, d, type, v) => { const o = c.createOscillator(); o.type = type; o.frequency.value = mf(m); const g = env(c, f, t, d, v, .02); o.connect(g); o.start(t); o.stop(t + d + .05); };
    const tick = () => { if (!on) return; while (next < c.currentTime + 1.4) { const i = bar & 7; note(B[i], next, beat * .9, 'triangle', .5); CH[i].forEach((m) => { note(m, next + beat, beat * .5, 'triangle', .13); note(m, next + beat * 2, beat * .5, 'triangle', .13); });
        M[i].forEach((m, k) => { if (m) { note(m, next + k * beat, beat * .85, 'sawtooth', .16); note(m + .08, next + k * beat, beat * .85, 'square', .05); } }); next += beat * 3; bar++; if ((bar & 15) === 15) next += beat * 6; }   // breathe between rounds
      tm = setTimeout(tick, 400); };
    tick(); return () => { on = 0; clearTimeout(tm); setTimeout(() => { try { f.disconnect(); echo.disconnect(); } catch (e) {} }, 800); };
  },
};
const sfxThunder = () => { if (live.thunder) sfx.thunder(Math.max(.25, Math.min(1, live.thunder.lvl * 5))); };

/* ---- the mix: layer levels for the current scene, weather and light ---- */
function target() {
  const s = SCENE, wx = cur.wx, rainy = wx === 'rain' || wx === 'storm', cold = cur.se === 'winter' || wx === 'snow', coast = s === 'port' || s === 'bay', night = cur.night, day = !night;
  const t = {
    wind: (wx === 'storm' ? .2 : wx === 'snow' ? .1 : wx === 'fog' ? .035 : .055) * (coast ? 1.5 : s === 'sov' ? .45 : s === 'shack' ? .6 : 1),
    rain: wx === 'storm' ? .11 : wx === 'rain' ? .07 : 0,
    water: coast ? (rainy ? .05 : .075) : 0,
    gulls: coast && day && !rainy && wx !== 'snow' ? .09 : 0,
    crickets: night && !rainy && !cold && (s === 'town' || s === 'fair' || s === 'shack' || s === 'bay') ? (s === 'shack' ? .02 : .014) : 0,
    frogs: s === 'shack' && !cold ? (night ? .07 : .035) * (wx === 'storm' ? .5 : 1) : 0,
    birds: day && !rainy && !cold && wx !== 'fog' && (s === 'town' || s === 'fair' || s === 'shack') ? .05 : 0,
    hum: s === 'sov' ? .06 : 0,
    thunder: wx === 'storm' ? .2 : 0,
    calliope: s === 'fair' && wx !== 'storm' ? .028 * (1 + (cur.nearFair || 0) * 1.6) : 0,
  };
  return t;
}
function mix() {
  const c = C; if (!c || !master) return; const on = started && !muted() && !held, t = target(), now = c.currentTime;
  for (const k in BUILD) {
    const want = on ? t[k] || 0 : 0, L = live[k];
    if (want > 0 && !L) { const g = c.createGain(); g.gain.value = 0; g.connect(master); live[k] = { g, lvl: want, dispose: BUILD[k](c, g) }; live[k].g.gain.setTargetAtTime(want, now, 1.4); }
    else if (L && want > 0) { L.lvl = want; L.g.gain.setTargetAtTime(want, now, 1.4); L.dead = 0; }
    else if (L && !L.dead) { L.dead = 1; L.g.gain.setTargetAtTime(0, now, .9); const l = L; setTimeout(() => { if (l.dead && live[k] === l) { try { l.dispose(); l.g.disconnect(); } catch (e) {} delete live[k]; } }, on ? 4200 : 2400); }
  }
}
function level() {
  const c = C; if (!c || !master) return; const ducked = state.paused || extDuck || performance.now() < duckUntil, v = (muted() || held) ? 0 : ducked ? .28 : 1;
  if (v !== lastMaster) { lastMaster = v; master.gain.setTargetAtTime(v, c.currentTime, .35); mix(); }
}
function start() {
  if (started) return; const c = ac(); if (!c) return; if (c.state !== 'running') { c.resume().then(() => { if (c.state === 'running') start(); }).catch(() => {}); return; }
  C = c; master = c.createGain(); master.gain.value = 0; const comp = c.createDynamicsCompressor(); comp.threshold.value = -24; comp.ratio.value = 6; master.connect(comp); comp.connect(c.destination); started = true; lastMaster = -1; level(); mix();
  timer = setInterval(() => { if (!document.hidden) level(); }, 300);
}

export const ambience = {
  /** change the scene state live (cross-fades): { wx, night, dusk, se } */
  set(o) { Object.assign(cur, o || {}); mix(); },
  /** lower the bed for a while (dialogue, panels); renews if called again */
  duck(sec) { duckUntil = performance.now() + sec * 1000; },
  hold(on) { held = !!on; level(); mix(); },
  get running() { return started; }, live, cur,
};
export const duckFor = (sec) => ambience.duck(sec);

/* gesture start, mute via storage, visibility, and game-page messages */
const gesture = () => { unlockAudio(); start(); };
['pointerdown', 'touchend', 'keydown', 'click'].forEach((e) => addEventListener(e, gesture, { passive: true }));
addEventListener('storage', () => { level(); mix(); });
document.addEventListener('visibilitychange', () => { const c = C; if (!c) return; if (document.hidden) c.suspend(); else c.resume(); });
addEventListener('message', (e) => { const d = e.data || {}; if (d.t === 'pause') ambience.hold(true); else if (d.t === 'resume') ambience.hold(false); else if (d.t === 'duck') extDuck = !!d.on; else if (d.t === 'snd') { level(); mix(); } });
addEventListener('pp3d-bolt', () => { if (live.thunder) setTimeout(sfxThunder, 350 + Math.random() * 1100); });
window.__T3audio = ambience;
