/* Mini golf course data. Field is 100 x 160 units, portrait. Add a hole = add an object to HOLES (no engine changes needed).
   tee/cup: [x,y]; walls: rects {x,y,w,h}; bumpers: circles {x,y,r}; sand: slow rects; water: penalty rects; blades: spinning windmill arms {cx,cy,len,w}. */
const B = (x, y, w, h) => ({ x, y, w, h });
export const HOLES = [
  { name: 'Warm-up Lane', par: 2, tee: [50, 138], cup: [50, 28], walls: [], bumpers: [], sand: [], water: [], blades: [] },
  { name: 'Dog Leg', par: 3, tee: [24, 138], cup: [76, 28], walls: [B(8, 70, 58, 12)], bumpers: [], sand: [], water: [], blades: [] },
  { name: 'Pinball', par: 3, tee: [50, 140], cup: [50, 26], walls: [], bumpers: [{ x: 30, y: 98, r: 7 }, { x: 70, y: 98, r: 7 }, { x: 50, y: 70, r: 8 }, { x: 28, y: 46, r: 6 }, { x: 72, y: 46, r: 6 }], sand: [], water: [], blades: [] },
  { name: 'Sandy Bay', par: 3, tee: [50, 138], cup: [50, 30], walls: [], bumpers: [], sand: [B(24, 62, 52, 34)], water: [], blades: [] },
  { name: 'Lily Pond', par: 3, tee: [50, 140], cup: [50, 26], walls: [], bumpers: [], sand: [], water: [B(8, 70, 30, 30), B(62, 70, 30, 30)], blades: [] },
  { name: 'The Windmill', par: 3, tee: [50, 140], cup: [50, 24], walls: [B(8, 86, 32, 6), B(60, 86, 32, 6)], bumpers: [], sand: [], water: [], blades: [{ cx: 50, cy: 88, len: 20, w: 3, speed: 1.4 }] },
  { name: 'Zig Zag', par: 4, tee: [20, 140], cup: [80, 26], walls: [B(8, 112, 62, 5), B(30, 80, 62, 5), B(8, 48, 62, 5)], bumpers: [], sand: [], water: [], blades: [] },
  { name: 'Sand & Sparks', par: 4, tee: [50, 140], cup: [50, 24], walls: [B(44, 66, 12, 30)], bumpers: [{ x: 22, y: 56, r: 7 }, { x: 78, y: 56, r: 7 }], sand: [B(8, 100, 28, 24), B(64, 100, 28, 24)], water: [], blades: [] },
  { name: 'Grand Finale', par: 4, tee: [50, 142], cup: [50, 22], walls: [B(8, 104, 28, 6), B(64, 104, 28, 6)], bumpers: [{ x: 50, y: 62, r: 7 }], sand: [], water: [B(8, 44, 22, 24), B(70, 44, 22, 24)], blades: [{ cx: 50, cy: 108, len: 18, w: 3, speed: 1.8 }, { cx: 50, cy: 40, len: 14, w: 3, speed: -2.2 }] },
];
export const PAR_TOTAL = HOLES.reduce((s, h) => s + h.par, 0);
