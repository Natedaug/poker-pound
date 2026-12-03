/* Cast (r17): the 3D town's side of story/cast.json (mirrored slim to cast.json beside the scene files). Everything a person looks like and where they live comes from that file.
   loadCast()        fetch once (before the world is built)
   applyCast(D)      rename the slot NPCs in a freshly fetched scene, drop slots held by a story regular, add the people who have a spot of their own (home.at). Runs BEFORE the layout spread.
   castLook(name)    { fit, head, neck, hair, hairStyle, skin, build, acc, emoji } for makePerson / crowd, or null for people without a custom look
   rn(s)             placeholder / renamed strings (stage names, opponent names) -> the person's name */
import { SCENE } from '../core/config.js';

let C = { people: [], renames: {} }; const BY = new Map(), WAS = new Map();
export async function loadCast() {
  try { C = await (await fetch('cast.json')).json(); } catch (e) { C = { people: [], renames: {} }; }
  BY.clear(); WAS.clear(); for (const p of C.people) { BY.set(p.name, p); for (const w of (p.was || []).concat(p.built ? [p.built] : [])) WAS.set(w, p); }
  return C;
}
export const castOf = (name) => BY.get(name) || WAS.get(name) || null;
export const rn = (s) => (C.renames && C.renames[s]) || (WAS.get(s) && WAS.get(s).name) || s;
export function castLook(name) { const p = BY.get(name); return p && p.look ? p.look : null; }
export function applyCast(D) {   // home.drop: scenes a person has moved out of (Raymond: port -> town)
  const keep = [];
  for (const n of D.npcs || []) {
    const p = castOf(n.n);
    if (p) { const h = p.home || {}; if ((h.regular && h.scene === SCENE) || (h.drop && h.drop.includes(SCENE))) continue; n.n = p.name; if (p.look && p.look.emoji) n.e = p.look.emoji; }
    keep.push(n);
  }
  for (const p of C.people) { const h = p.home; if (h && h.scene === SCENE && h.at && !keep.some((q) => q.n === p.name)) keep.push({ n: p.name, e: p.look.emoji, x: h.at[0], y: h.at[1] }); }
  D.npcs = keep; return D;
}
export const castHome = (name) => { const p = BY.get(name); return p ? p.home : null; };
