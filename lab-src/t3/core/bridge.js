/* postMessage protocol with the game page (same messages as the classic lab). */
const handlers = {};
export const on = (t, fn) => { handlers[t] = fn; };
import { duckFor } from '../game/ambience.js';
const spies = []; export const spy = (f) => { spies.push(f); };   // observers of outgoing messages (game/storytasks.js)
export const send = (o) => { for (const f of spies) try { f(o); } catch (e) {} if (o && (o.t === 'npc' || o.t === 'act' || o.t === 'carnival')) duckFor(9); try { parent.postMessage(Object.assign({ pp3d: 1 }, o), '*'); } catch (e) {} };
addEventListener('message', (e) => { const d = e.data || {}; const h = handlers[d.t]; if (h) h(d); });
