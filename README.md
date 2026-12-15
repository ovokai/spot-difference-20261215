# Double Bloom — Spot the Difference

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ovokai/spot-difference-20261215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ovokai/spot-difference-20261215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

Two pictures, almost twins. Ten sneaky changes hide in each of four
hand-drawn scenes — a harbour at dusk, an alpine meadow, a night market
under an observatory, and a coral reef. Find them all before the clock
runs out.

## How to play

- **Click either picture** to mark a difference. Found spots get a gold
  ring and a green check on both panels, and the big counter up top
  counts down how many remain.
- **Keyboard:** arrow keys or WASD steer a crosshair (mirrored on the
  twin), Enter or Space marks the spot, `H` spends a hint, `R` restarts
  the scene, `M` toggles sound, `P` pauses, `1`–`4` jump between scenes.
- Hovering raises a **magnifier lens** over the picture.
- Finds score 100+ and build a combo; wrong clicks cost 5 seconds;
  hints pulse a dashed ring around one hiding spot for 50 points.
  Clearing a scene banks a time bonus. Three hints per scene.

## Run it

The game is static files with no build step and no network requests:
serve `game/` with any static HTTP server and open `game/index.html`,
or open the file directly in a desktop browser.

`main.ts` (Node 22+, standard library only) hands the entry in: it copies
`game/` and `screenshots/` to `MAKEFUN_OUTPUT_DIR` (or `/output` in the
grader, `./out` locally) and writes `dossier.json` with the vendored
make.fun library in `vendor/makefun-game.ts`.

## Layout

- `game/index.html` — page shell
- `game/src/scenes.js` — the four procedurally drawn picture pairs and
  their difference lists (artwork and answer key in one place)
- `game/src/render.js` — panels, HUD, remaining counter, markers,
  magnifier, overlays
- `game/src/main.js` — game state, timer, scoring, mouse/keyboard input
- `game/src/audio.js` — synthesized sound effects, no audio files
- `screenshots/` — four mid-game screenshots, cover first
