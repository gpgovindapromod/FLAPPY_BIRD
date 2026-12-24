# FLAPPYVERSE V1

React + TypeScript + Vite, with a Canvas game and no external assets or backend.

Install a current Node.js LTS compatible with Vite 6, then run:

```sh
npm install
npm run dev
```

Open the URL shown in the terminal. For a phone on the same network, run `npm run dev -- --host` and open the network URL (firewall permitting).

Controls: Play, then tap/click the game or press Space. Pause with the button or Escape. Resume with the button. Best score and mute setting are stored locally when storage is available. Switching away pauses the game.

Build: `npm run build`; preview: `npm run preview`.

Manual checks: start, flap, pass pipes, hit a pipe or floor, retry, pause/resume, mute, reload and verify best score, and test touch and keyboard at different viewport sizes. Audio needs a user gesture and browser support.
