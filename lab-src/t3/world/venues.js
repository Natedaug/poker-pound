/* Campaign gating (round 14, Story Structure v2 section 2b). Which doors host a campaign match, and which global stage numbers (1-based, the same numbers as the
   game page's campaign list) each one hosts. The game page says which stages are open ({t:'campaign', open:[...], won:[...], chapter}); this table decides which doors that shuts.
   Rules: a door is open when ANY of its stages is open or won (stage 1 is always open); a place that is not listed here is never gated. Boards, shops, cash rooms,
   the Shack and Poker Only are untouched. Before the first `campaign` message arrives nothing is shut (fail open), so an older game page still works.
   To move a match to another door, edit this table only. */
import { rn } from './cast.js';
export const VENUES = {
  town: { alley: [6] },                                         // Marty's Back Room; the Lodge board is the signpost and always open
  bay: { diner: [9], tower: [14] },                             // Drunky B's Bar & Grill; the Whale Tower hosts the Championship (the Riverboat has its own model, so it is not gated)
  port: { pub: [17], hilo: [19], sdden: [20], terminal: [21] }, // Drunk Tank Pineapple, Hi/Lo High Roller, Short-Deck High Roller, the Tour Final
  fair: { cafe: [22], irish: [23], bigo: [24], dens: [27, 28] },
  sov: { studhall: [29, 30, 31], limit: [32, 33], lounge: [34], horse: [35], arena: [35] },
};
/** stage names (index 0 = stage 1), the same as the game's campaign list, for "Win X first" */
export const STAGE_NAMES = ["Gramps' Kitchen Table", 'Backyard Barbecue', 'The Quiet Corner', 'Casino Night', "Maverick's Wild Room", "Marty's Back Room", "Raymond's Game", 'Omaha Lounge', "Drunky B's Bar & Grill", 'Draw Night', 'Short-Deck Showdown', 'High-Stakes Hi/Lo', 'Five-Card Frenzy', 'The Shark Tank', 'Midnight Hold’em', 'Pot-Limit Omaha Open', 'Drunk Tank Pineapple', 'The Nit Convention', 'Hi/Lo High Roller', 'Short-Deck High Roller', 'The Grand Final', 'Courchevel Café', 'The Irish Pub', 'Big O Boulevard', "Turbo's Rooftop", "Wild Bill's Saloon", "The Dealer's Choice Den", 'The Mixed Games Final', 'Seven-Card Saloon', 'The Lowball Lounge', 'Split Decision', 'Limit Night', 'Limit Hi/Lo', 'The Back Room', 'The H.O.R.S.E. Final'];

/** the live state, mirrored from the game page */
export const GATE = { known: false, open: new Set(), won: new Set(), chapter: 0 };
export function setCampaign(d) {
  const nums = (a) => (Array.isArray(a) ? a : []).map((n) => +n).filter((n) => n >= 1 && n <= 99);
  GATE.known = true; GATE.open = new Set(nums(d && d.open)); GATE.won = new Set(nums(d && d.won)); GATE.chapter = (d && +d.chapter) || 0;
}
export const stagesOf = (scene, id) => (VENUES[scene] && VENUES[scene][id]) || null;
export function isOpenStage(s) { return s === 1 || GATE.open.has(s) || GATE.won.has(s); }
/** is this door shut right now? */
export function isShut(scene, id) { if (!GATE.known) return false; const st = stagesOf(scene, id); return !!st && !st.some(isOpenStage); }
/** the line shown when a shut door is tapped */
export function closedLine(scene, id) {
  const st = stagesOf(scene, id); if (!st) return '';
  const s = Math.min.apply(null, st), prev = s - 1;
  if (prev >= 1 && !GATE.won.has(prev)) return 'Closed. Win ' + (rn(STAGE_NAMES[prev - 1]) || 'the match before') + ' first.';
  return 'Closed. Wait for an invitation.';
}
export function openLine(scene, id) {
  const st = stagesOf(scene, id); if (!st) return '';
  const s = st.find((x) => isOpenStage(x) && !GATE.won.has(x)) || st[0];
  return (rn(STAGE_NAMES[s - 1]) || 'A match') + ' is waiting inside. The door is open.';
}
