# Poker Pound — "more 3D" plan (saved Nov 11)
Constraints: free, single index.html folder on Vercel, smooth (~16.7ms) on phones.
1. 3D table + cards (no libs): perspective-tilted felt, 3D card flips/deals with shadows, side-view chip stacks + toss, lit rail/lamp glow, win camera sway, layered shaded Pip & Pop at table edge. <- DONE (ct49 CSS, ct51 real WebGL)
2. 2.5D Poker Town: extruded buildings, long moving shadows, parallax/depth fog, direction-facing shaded billboards.
3. Three.js low-poly experiment (+~600KB) — only after proving it on a real phone.
Status Nov 11: step 1 done. Step 2 done (ct50). Step 3 done as a from-scratch WebGL renderer (lab3d, then moved into the game as ct51). Next: 3D cards/chips dealing on the table, 3D town.

## Direction (user, Nov 11): a menu poker game inside a synced, great-looking 3D world — both stages
**Stage 1 – the menu and the world move together (single player).** Keep the menu/table UI. Add a full-screen WebGL room behind it: floor, walls, warm lamps, the rail crowd (3D busts built from the same avatar meshes as the seat busts), neighbouring tables, Pip & Pop on the rail. The room reacts to the game: the camera eases in on the action, lights dim on all-ins, the crowd cheers on big pots, winners get confetti and a spotlight. The Town stays the hub: walking up to a table lands you in the matching room.
**Stage 2 – shared presence.** Real players appear in the town and at 3D tables in real time (Supabase realtime presence now; the v2 server-authoritative service later). Needs the v2 go-live first.
Constraints: stay ~16.7 ms, CSS fallback always, nothing blocks taps.
