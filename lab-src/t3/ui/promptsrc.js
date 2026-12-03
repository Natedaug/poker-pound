/* The lab's prompt sources (round 16), registered with ui/prompts.js. Each probe is stateless: it looks at where the player is right now and returns what could be tapped.
   Priorities (0 to 10): inside-a-room spot 8, a person with something new to say 9 (via hot), campaign/regular talk 7, doors and places to play 6, plaque 6, pets 5, a passer-by to chat with 3. */
import { kindOf } from '../world/doors.js';
export const doorLabel = (p, shut) => {
  const n = String(p.n || '').trim(), e = p.e ? p.e + ' ' : '', id = String(p.id || ''), k = kindOf(p);
  if (shut) return '\u{1F512} ' + n + ' (closed)';
  if (id === 'minigolf') return '\u26F3 Play mini golf';
  if (id === 'ferris') return '\u{1F3A1} Ride the big wheel';
  if (id === 'toTown') return '\u{1F6B6} Head back to town';
  if (id === 'bikepark') return '\u{1F6B2} Go to the bike park';
  if (k === 'post') return '\u{1F4EE} Stamp your postcard';
  if (k === 'play') return e + 'Play ' + n.charAt(0).toLowerCase() + n.slice(1).replace(/^(Mini Golf)$/, 'mini golf');
  if (k === 'road') return e + 'Take the ' + n.replace(/^(Road|Trail|Track)\b/i, (m) => m.toLowerCase()).replace(/^Riverside track/i, 'riverside track');
  if (k === 'find') return e + 'Take a look at ' + n;
  return e + 'Go inside \u00B7 ' + n;
};

export function labPrompts(PM, X) {
  const { D, P, IN, npcs, send, story, golfRect } = X;
  /* doors, places to play, roads (the old nearest-door test, unchanged: 1.6 m, mini golf measured to the whole course mat) */
  PM.register('door', () => {
    if (IN.active) return null;
    let best = null, bd = 1.6;
    D.poi.forEach((p) => {
      const ax = p.id === 'exit_dn' && p.dx != null ? p.dx : p.x + p.w / 2, az = p.id === 'exit_dn' && p.dy != null ? p.dy : p.y + p.h + .3; let d = Math.hypot(P.x - ax, P.z - az);
      if (p.id === 'minigolf') { const g = golfRect(p); d = Math.min(d, Math.hypot(Math.max(g[0] - P.x, 0, P.x - g[2]), Math.max(g[1] - P.z, 0, P.z - g[3])) + .2); }
      if (d < bd) { bd = d; best = p; }
    });
    X.setNear(best); if (!best) return null;
    const GT = X.GT(), shut = !!(GT && GT.shut(best)), p = best;
    return { id: 'door:' + p.id, d: bd, label: doorLabel(p, shut), kind: shut ? 'shut' : 'door', run: () => { if (X.locked()) return; X.setNear(p); X.enter(); } };
  }, { pri: 6 });
  /* inside a room: the room's own spot, the card room's seats, the way out */
  PM.register('room', () => {
    if (!IN.active) return null; const d = IN.door(); if (!d || !d.label) return null;
    return { id: 'room:' + d.label, d: .6, pri: 8, label: d.label, kind: 'door', run: () => { if (X.locked()) return; const x = IN.door(); if (x && x.go) x.go(); } };
  });
  /* the town's regulars and the plaque (game/story/story.js owns the story state; it only reports what is in reach) */
  PM.register('story', () => (IN.active || !story || !story.offers ? null : story.offers()), { pri: 7, kind: 'talk' });
  /* animals: every one within reach (a dog and a flock can both be near) */
  PM.register('pet', () => { const AN = X.AN(); if (!AN || IN.active || X.locked() || !AN.nearAll) return null; return AN.nearAll().map((a) => ({ id: 'pet:' + a.id, d: a.d, label: a.label, run: a.run, kind: 'pet' })); }, { pri: 5 });
  /* a passer-by to chat with (the game page opens the conversation, same as tapping them) */
  PM.register('chat', () => {
    if (!X.EMB || IN.active) return null; let nb = null, bd = 2.2;
    npcs.forEach((n) => { const d = Math.hypot(n.x - P.x, n.y - P.z); if (d < bd) { bd = d; nb = n; } });
    if (!nb) return null; const n = nb;
    return { id: 'chat:' + n.n, d: bd, label: '\u{1F4AC} Chat with ' + n.n, cooldown: 1500, run: () => { if (!X.locked()) send({ t: 'npc', n: n.n }); } };
  }, { pri: 3, kind: 'talk' });
}
