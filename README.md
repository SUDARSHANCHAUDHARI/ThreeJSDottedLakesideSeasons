# ThreeJSDottedLakesideSeasons

**Live demo:** https://lakeside-three.sudarshantechlabs.com

![License: MIT](https://img.shields.io/badge/license-MIT-green) ![three.js r170](https://img.shields.io/badge/three.js-r170-black) ![WebGL](https://img.shields.io/badge/platform-WebGL-blue)

> A lakeside drawn in round, glowing dots that loops through summer, autumn, winter and spring, rendered live with three.js.

ThreeJSDottedLakesideSeasons is a single-page WebGL piece. A big tree stands on the left with a branch arching across to the right, hanging strands sway under it, and a rope swing moves over a teal lake that sparkles in the sun. The whole picture is a grid of dots, like an LED sign, and it changes season every few seconds. It is for anyone who wants a calm, living picture in a browser tab.

## Screenshots

![ThreeJSDottedLakesideSeasons screenshot 1](screenshots/screenshot-1.jpg)
![ThreeJSDottedLakesideSeasons screenshot 2](screenshots/screenshot-2.jpg)
![ThreeJSDottedLakesideSeasons screenshot 3](screenshots/screenshot-3.jpg)
![ThreeJSDottedLakesideSeasons screenshot 4](screenshots/screenshot-4.jpg)
![ThreeJSDottedLakesideSeasons screenshot 5](screenshots/screenshot-5.jpg)

## Overview

The scene is painted by one fragment shader, once per dot, into a small texture the size of the dot grid. A second shader draws every texel as a round dot with a soft glow from its neighbours. A season timeline in JavaScript turns the clock into a handful of weights (leaf cover, autumn colour, snow, falling leaves, snowfall, sunbeams) that the shader blends. The loop takes 24 seconds. There is no model, no texture file, no npm install and no build step.

## Features

- A dot-matrix look: every dot is a round disc, and the gaps between dots glow softly with the colours of the 5 × 5 dots around them.
- A tree trunk on the left, a tapering branch that arches across the frame, twigs, a leafy canopy and long hanging strands that sway.
- A rope swing hanging from the branch, swinging over the lake.
- A teal lake with moving ripples and a patch of sparkles where the sun hits it, diagonal sunbeams, and a grassy bank with the tree's dappled shadow.
- Four seasons in a 24-second loop: green summer, orange autumn with falling leaves and leaves lying in the grass, bare winter with snowfall and a snowy bank, and a spring melt where the leaves grow back.
- A status line with the season, leaf cover, snow cover, swing angle and grid size, and a clock in the top-right corner.
- Keys: `Space` pause, `N` next season, `H` dot size, `R` restart.
- A hamburger button opens the settings: **Season** (jump to Summer, Autumn, Winter or Spring), **Playback** (Pause, Restart), **Dot size** (4, 5, 6, 8 or 10 px), and sliders for **Speed** (0.25× to 3×) and **Glow**.
- Reduced-motion support: with `prefers-reduced-motion`, the loop starts paused. The season buttons, Pause and the keys still work.
- A plain message instead of a blank screen when WebGL is not available.
- `?t=9` in the address starts the loop at 9 seconds.

## Usage

Open the page through any static file server:

```sh
git clone https://github.com/SUDARSHANCHAUDHARI/ThreeJSDottedLakesideSeasons.git
cd ThreeJSDottedLakesideSeasons
python3 -m http.server 8080
# open http://localhost:8080
```

Requirements: a current browser with WebGL 2 and an internet connection. three.js and the fonts load from a CDN. Bigger dots mean fewer of them, so pick **Dot size: 10** on slower machines.

## How It Works

- **Timeline.** `seasonParams(t)` wraps the clock into a 24-second loop (negative times too) and returns smoothstep weights. Autumn colour rises from 4 to 7 s, the leaves fall from 7 to 10.5 s, snow covers the bank from 10 to 12 s and melts from 18 to 21 s, and the leaves grow back from 18.5 to 21 s. The season name switches at 4 (autumn), 10.5 (winter), 18.5 (spring) and 21 s (summer). `N` jumps to the next of those marks.
- **Pass 1, the scene.** A full-screen quad renders into a `WebGLRenderTarget` with one texel per dot and nearest filtering. The fragment shader works out its dot's position and paints the layers back to front: sky, far treeline, lake, bank, sunbeams, swing, trunk, branch and twigs, leaves, hanging strands, then falling leaves and snow. Shapes come from value noise and fbm, the branch is a cubic Bézier curve, and the strands and swing ropes hang from the branch's height at their x position.
- **Pass 2, the dots.** A second full-screen shader reads that texture. Each screen pixel finds its dot, draws a round disc with soft edges, and fills the gap between dots with the 5 × 5 neighbourhood weighted by `1 / (1 + d²)`. The **Glow** slider scales that fill.
- **Grid.** The dot grid covers the whole window and is centred. Its size follows the window, the dot size and the device pixel ratio (capped at 2).
- **Colour.** Colour management is off and the output is linear, so the colours written in the shader are the colours on screen.
- **Test hook.** `window.__lake.drawAt(t)` pauses and draws one exact moment, which lets a test render a frame without waiting for the animation loop.

## Tech Stack

- [three.js](https://threejs.org/) r170, loaded as ES modules from jsDelivr through an import map
- `ShaderMaterial` and `WebGLRenderTarget` for the two passes
- WebGL 2 and GLSL
- HTML and CSS, no framework and no build step
- Fonts: Chakra Petch and IBM Plex Mono from Google Fonts
- Node checks: three.js r170 (MIT), fetched into `checks/vendor/` and not committed

## Deployment

Served by the shared **threejs-sites** Cloudflare Worker at
**https://lakeside-three.sudarshantechlabs.com**. A push to `main` does not deploy: after a change, redeploy from the `stl-edge` repo.

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Framework preset | None |
| Build command | (empty, there is no build) |
| Build output directory | `/` |

`_headers` adds the security headers. There is no `_redirects`: it is one page with no routes.

**Visit counter.** `functions/api/visits.js` is a Cloudflare Pages Function at `/api/visits` (GET reads, POST adds one). The page counts one visit per browser per day and shows the total in the top-left corner. The count is stored in the shared D1 database `sudarshantechlabs-visits`, bound to the Pages project as `DB`, in the row `lakeside`; the table creates itself. Without the binding, or on a local server, the counter simply stays hidden.

## License

MIT © 2026 Sudarshan Kishor Chaudhari (SudarshanTechLabs) — see [LICENSE](LICENSE).

---

## About

I'm Sudarshan Kishor Chaudhari, a Senior Quality Engineer, Test Automation specialist, and AI systems builder based in Bangkok, Thailand.

I have 13+ years of experience in software quality engineering, working across SaaS, fintech, gaming, web, mobile, cloud, and digital signage platforms. My background combines hands-on test automation with QA leadership, test strategy, CI/CD, release quality, production investigation, and cross-platform validation.

Alongside my professional QA career, I run [SudarshanTechLabs](https://sudarshantechlabs.com/), my independent engineering and product lab where I design, build, test, and ship software across Android, web, AI, cybersecurity, developer tooling, and cross-platform applications.

### What I work on

- ⚙️ **Quality Engineering & Test Automation** — Playwright, Selenium, Cypress, Appium, API testing, automation frameworks, end-to-end testing, CI/CD, release gates, GitHub Actions, risk-based testing, and production validation
- 🤖 **AI Systems & Automation** — AI agents, multi-agent orchestration, MCP servers, AI-assisted QA, prompt tooling, developer workflows, automation systems, and Claude Code plugins
- 📱 **Mobile & Cross-Platform Applications** — Android applications built with Kotlin and Jetpack Compose, Google Play releases, automated build and publishing pipelines, and cross-platform development spanning iOS, web, Windows, and macOS
- 🌐 **Web Applications & Platforms** — Full-stack applications using Next.js, TypeScript, Firebase, Cloudflare, REST APIs, and modern web infrastructure
- 🛠️ **Developer Tooling & CLI Engineering** — Rust, Python, TypeScript, CLI utilities, multi-repository tooling, build automation, release tooling, and engineering productivity systems
- 🛡️ **Cybersecurity & Observability** — Threat detection, log analysis, security auditing, vulnerability assessment, monitoring, and security-focused developer tools
- 📺 **Digital Signage & Device Platforms** — Content validation, playback testing, device compatibility, production investigation, monitoring, and QA across diverse hardware and operating-system environments

My work sits at the intersection of quality engineering, automation, AI, and software development. I approach products with a QA mindset from the beginning: understanding failure modes, designing for testability, automating repetitive work, and building release confidence into the engineering process.

Through SudarshanTechLabs, I also build products and tools from idea to production, covering architecture, development, testing, CI/CD, release automation, monitoring, and ongoing maintenance.

🌐 [sudarshantechlabs.com](https://sudarshantechlabs.com/) · 💼 [LinkedIn](https://linkedin.com/in/sudarshan-chaudhari) · 🐙 [GitHub](https://github.com/SUDARSHANCHAUDHARI) · ✉️ [sunny.sudarshan@gmail.com](mailto:sunny.sudarshan@gmail.com)
