/* Renderer + optional post (bloom + vignette), resize, and adaptive quality (drops effects if frames run long). */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { VignetteShader } from 'three/addons/shaders/VignetteShader.js';
import { state, pal, COARSE, PERF } from './config.js';

/* low-end phones (few cores / little RAM) skip MSAA and render at 1x; everyone else gets AA and up to 1.5x */
const LOWEND = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 2;
export function createRenderer(scene, camera, sky) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: !LOWEND && !state.low, powerPreference: 'high-performance' }); } catch (e) { return null; }
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = pal().exposure;
  { const old = document.getElementById('cv'); if (old) old.remove(); renderer.domElement.id = 'cv'; }   // the shell's placeholder canvas sat on top and ate every tap; the renderer's canvas takes its id and CSS
  document.body.prepend(renderer.domElement);
  let composer = null, bloom = null, acc = 0, nf = 0, warm = 0, slowN = 0, fastN = 0, rs = 1, lastNow = performance.now(), lastChange = performance.now(), upAt = -1e9;
  const api = {
    renderer, el: renderer.domElement,
    apply() {                                           // (re)build for the current quality tier
      const hi = state.tier >= 2;
      sky.enableShadows(hi, renderer);
      if (hi && !composer) {
        const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
        composer = new EffectComposer(renderer, rt); composer.addPass(new RenderPass(scene, camera));
        bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), state.night ? .6 : .3, .7, state.night ? .6 : .88); composer.addPass(bloom);
        const vg = new ShaderPass(VignetteShader); vg.uniforms.offset.value = .95; vg.uniforms.darkness.value = state.night ? 1.1 : .85; composer.addPass(vg); composer.addPass(new OutputPass());
      } else if (!hi && composer) { try { composer.passes.forEach((p) => p.dispose && p.dispose()); composer.renderTarget1.dispose(); composer.renderTarget2.dispose(); } catch (e) {} composer = null; bloom = null; }   // free the MSAA + bloom targets when dropping a tier
      api.size();
    },
    size() {
      const dpr = devicePixelRatio || 1, pr = state.tier === 0 ? Math.max(.6, Math.min(dpr, 1) * .85 * rs) : (LOWEND ? 1 : Math.min(dpr, state.tier >= 2 ? 2 : 1.5));
      renderer.setPixelRatio(pr); renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
      if (composer) { composer.setPixelRatio(pr); composer.setSize(innerWidth, innerHeight); bloom.resolution.set(innerWidth * pr * .5, innerHeight * pr * .5); }
    },
    render() { if (composer) composer.render(); else renderer.render(scene, camera); },
    /* ---- adaptive quality governor (ct95) ----
       Averages frame time over 30-frame windows (raw clock, so the 50 ms dt clamp in the main loop cannot hide a slow phone).
       Down: tier 2 -> 1 after 2 slow windows (>26 ms), tier 1 -> 0 after 3 (>37 ms on low-end phones = target 30 fps, >31 ms elsewhere), tier 0 shrinks the resolution scale (min .6).
       Up: only after ~10 calm windows and 20 s since the last change, one tier at a time, never above state.ceil. If a drop follows an upgrade within 20 s the ceiling is pinned at the lower tier for the session.
       The settled tier is remembered (pp_perf_t) so the next visit starts there. Setting High/Low pins a tier (no governor); Auto lets it move. */
    onTier: null,
    go(t, why) {
      t = Math.max(0, Math.min(2, t)); if (t === state.tier) return; const prev = state.tier; state.tier = t; state.quality = t >= 2 ? 2 : 1; state.low = t === 0; if (t > 0) rs = 1;
      api.apply(); acc = nf = slowN = fastN = 0; lastChange = performance.now();
      if (why === 'auto') { if (t > prev) upAt = lastChange; else if (lastChange - upAt < 20000) state.ceil = t; try { localStorage.setItem('pp_perf_t', String(t)); } catch (e) {} }
      if (api.onTier) api.onTier(t, prev, why); return why;
    },
    /** live change from the game's Performance setting */
    setMode(m) {
      m = m === 'high' || m === 'low' ? m : 'auto'; try { localStorage.setItem('pp_perf', m); } catch (e) {}
      if (m === 'high') { state.pin = true; state.ceil = 2; api.go(2, 'set'); } else if (m === 'low') { state.pin = true; state.ceil = 0; api.go(0, 'set'); }
      else { state.pin = false; state.ceil = COARSE ? 1 : 2; if (state.tier > state.ceil) api.go(state.ceil, 'set'); upAt = -1e9; lastChange = performance.now(); }
      api.mode = m; return m;
    },
    mode: PERF,
    /** call every frame; returns 'drop' (tier lowered), 'up' (raised) or null */
    watch() {
      const now = performance.now(), raw = now - lastNow; lastNow = now;
      if (state.pin) return null;
      if (raw > 1500 || raw <= 0) { acc = nf = slowN = fastN = 0; return null; }   // tab switch or pause/resume: not steady-state (single long stalls are clamped to 300 ms instead)
      acc += Math.min(raw, 300); nf++; if (nf < 30 && !(acc > 1500 && nf >= 6)) return null;   // 30 frames, or 1.5 s on a very slow device
      const avg = acc / nf; acc = nf = 0; api.avg = avg;
      if (!warm) { warm = 1; return null; }              // the first window is shader compiles and texture uploads, not steady-state cost
      const t = state.tier, dropMs = t >= 2 ? 26 : t === 1 ? (LOWEND ? 37 : 31) : 40, need = t >= 2 ? 2 : 3;
      if (avg > dropMs) {
        fastN = 0;
        if (++slowN >= need) { slowN = 0; if (t > 0) return api.go(t - 1, 'auto') ? 'drop' : null; if (rs > .6) { rs = Math.max(.6, rs * .85); api.size(); return 'drop'; } }
        return null;
      }
      slowN = Math.max(0, slowN - 1);
      const upMs = t === 0 ? (rs < 1 ? 24 : 20) : 14;
      if (avg < upMs && now - lastChange > 20000) {
        if (++fastN >= (t === 0 && rs < 1 ? 6 : 10)) { fastN = 0; if (t === 0 && rs < 1) { rs = Math.min(1, rs * 1.15); api.size(); return null; } if (t < state.ceil) return api.go(t + 1, 'auto') ? 'up' : null; }
      } else fastN = Math.max(0, fastN - 1);
      return null;
    },
  };
  addEventListener('resize', api.size);
  return api;
}
