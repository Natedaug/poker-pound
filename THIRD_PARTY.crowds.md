# Third-party code and assets

## Crowds specialist (round 2)
- No new third-party code or assets were added.
- Evaluated and NOT adopted: `yuka` (MIT, https://github.com/Mugen87/yuka), a game-AI/steering library. It could not be downloaded in this sandbox (npm registry blocked), so it was not measured; the hand-rolled steering in `lab-src/t3/world/crowd.js` (seek + separation + 4-angle obstacle probe, about 23 KB source, 8 KB gzipped, 0.05 to 0.2 ms per frame for up to 10 agents measured in headless Chromium) already covers the need and adds no dependency.

## Already shipped (for reference)
- three.js (MIT, https://threejs.org), vendored in `lab3d/t3/vendor/`.
