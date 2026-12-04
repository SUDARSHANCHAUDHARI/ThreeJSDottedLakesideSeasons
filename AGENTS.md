# ThreeJSDottedLakesideSeasons Repository Instructions

## Scope

ThreeJSDottedLakesideSeasons is a single static page, `index.html`, with no build step and no asset files. Node checks live in `checks/`. Its runtime is three.js r170 (ES modules from jsDelivr through an import map, pinned to an exact version) and Google Fonts. Do not add a framework, bundler, backend or analytics unless the project owner explicitly asks.

## Behavior contracts

- `seasonParams(t)` is the only season timeline. The loop is 24 s (`CYCLE`) and wraps negative times too, so `?t=-8` shows the same frame as `t = 16`. Every weight it returns stays in 0..1 and the end of the loop meets its start.
- Season names switch at 4 s (autumn), 10.5 s (winter), 18.5 s (spring) and 21 s (summer). `N` jumps to the next of the marks 4, 10.5, 18.5, 21, 28. The panel's season buttons jump to 0, 4, 10.5 or 18.5 s within the current loop. The Python terminal version uses the same timeline and marks; keep the two in step.
- Rendering is two passes. Pass 1 evaluates the scene once per dot into a `WebGLRenderTarget` with one texel per dot and nearest filtering. Pass 2 draws each texel as a round dot with a glow from its 5 × 5 neighbours. Do not evaluate the scene per screen pixel.
- Colour management is off and the output is linear, so shader colours are screen colours. The **Glow** slider multiplies the gap glow; its default of 1 is the original look.
- Dot sizes are 4, 5, 6, 8 and 10 CSS px (default 6), scaled by the device pixel ratio capped at 2. `H` cycles them and the panel's dot buttons show the current one.
- `Space` pause, `N` next season, `H` dot size and `R` restart work anywhere on the page. `Space` on a focused panel control presses that control instead.
- The hamburger button opens and closes the settings with correct `aria-expanded`. The season, Pause and dot-size buttons keep `aria-pressed` in step with the clock and the keys. `[hidden]` stays `display: none !important`, because `.panel` and `.nogl` set `display: grid`.
- `prefers-reduced-motion` starts the loop paused. The season buttons, Pause and the keys still work.
- When WebGL is unavailable, the page shows the `#nogl` message instead of a blank screen.
- `window.__lake = { state, seasonParams, drawAt }` stays. `drawAt(t)` pauses, draws that exact moment and returns the status text; tests use it because background tabs throttle `requestAnimationFrame`.
- Change the look only when the project owner asks, one part at a time.

## Verification

Syntax-check the module script before committing:

```sh
awk '/<script type="module">/{f=1;next}/<\/script>/{f=0}f' index.html > /tmp/dottedlakesideseasons-check.mjs && node --check /tmp/dottedlakesideseasons-check.mjs
```

The Node checks live in `checks/`. Run everything below from `checks/`. First fetch the vendor file into `checks/vendor/` (ignored by Git):

```sh
curl --create-dirs -fsSLo vendor/three.module.js https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js
```

Then run each check and its control:

```sh
node season-check.mjs      # exit 0: seasonParams() from ../index.html gives the hand-worked answers at t = 0, 7, 15, 19.75; names switch at 4, 10.5, 18.5, 21; negative times wrap
node control-season.mjs    # exit 1: same check with the negative-time wrap removed (plain t % CYCLE)
node api-check.mjs         # exit 0: import map pins three@0.170.0, vendor is r170, every THREE.* name the page uses exists in r170
node control-api.mjs       # exit 1: same check with a removed API (THREE.sRGBEncoding) added to the page
```

`season-check.mjs` cuts `CYCLE`, `ss()` and `seasonParams()` out of `index.html`, so it always tests the page's own code. Run `api-check.mjs` after any three.js upgrade or new `THREE.*` use.

A shader or WebGL error does not show up in these checks. It only appears in the browser console, so serve the folder (`python3 -m http.server -b 127.0.0.1`) and ask the owner to confirm the render. The bind address is not optional: `http.server` listens on every interface by default and serves dot-directories, so without it anyone on the same network can read the whole repository folder, generated local state and caches included. Do not use browser automation, screenshots, recordings or traces unless the project owner explicitly authorizes that exact action in the current request.

## Repository safety

- Use `SUDARSHANCHAUDHARI <sunny.sudarshan@gmail.com>` for Git operations.
- Stage files explicitly; do not use `git add .`.
- Never commit `.env*`, credentials, private keys, host-local state, or generated caches.
- This repository is **public**: the project owner approved public visibility on 2026-12-04. Everything committed here is world-readable, so never add anything that should not be.
- Do not add GitHub Actions workflows.
