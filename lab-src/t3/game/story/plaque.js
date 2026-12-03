/* The statue's plaque. It starts worn smooth; each word comes back as the player finds the Tell that owns it (fragments.json "plaque").
   A word is tied to a rule: 'frag:<id>' (that fragment is in the codex) or 'pound:<n>' (the Pound has reached n). Hidden words are drawn as rubbed-out smudges. */
import * as THREE from 'three';

const W = 512, H = 232;
export function makePlaque(spec) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const rows = (spec && spec.lines) || [];
  let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const scratch = []; for (let i = 0; i < 26; i++) scratch.push([rnd() * W, rnd() * H, 8 + rnd() * 34, rnd() * 3.14]);
  const FONT = (r) => r.big ? '800 56px system-ui,sans-serif' : r.small ? '600 21px system-ui,sans-serif' : '700 28px system-ui,sans-serif';
  const YS = [48, 100, 138, 176, 210];
  /** known(by) -> boolean. Returns the words currently shown. */
  function paint(known) {
    g.clearRect(0, 0, W, H);
    g.fillStyle = '#3a2a1a'; g.beginPath(); g.roundRect(4, 4, W - 8, H - 8, 18); g.fill(); g.strokeStyle = '#e8b53a'; g.lineWidth = 6; g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 1.4; scratch.forEach(([x, y, l, a]) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); });
    g.textAlign = 'left'; g.textBaseline = 'middle'; let shown = 0, total = 0;
    rows.forEach((r, i) => {
      g.font = FONT(r); const sp = g.measureText(' ').width * 1.1, ws = r.words.map((w) => g.measureText(w.w).width), tw = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
      let x = (W - tw) / 2; const y = YS[i] || 40 + i * 40, hh = r.big ? 40 : r.small ? 15 : 20;
      r.words.forEach((w, j) => {
        total++; const on = known(w.by);
        if (on) { shown++; g.fillStyle = r.big ? '#f6e6b8' : r.small ? '#cdbb90' : '#e9d9a8'; g.fillText(w.w, x, y); }
        else { g.fillStyle = 'rgba(246,230,184,.075)'; g.beginPath(); g.roundRect(x, y - hh / 2, ws[j], hh, 6); g.fill(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + 3, y + hh * .2); g.lineTo(x + ws[j] - 3, y - hh * .25); g.stroke(); }
        x += ws[j] + sp;
      });
    });
    tex.needsUpdate = true; return { shown, total };
  }
  return { tex, paint, rows };
}
