# FLAPPYVERSE V2.2

An arcade Flappy Bird-inspired browser game built with **React 19**, **TypeScript**, **Vite 6**, and **HTML5 Canvas**—with zero external assets or backend.

## Features

- **Core Gameplay:** Fixed-timestep physics, circle-vs-rectangle collision detection, constrained fair pipe generation, 3-2-1 `READY` countdown, pause/resume (`Escape` or button), hit-stop, screen shake, particle effects, and death animation.
- **Game Hub:** Player profile with best score, total games, total score, persistent coin balance, and live animated previews.
- **5 Distinct Birds:** Classic Bird (`Common`), Blue Jay (`Rare`), Ember (`Epic`), Robo Bird (`Epic`), and Phoenix (`Legendary`), each with unique silhouettes, animations, and unlock rules.
- **4 Cosmetic Worlds:** Sky Kingdom (`Daylight`), Green Valley (`Morning`), Sunset World (`Dusk`), and Frozen Peaks (`Arctic`).
- **Per-Bird Customisation:** Body colour, wing colour, scarf colour, and accessories (`None`, `Crown`, `Goggles`, `Halo`, `Headband`) saved independently per bird.
- **Progression:** Run coin rewards, 5 local missions, and 6 achievements with one-time claimable coin rewards.
- **Audio & Persistence:** Synthesised Web Audio API sound effects with mute toggle. LocalStorage persistence (`fv-progress-v1`, `fv-best`, `fv-muted`) with safe migration and confirmed progress reset.

## Tech Stack

- React 19
- TypeScript 5.7
- Vite 6
- HTML5 Canvas 2D & Web Audio API

## Getting Started

Install a current Node.js LTS compatible with Vite 6, then run:

```sh
npm install
npm run dev
```

Open the URL shown in the terminal. To test on a phone on the same Wi-Fi network:

```sh
npm run dev -- --host
```

Open the **Network** URL shown in the terminal on your phone (allowing port `5173` in Windows Firewall if needed).

## Controls

- **Flap:** Tap/click the game canvas or press `Space`
- **Pause / Resume:** `Escape` or the pause button
- **Auto-pause:** Switching tabs or window blur pauses active play

## Build & Preview

```sh
npm run build
npm run preview
```

## Manual Testing Checklist

- [ ] Home hub loads with logo, tagline, coin balance, stats, and live bird preview.
- [ ] `Play` launches `READY` 3-2-1 countdown before gameplay begins.
- [ ] Mouse, touch, and `Space` flap properly; pipes spawn fairly; score increments once per pipe.
- [ ] Collisions with pipes, ceiling, and floor trigger hit-stop, shake, death tumble, and Game Over.
- [ ] Game Over awards coins exactly once and displays `◈ +X coins earned`.
- [ ] `Escape` toggles pause/resume; `Retry` resets state cleanly after cooldown.
- [ ] **Birds:** Showcase card, rarities, unlock guards, and isolated per-bird customisation work.
- [ ] **Worlds:** Theme badges and previews match actual gameplay scenery and pipe colours.
- [ ] **Customise:** Swatches, accessories, Apply, and Reset Default persist across reload.
- [ ] **Achievements & Missions:** Scroll smoothly inside the frame; claiming adds coins once and persists as `Claimed`.
- [ ] **Settings:** Sound toggle (`fv-muted`) and confirmed Reset Local Progress work properly.
- [ ] Reload preserves coins, best score (`fv-best`), stats, unlocked items, equipped bird/world, and customisations.
- [ ] Responsive layout works on desktop, mobile portrait, and mobile landscape.

## Known Limitations

- No automated unit or E2E test suite is configured.
- Coins are earned and persisted with no spending shop in V2.2.
- Audio playback depends on Web Audio API support and a user gesture.
