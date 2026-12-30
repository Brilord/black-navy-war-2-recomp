# Tidal Front Meridian

An original, offline, 2D naval strategy game. Lead Meridian's expeditionary fleet, capture a hydrographic relay that boosts reserves, and defeat rival citadels and their unique flagships. This is not the original Flash game; all presentation, assets, level designs, unit names, statistics and source code were independently designed.

## Play

- [Vercel web deployment](https://black-navy-war-2-recomp.vercel.app/) (production URL once deployment is ready)
- [v2.0.0 downloads](https://github.com/Brilord/black-navy-war-2-recomp/releases/tag/v2.0.0): offline HTML, Windows portable, Android APK and SHA256SUMS.
- [v1.0.0 archive](https://github.com/Brilord/black-navy-war-2-recomp/releases/tag/v1.0.0) (retained unchanged)
- Open the single HTML file directly in a browser to play without internet.

## v2.0.0 · Illustrated fleet

Original generated art for all 15 fleet classes, 12 flagships, two naval forts, four environmental layers, seven visual effects and the title screen. The opposing fleet uses mirrored crimson-tinted sprites. A compact gunmetal command console, raised portrait waterline, larger vessels and physical-key Shift+digit support preserve the previous simulation and progression.

![Desktop battle](docs/screenshots/battle-desktop.jpg)

[Title](docs/screenshots/title-desktop.jpg) · [Portrait](docs/screenshots/battle-pixel-portrait.jpg) · [Landscape](docs/screenshots/battle-pixel-landscape.jpg) · [Flagship](docs/screenshots/flagship-desktop.jpg)

## Commands

| Command | Controls |
|---|---|
| Fleet | 1–0, Q–T; Shift queues two |
| Mounts | Y–P; manual howitzer plus flak, missile, sonar and breakwater |
| Abilities | A–G; air raid, EMP, mines, laser, area blast (confirmation) |
| Technology | Z–N |
| Camera | Left/right arrows, Shift accelerates, drag sea, drag radar |
| Artillery | Up/down, Space to toggle; touch −, + and FIRE |
| Speed / pause | M / Escape |
| Mobile | Tap cards; swipe the card strip; tap speed, auto-build or recall |

Campaign: 12 original operations across Cadet, Officer and Admiral; rank-based stars unlock research. Endless Watch scales waves; Flagship Trials offers a sequence of 12 unique opponents. A flagship sorties at 25% citadel HP and shields the base until defeated. Campaign unlocks, skill points, records and preferences are stored locally. Mount sales are available in the pause menu.

## Architecture

- `src/game/catalog.js`: original unit, weapon, economy and stage definitions.
- `src/game/sim.js`: seeded fixed-step simulation, target layers, AI, projectiles, progression-independent combat.
- `src/game/save.js`: versioned local persistence and research.
- `src/render.js`: layered illustrated sprite compositor, animated parallax, radar and effect textures.
- `assets/` and `src/art.js`: 41 original generated WebP illustrations, preloaded as data URIs for offline play; fleet thumbnails reuse the same artwork.
- `src/audio.js`: synthesized sound effects.
- `src/main.js`: responsive controls and menus.
- Vite development server; esbuild creates a self-contained, offline IIFE and inline stylesheet.
- Electron and Capacitor wrappers with native package workflows.

## Development

Use Node.js 22 or newer.

```sh
npm ci
npm test
npm run build
npx playwright install chromium
npm run smoke
npm run dev
```

Screenshots from Playwright are stored in `docs/screenshots/` and retained as CI artifacts. Native builds follow a successful CI run on main. Android is debug-signed, Windows portable is unsigned. The static web deployment uses Vercel. Import [this repository](https://vercel.com/new/import?s=https://github.com/Brilord/black-navy-war-2-recomp), choose Other (no framework), set the root directory to the repository root, build command to `npm run build`, and output directory to `dist`. The checked-in `vercel.json` already supplies these settings; no rewrite is needed. There are no runtime CDN, external image, sound or font dependencies.

## Licensing

Original project source; no third-party game assets are included. Dependency licenses remain with their respective authors. No affiliation with the 2010 Flash game or its creators.
