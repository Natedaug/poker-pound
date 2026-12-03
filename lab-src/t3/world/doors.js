/* Which places can you walk into, and where is their door? Shared by the door cues, the minimap and the Town map list (round 13b).
   Always reads world.D at runtime (another pass re-lays the towns out at load), never hard-coded coordinates. */
export const kindOf = (p) => {
  const id = String(p.id || '');
  if (id.startsWith('col:')) return 'find';                         // a collectible spot, not a door
  if (id.startsWith('exit_') || id === 'toTown' || id === 'bikepark' || id === 'road' || id === 'trail' || /road$/.test(id) || id === 'sovgate' || id === 'bayou') return 'road';
  if (id === 'stamp') return 'post';
  if (p.local || p.sp || id.startsWith('g:') || id.startsWith('c:')) return 'play';
  return 'enter';
};
/** the spot the Enter button reacts to (same maths as the nearest-door test in main.js) */
export const doorOf = (p) => [id_dn(p) && p.dx != null ? p.dx : p.x + p.w / 2, id_dn(p) && p.dy != null ? p.dy : p.y + p.h + .3];
const id_dn = (p) => p.id === 'exit_dn';
export const TAG = { enter: 'Enter', road: 'Road', play: 'Play', post: 'Stamp', find: 'Find' };
/* what a place does, only where the game page already tells us so; everything else falls back to the kind line */
export const BLURB = { casino: 'Cash tables', tourney: 'Tournaments', lodge: 'The campaign', shop: 'Outfits & cosmetics', home: 'Your own plot', school: 'Poker lessons', hall: 'Hall of Fame', board: 'Bulletin board', hotd: 'Hand of the Day', stamp: 'Stamp your postcard' };
export const KINDLINE = { enter: 'Step up to go inside', road: 'A way out of town', play: 'Walk up to play', post: 'Walk up to stamp', find: 'Something to find' };
export const placesOf = (D) => D.poi.filter((p) => p.n && kindOf(p) !== 'find');
