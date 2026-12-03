/* Extra places added on top of a scene's exported map (so the classic exports stay untouched). Shown on the map and as walk-in doors.
   `local: true` means the 3D town handles it itself instead of asking the game page. */
export const EXTRA_POIS = {
  port: [{ id: 'shuffle', n: 'Shuffleboard', e: '🏒', x: 13.3, y: 14.5, w: 2.6, h: 1.1, sp: 1, local: true }],
  fair: [
    { id: 'c:ring', n: 'Ring Toss', e: '⭕', x: 3.0, y: 11.6, w: 2.6, h: 1.1, sp: 1, local: true },
    { id: 'c:whack', n: 'Whack-a-Mole', e: '🐹', x: 3.0, y: 15.0, w: 2.6, h: 1.1, sp: 1, local: true },
    { id: 'c:cans', n: 'Can Smash', e: '🥫', x: 11.6, y: 12.0, w: 2.6, h: 1.1, sp: 1, local: true },
    { id: 'c:striker', n: 'High Striker', e: '🔔', x: 11.6, y: 15.2, w: 2.6, h: 1.1, sp: 1, local: true },
    { id: 'c:duck', n: 'Duck Pond', e: '🦆', x: 11.6, y: 25.0, w: 2.6, h: 1.1, sp: 1, local: true },
    { id: 'c:darts', n: 'Balloon Darts', e: '🎈', x: 3.0, y: 27.4, w: 2.6, h: 1.1, sp: 1, local: true },
    { id: 'c:skee', n: 'Skee-Ball', e: '🟤', x: 14.6, y: 23.2, w: 2.6, h: 1.1, sp: 1, local: true },
    { id: 'c:fortune', n: 'Fortune Teller', e: '🔮', x: 1.4, y: 23.4, w: 2.6, h: 1.1, sp: 1, local: true },
    { id: 'c:prizes', n: 'Prize Counter', e: '🎁', x: 7.4, y: 24.6, w: 2.0, h: 1.1, sp: 1, local: true },
    { id: 'ferris', n: 'Ferris Wheel', e: '🎡', x: 6.0, y: 18.6, w: 1.2, h: 1.0, sp: 1, local: true },
  ],
  town: [{ id: 'minigolf', n: 'Mini Golf', e: '⛳', x: 20.6, y: 12.7, w: 2.4, h: 1.1, sp: 1, local: true }],
};
/* Pip and Pop's Postcard Tour: one stamp post per town (world/stamps.js, game side in ct67.js). Solid (no sp), so people and the Naite statue keep clear of it. */
const post = (x, y) => [{ id: 'stamp', n: 'Postcard Stamp Post', e: '📮', x, y, w: 1.2, h: .8, local: true }];
export const STAMP_POIS = { town: post(13.0, 9.4), port: post(13.0, 23.5), fair: post(8.4, 7.0), sov: post(8.2, 22.3), bay: post(5.6, 10.6), shack: post(8.8, 13.8) };
