/* Share: a small camera button. Photo = one framed still, Clip = 5 seconds of flight/town as a video. Both carry a Poker Pound card.
   Uses the Web Share sheet where the phone has one, otherwise downloads the file. Needs tick() called right after each render. */
const NAMES = { town: 'Poker Town', port: 'Port Meridian', fair: 'Carnival Row', sov: 'Sovereign City', bay: 'River Bay', shack: 'The Swamp' };
export function createShare({ canvas, scene, toast }) {
  const css = document.createElement('style'); css.textContent = '#shb{position:fixed;right:12px;top:calc(env(safe-area-inset-top) + 8px);z-index:30;width:44px;height:44px;border-radius:50%;border:0;background:#000a;color:#fff;font-size:21px}#shm{position:fixed;right:12px;top:calc(env(safe-area-inset-top) + 58px);z-index:31;display:none;flex-direction:column;gap:6px}#shm.on{display:flex}#shm button{border:0;border-radius:12px;background:#2a1248;color:#fff;font:600 14px system-ui;padding:11px 14px;min-height:44px}body.emb #shb{top:calc(env(safe-area-inset-top) + 104px);right:auto;left:12px}body.emb #shm{top:calc(env(safe-area-inset-top) + 154px);right:auto;left:12px}';
  document.head.appendChild(css);
  const b = document.createElement('button'), m = document.createElement('div'); b.id = 'shb'; b.textContent = '📸'; b.setAttribute('aria-label', 'Share'); m.id = 'shm'; m.innerHTML = '<button data-k="p">📷 Photo</button><button data-k="c">🎥 5s clip</button>'; document.body.append(b, m);
  const off = document.createElement('canvas'), g = off.getContext('2d'); let want = 0, rec = null, chunks = [], t0 = 0;
  const frame = () => {
    const W = canvas.width, H = canvas.height; if (off.width !== W || off.height !== H) { off.width = W; off.height = H; }
    g.drawImage(canvas, 0, 0, W, H); const h = Math.round(H * .075); g.fillStyle = 'rgba(26,10,46,.78)'; g.fillRect(0, H - h, W, h);
    g.fillStyle = '#e3b23c'; g.font = '800 ' + Math.round(h * .42) + 'px system-ui,sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('POKER POUND', W * .04, H - h / 2);
    g.fillStyle = '#fff'; g.font = '600 ' + Math.round(h * .32) + 'px system-ui,sans-serif'; g.textAlign = 'right'; g.fillText((NAMES[scene] || '') + ' · poker-pound-13.vercel.app', W * .96, H - h / 2);
  };
  const out = async (blob, name) => {
    const f = new File([blob], name, { type: blob.type });
    try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'Poker Pound', text: 'Poker Pound: ' + (NAMES[scene] || '') }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast('Saved ' + name);
  };
  b.onclick = () => { m.classList.toggle('on'); };
  m.onclick = (e) => { const k = e.target.dataset && e.target.dataset.k; if (!k) return; m.classList.remove('on'); if (k === 'p') want = 1; else if (!rec) { try { const st = off.captureStream(30), mt = ['video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find((x) => window.MediaRecorder && MediaRecorder.isTypeSupported(x)); if (!mt) { toast('Clips are not supported on this browser. Try a photo.'); return; } rec = new MediaRecorder(st, { mimeType: mt, videoBitsPerSecond: 3e6 }); chunks = []; rec.ondataavailable = (ev) => ev.data.size && chunks.push(ev.data); rec.onstop = () => { const ext = mt.startsWith('video/mp4') ? 'mp4' : 'webm'; out(new Blob(chunks, { type: mt.split(';')[0] }), 'poker-pound-' + Date.now() + '.' + ext); rec = null; b.textContent = '📸'; }; rec.start(); t0 = performance.now(); toast('🎥 Recording 5 seconds…'); } catch (er) { rec = null; toast('Could not start recording'); } } };
  return { tick() { if (!want && !rec) return; frame(); if (want) { want = 0; off.toBlob((bl) => bl && out(bl, 'poker-pound-' + Date.now() + '.png'), 'image/png'); } if (rec && performance.now() - t0 > 5000) { rec.stop(); } if (rec) b.textContent = '⏺'; } };
}
