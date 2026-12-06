[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/adzinsyariif/point-click-game-1206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/adzinsyariif/point-click-game-1206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# The Last Light of Gull Rock

An entry for the make.fun bounty ["Make the best point and click game"](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

A complete, original point-and-click adventure that plays offline in a desktop browser from its own files. You are Wren, the lighthouse keeper's apprentice, on the night the beacon went dark. A mail ship is feeling its way toward the rocks. Relight the light before it arrives: clean the great lens, fill the reservoir, find the missing crank — and mind old Elias, who remembers everything you do.

Three painted scenes (the Lantern Room, the Keeper's Cottage, and the Rocky Shore), a working inventory, story-driven puzzles with a full solution path, an NPC with memory, and a win state. Played with mouse and keyboard. No network, no build step.

## Play

Serve the game folder with any static server, or use the bundled one:

```
node serve.ts
```

Then open http://localhost:8080 in a desktop browser.

- Click a hotspot to walk to it and use it. The cursor names what will answer back.
- Choose a verb (Look, Take, Use, Talk) with the buttons or keys 1–4.
- Click an inventory object to select it, then click a hotspot to use it there.
- Press H for help, P to pause, M to mute.

## Hand in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored make.fun library. Outside the grader:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/` — the playable game: `index.html` plus one-job modules under `game/src/` (config, state, scenes, dialogue, puzzles, render, input, audio, shots, main).
- `screenshots/` — four renders of the game itself; the first by name is the cover.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `main.ts`, `serve.ts` — the hand-in program and a tiny local server.
