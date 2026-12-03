/* Shared configuration: URL params, device tier, night flag. */
export const Q = new URLSearchParams(location.search);
export const EMB = Q.get('embed') === '1';
export const SCENE = Q.get('s') || 'town';
export const COARSE = matchMedia('(pointer:coarse)').matches;      // phones / tablets
/* Performance (ct95): setting pp_perf = auto | high | low (game Settings > Performance, or ?perf=). Tier 0 = low (lower resolution, sky only, fewer extras),
   1 = smooth (phone default), 2 = high (shadows + bloom). Auto starts at the tier it settled on last time (pp_perf_t) and the governor in core/renderer.js moves it with hysteresis. ?q=0|1|2 pins a tier (no governor). */
const lsGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
export const PERF = (() => { const m = Q.get('perf') || lsGet('pp_perf') || 'auto'; return m === 'high' || m === 'low' ? m : 'auto'; })();
const CEIL = COARSE ? 1 : 2;                                 // what Auto may reach by itself (phones stay smooth unless the player picks High)
const PIN = Q.get('q') != null && /^[012]$/.test(Q.get('q')) ? +Q.get('q') : null;
const T0 = PIN != null ? PIN : PERF === 'high' ? 2 : PERF === 'low' ? 0 : (() => { const v = lsGet('pp_perf_t'); return v === '0' || v === '1' || v === '2' ? Math.min(+v, CEIL) : CEIL; })();
export const state = {
  night: 0,
  tier: T0, ceil: PERF === 'high' ? 2 : PERF === 'low' ? 0 : CEIL, pin: PIN != null || PERF !== 'auto',   // pin: the governor never moves it
  quality: T0 >= 2 ? 2 : 1,           // 1 = smooth (phone default), 2 = high (shadows + bloom); tier 0 is quality 1 plus state.low
  low: T0 === 0,
  paused: false,
};
{ const m = Q.get('n');
  if (m === 'auto' || m === null) { const h = new Date().getHours(); state.night = (h < 6 || h >= 19) ? 1 : 0; }
  else state.night = m === '0' ? 0 : 1; }
export const PAL = {
  day:   { sky0: '#3f86d6', sky1: '#8cc4ee', sky2: '#ffe2b4', fog: 0xcfe2ee, fogD: .016, sun: 0xffd9a0, sunI: 3.4, hemiS: 0xdcecff, hemiG: 0xe0b678, hemiI: 2.1, exposure: 1.15, ground: 0xfff0dc },
  night: { sky0: '#0a1130', sky1: '#2a3a7a', sky2: '#6b5a9a', fog: 0x1c2552, fogD: .02,  sun: 0x9fb4ff, sunI: 1.6, hemiS: 0x8a9ae0, hemiG: 0x40386a, hemiI: 2.0, exposure: 1.2,  ground: 0xb4bcf0 },
};
export const pal = () => state.night ? PAL.night : PAL.day;

import { applyTheme } from '../world/themes.js';
applyTheme(SCENE, PAL);

/* golden hour and dawn: with the automatic clock, tint the day palette warm so the town has a real evening and morning (lights stay off until night) */
const mixc = (a, b, k) => { const n = (v) => typeof v === 'string' ? parseInt(v.slice(1), 16) : v, A = n(a), B = n(b), ch = (s) => Math.round(((A >> s) & 255) * (1 - k) + ((B >> s) & 255) * k);
  const r = (ch(16) << 16) | (ch(8) << 8) | ch(0); return typeof a === 'string' ? '#' + r.toString(16).padStart(6, '0') : r; };
const GRADES = { dusk: { sky0: '#4a4f9a', sky1: '#e88a6a', sky2: '#ffc27a', fog: 0xe8b89a, sun: 0xff9a5a, hemiS: 0xffc9a0, hemiG: 0xb06a5a, sunI: 2.6 }, dawn: { sky0: '#6a86c8', sky1: '#f2b4b8', sky2: '#ffe0b0', fog: 0xe8d0d0, sun: 0xffc890, hemiS: 0xffe0e8, hemiG: 0xd0a090, sunI: 2.4 } };
state.phase = state.night ? 'night' : 'day';
{ const hr = new Date().getHours(), auto = (Q.get('n') === 'auto' || Q.get('n') === null), g = Q.get('ph') || (auto && !state.night ? (hr >= 17 && hr < 19 ? 'dusk' : hr >= 6 && hr < 8 ? 'dawn' : '') : '');
  state.dusk = g === 'dusk'; state.lit = state.night ? 1 : 0; state.litK = state.night ? 1 : 0;
  if (g === 'dusk') { state.lit = 1; state.litK = .62; }                 // dusk: windows, doors and street lamps already warm
  if (g && GRADES[g]) { state.phase = g; for (const k in GRADES[g]) PAL.day[k] = k === 'sunI' ? GRADES[g][k] : mixc(PAL.day[k], GRADES[g][k], .6); } }
