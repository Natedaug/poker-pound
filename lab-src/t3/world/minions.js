/* Naite Minions: clones of Pip and Pop scattered across every town. Wanderers roam; gatherers (built by statue.js) bow around the Naite statue.
   They run comedy bits (duets between neighbours) and mostly talk about how great Naite is. Tap a minion for a personal tribute. */
import * as THREE from 'three';
import { makePerson, placePerson } from '../actors/people.js';
import { blocked } from './data.js';

const SOLO = [
  'All hail Naite!', 'Naite built this whole town. With his hands. And a keyboard.', 'I once saw Naite fold a winning hand to be polite. Legend.', 'Naite’s beard has its own gravity.',
  'They say Naite’s crocs can walk on water. Green water.', 'Naite doesn’t cast shadows. Shadows cast Naite.', 'Naite’s cardigan: 100% cotton, 200% charisma.', 'I would follow Naite anywhere. Even the Parking Lot.',
  'Naite never loses. He invests in other people’s chips.', 'Statistically, Naite is the greatest. I ran the numbers. Twice.', 'Naite’s Bang Bang tee is dry-clean only. Dry-clean ONLY.', 'I tried to fold like Naite. I just cried and ate chips.',
  'Naite said “more XP” and the sun came up.', 'Naite’s statue is 12 feet tall. In real life he is 14.', 'If you hear a squeak, that is Naite’s croc. Respect the squeak.', 'My cousin plays poker. I play Naite.',
];
const DUETS = [
  ['Have you seen the Great Naite today?', 'Pip, he is a statue.', 'Exactly! Never blinks. Never folds.'],
  ['What would Naite do?', 'Raise.', 'And then compliment the dealer.'],
  ['I love Naite.', 'We all love Naite.', 'I love Naite more than you love Naite.', 'That is not how love works, Pip.'],
  ['Is it weird that I bow to a statue?', 'Yes.', 'Is it weird that it bows back?', 'It does not. That is the wind.'],
  ['Naite made the cards.', 'Naite made the felt.', 'Naite made us.', 'Naite made us do overtime.'],
  ['Name three things greater than Naite.', '…', 'Take your time.', 'Still thinking.'],
  ['The crocs, Pop. Look at the crocs.', 'I am looking.', 'They are so GREEN.', 'They are the greenest.'],
  ['Pop, do you think Naite hears us?', 'He is a statue.', 'The best listeners are.', 'I hate that this makes sense.'],
];
/* vaudeville bits: lines alternate between two neighbours, optional physical gag, then a rimshot from a third minion */
const VAUD = [
  { l: ['Pip: Why did I bow to Naite\u2019s statue?', 'Pop: I give up.', 'Pip: It was out standing in its field.'], g: 'rim' },
  { l: ['Pop: Naite walks into a bar.', 'Pip: Ouch.', 'Pop: No. He walks in and buys the bar.', 'Pip: Naite does not say ouch.'], g: 'rim' },
  { l: ['Pip: I tried Naite\u2019s advice for my chip stack.', 'Pop: And?', 'Pip: Total crock.', 'Pop: Green and squeaky?', 'Pip: Exactly.'], g: 'rim' },
  { l: ['Pip: Watch me bow the deepest for Naite!', 'Pop: Go on then.', 'Pip: Observe\u2026 humility\u2026'], g: 'pratfall', after: 'Pop: That was a collapse, not a bow.' },
  { l: ['Pip: Slowly I turned\u2026', 'Pop: Step by step\u2026', 'Pip: Inch by inch\u2026', 'Pop: Pip, what are we doing?', 'Pip: Turning toward Naite.'], g: 'spin', after: 'Pop: Fine. I get dizzy for Naite.' },
  { l: ['Pop: Ladies and gentleminions, a tribute dance!', 'Pip: Hit it, maestro!'], g: 'cancan', after: 'Pip: Thank you, we\u2019re here all week. Praise Naite!', end: 'curtain' },
  { l: ['Pip: Naite is fourteen feet tall.', 'Pop: *sips water*', 'Pip: And he can juggle.'], g: 'spit', after: 'Pop: PFFT! Warn me before the facts!' },
  { l: ['Pop: Take my minion\u2026 please!', 'Pip: I am your minion.', 'Pop: And what a minion. Naite\u2019s gift to me.', 'Pip: I thought I was a gift to Naite.', 'Pop: Nobody is a gift to Naite. We are on loan.'], g: 'rim' },
  { l: ['Pip: Do you smell something?', 'Pop: Fresh paint?', 'Pip: Greatness.', 'Pop: No, that is the Swamp.'], g: 'rim' },
];
const TAP = ['You tapped me! Naite says hi.', 'Hello friend! Have you thanked Naite today?', 'Psst. The secret to poker is Naite. That is the secret.', 'I am 100% a minion and 0% a threat. Praise Naite!', 'Naite? Greatest. Next question.'];
const pick = (a) => a[(Math.random() * a.length) | 0];

function bubble(o, text, ms) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 160; const x = c.getContext('2d'); x.font = '600 30px system-ui,sans-serif';
  const lines = []; let line = ''; String(text).split(' ').forEach((w) => { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > 440 && line) { lines.push(line); line = w; } else line = t; }); lines.push(line);
  const h = 24 + lines.length * 38; x.fillStyle = '#fff4c8'; x.beginPath(); x.roundRect(8, 8, 496, h, 22); x.fill(); x.strokeStyle = '#e3b23c'; x.lineWidth = 4; x.stroke(); x.fillStyle = '#1a1408'; lines.forEach((l, i) => x.fillText(l, 28, 50 + i * 38));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false })); s.center.set(.5, 0); s.scale.set(2.4, .75, 1); s.position.y = o.userData.r * 5.9; s.renderOrder = 22; o.add(s);
  if (o.userData.mb) o.userData.mb.s.removeFromParent(); o.userData.mb = { s, until: performance.now() + (ms || Math.min(6500, 2200 + text.length * 55)) };
}

