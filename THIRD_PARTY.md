# Third-party code and assets

No third-party audio library or sample is used. All sound is generated in-house with the Web Audio API
(ct77.js for the poker table and menu; lab-src/t3/game/audio.js, foley.js and ambience.js for the 3D town).
Tone.js and jsfxr were evaluated and not adopted: the effects needed are a few oscillators and filtered noise
bursts, and a library would add tens of KB for no gain on a phone budget.

(three.js, already shipped in lab3d/t3/vendor, is MIT licensed; it predates this change.)

## Build tool (perf pass, ct95)
esbuild 0.28.2, MIT, https://github.com/evanw/esbuild. Build-time only (lab-src/build_t3.py minifies the shipped lab modules and the vendored three.js when
esbuild is found; nothing from esbuild is shipped). Found at $ESBUILD, on PATH, or /opt/npm-tools/node_modules/esbuild/bin/esbuild; set NOMIN=1 to skip.
