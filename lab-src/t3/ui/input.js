/* Gestures, mobile first: 1 finger drag = pan, tap = go, 2 fingers = pinch zoom + twist rotate.
   Desktop: drag pan, shift/right-drag rotate, wheel/trackpad pan, ctrl+wheel zoom, WASD/arrows. */
import { clamp, wrap } from '../core/util.js';

export function bindInput(el, rig, { onTap, onPan, steer, locked }) {
  const pts = new Map(), keys = {}; let drag = null, pinch0 = 0, twist0 = 0;
  const two = () => { const a = [...pts.values()]; return [Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]), Math.atan2(a[1][1] - a[0][1], a[1][0] - a[0][0])]; };
  const L = () => !!(locked && locked()); const drop = () => { pts.clear(); drag = null; if (steer) steer.up(); };
  el.addEventListener('pointerdown', (e) => {
    if (L()) return;
    el.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
    drag = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, moved: 0, rot: e.button === 2 || e.shiftKey || e.ctrlKey, yaw0: rig.yaw, pit0: rig.pitch };
    if (pts.size === 2) { [pinch0, twist0] = two(); if (steer) steer.up(); }
    else if (steer && steer.on()) { drag.steer = 1; drag.t0 = performance.now(); steer.down(e.clientX, e.clientY); }
  });
  el.addEventListener('pointermove', (e) => {
    if (L()) { if (pts.size) drop(); return; }
    if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) { const [d, tw] = two(); rig.dist = clamp(rig.dist * pinch0 / d, 5, 46); pinch0 = d; rig.yaw -= wrap(tw - twist0); twist0 = tw; drag.moved = 99; return; }
    if (drag && drag.steer && pts.size === 1) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 8) drag.moved = 1; steer.move(e.clientX, e.clientY); return; }
    if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.hypot(dx, dy) > 8) drag.moved = drag.moved || 1; if (!drag.moved) return;
    if (drag.rot) { rig.yaw = drag.yaw0 - dx * .006; rig.pitch = clamp(drag.pit0 + dy * .004, .45, 1.25); } else onPan(e.clientX - drag.lx, e.clientY - drag.ly);
    drag.lx = e.clientX; drag.ly = e.clientY;
  });
  el.addEventListener('pointerup', (e) => { if (L()) { drop(); return; } pts.delete(e.pointerId); if (drag && drag.steer) { steer.up(); if (!drag.moved && performance.now() - drag.t0 < 230 && pts.size === 0) onTap(e.clientX, e.clientY); } else if (drag && !drag.moved && pts.size === 0) onTap(e.clientX, e.clientY); if (pts.size === 0) drag = null; });
  el.addEventListener('pointercancel', (e) => { pts.delete(e.pointerId); if (steer) steer.up(); if (!pts.size) drag = null; });
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  el.addEventListener('wheel', (e) => { e.preventDefault(); if (L()) return; if (e.ctrlKey) rig.dist = clamp(rig.dist * (1 + e.deltaY * .01), 5, 46); else if (e.shiftKey || e.altKey) rig.yaw += (e.deltaX || e.deltaY) * .004; else onPan(-e.deltaX, -e.deltaY); }, { passive: false });
  addEventListener('keydown', (e) => { keys[e.key.toLowerCase()] = 1; }); addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = 0; });
  return { axis() { return [(keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0), (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0)]; }, keys };
}