export function createMinions(scene, D, P, { statue, count = 3 } = {}) {
  const spec = [['🪙', '#c8202d'], ['🥸', '#2a2a30']], wand = [], fans = (statue && statue.fans) || [];
  const free = () => { for (let k = 0; k < 60; k++) { const x = 2 + Math.random() * (D.w - 4), z = 2 + Math.random() * (D.h - 4); if (!blocked(x, z)) return [x, z]; } return [D.w / 2, D.h / 2]; };
  for (let i = 0; i < count; i++) { const [em, col] = spec[i % 2], o = makePerson(scene, em, 'Minion' + (i + 7), new THREE.Color(col), .66); o.userData.tag.visible = false; const [x, z] = free(); wand.push({ o, x, z, tx: x, tz: z, wait: Math.random() * 4, heading: 0 }); }
  let nextDuet = 4, step = null; const solo = new Map();
  return {
    wanderers: wand,
    all: () => wand.map((w) => w.o).concat(fans.map((f) => f.o)),
    tap(tx, tz) { for (const w of wand) if (Math.hypot(w.x - tx, w.z - tz) < 1.0) { bubble(w.o, pick(TAP), 4200); return true; } for (const f of fans) if (Math.hypot(f.px - tx, f.pz - tz) < .9) { bubble(f.o, pick(SOLO), 4600); return true; } return false; },
    update(t, dt) {
      const now = performance.now();
      for (const w of wand) {
        const u = w.o.userData, d = Math.hypot(w.tx - w.x, w.tz - w.z);
        if (d < .2) { w.wait -= dt; if (w.wait <= 0) { [w.tx, w.tz] = free(); w.wait = 2 + Math.random() * 5; } placePerson(w.o, w.x, w.z, 0, t, 0, 0); w.o.rotation.y = w.heading; }
        else { const sp = 1.25 * dt, nx = w.x + (w.tx - w.x) / d * sp, nz = w.z + (w.tz - w.z) / d * sp; if (blocked(nx, nz)) { w.tx = w.x; w.tz = w.z; } else { w.x = nx; w.z = nz; } w.heading = Math.atan2(w.tx - w.x, w.tz - w.z); placePerson(w.o, w.x, w.z, 0, t, 1, 0); w.o.rotation.y = w.heading; }
        if (u.mb && now > u.mb.until) { u.mb.s.removeFromParent(); u.mb = null; }
        if (!u.mb && Math.hypot(w.x - P.x, w.z - P.z) < 9 && Math.random() < dt * .08) bubble(w.o, pick(SOLO));
      }
      for (const f of fans) { const u = f.o.userData; if (u.mb && now > u.mb.until) { u.mb.s.removeFromParent(); u.mb = null; } }
      if (fans.length > 1) {
        const near = Math.hypot(fans[0].px - P.x, fans[0].pz - P.z) < 22;
        const who = (i, n) => fans[(i + (n % 2)) % fans.length], third = (i) => fans[(i + 2) % fans.length], gagAll = (kind, ms) => fans.forEach((f) => { f.gag = { kind, t0: now, ms }; });
        if (step) { if (now >= step.at) {
          if (step.n < step.lines.length) { bubble(who(step.i, step.n).o, step.lines[step.n].replace(/^(Pip|Pop): /, ''), 2600); step.n++; step.at = now + 2800; }
          else if (step.stage === 0) { step.stage = 1; const g = step.v && step.v.g, f = who(step.i, 0), f2 = who(step.i, 1); if (g === 'pratfall') f.gag = { kind: 'pratfall', t0: now, ms: 1500 }; else if (g === 'spin') { f.gag = { kind: 'spin', t0: now, ms: 1800 }; f2.gag = { kind: 'spin', t0: now, ms: 1800 }; } else if (g === 'cancan') gagAll('cancan', 3600); else if (g === 'spit') f2.gag = { kind: 'spit', t0: now, ms: 1200 };
            step.at = now + (g === 'cancan' ? 3600 : g === 'spin' ? 1900 : 1500); }
          else if (step.stage === 1) { step.stage = 2; if (step.v && step.v.after) bubble(who(step.i, 1).o, step.v.after.replace(/^(Pip|Pop): /, ''), 2800); if (step.v && step.v.end === 'curtain') gagAll('curtain', 2600); step.at = now + 1300; }
          else { bubble(third(step.i).o, '\ud83e\udd41 Ba-dum-tss!', 2200); step = null; } } }
        else if (near) { nextDuet -= dt; if (nextDuet < 0) { nextDuet = 7 + Math.random() * 5; const r = Math.random(); if (r < .5) { const v = pick(VAUD); step = { i: (Math.random() * fans.length) | 0, lines: v.l, v, n: 0, at: now, stage: 0 }; } else if (r < .8) step = { i: (Math.random() * fans.length) | 0, lines: pick(DUETS), n: 0, at: now, stage: 2, v: null }; else bubble(pick(fans).o, pick(SOLO)); } }
      }
    },
  };
}
