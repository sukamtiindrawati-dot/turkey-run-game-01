[![turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/sukamtiindrawati-dot/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/sukamtiindrawati-dot/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

# Feather Flight

An original turkey escape game for the [turkey-run-game-01](https://make.fun/bounty/turkey-run-game-01) bounty on make.fun.

Tilly the turkey is on the Thanksgiving menu. Outrun **Farmer Bram** — who
chases her the whole way — dodge hay bales, fences, puddles, falling
**carving knives** and the dreaded **oven**, grab corn to slow the farmer
down, and reach the forest **1500m** away before your 3 hearts run out.

## How to play

Serve `game/` with any static server (or `node serve.ts`, then open
http://localhost:8080). It plays offline in a desktop browser — no network,
no build step.

- **← → / A D** — move
- **Space / ↑ / W** or click — jump
- **↓ / S** — slide under trouble
- **Shift / X** — dash (pushes the farmer back)
- **P** — pause · **R** — restart · **M** — mute

Three stages grow harder as you run: **Farmyard → Barn → Kitchen**.
Get caught by the farmer (or lose all hearts) and it's dinner time;
reach 1500m and Tilly escapes to the forest.

## Structure

- `game/index.html` — page shell
- `game/style.css` — page styling
- `game/main.js` — boot, game loop, input, state machine, screenshot mode
- `game/turkey.js` — the player turkey: movement, jump, slide, dash
- `game/farmer.js` — Farmer Bram, the chaser
- `game/world.js` — stages, obstacles, corn, spawning, collisions, scenery
- `game/audio.js` — WebAudio sound effects (no audio files)
- `game/render.js` — HUD, title, pause and end screens
- `main.ts` — entry program: copies `game/` + `screenshots/` to `/output`
  and writes `dossier.json` (run: `MAKEFUN_OUTPUT_DIR=out node main.ts`)
- `screenshots/` — real renders of this game in a browser

## License

MIT — see [LICENSE](LICENSE).
