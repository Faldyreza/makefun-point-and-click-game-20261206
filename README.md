# makefun-point-and-click-game-20261206

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Faldyreza/makefun-point-and-click-game-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Faldyreza/makefun-point-and-click-game-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**LAMPU MERCUSUAR** — an original point and click game built for make.fun's
["Make the best point and click game"](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
bounty ($100, top 50 share the prize).

## The game

Nara, keeper of a small island lighthouse, must light the lamp before the ship
*Senja Bahari* arrives in the middle of a storm. One painted scene: a lighthouse
on a cliff, a stormy dusk sea, rain, and Pip the seagull.

- **Painted scene + characters**: Nara the lighthouse keeper and Pip the seagull,
  all art drawn procedurally in code — no borrowed assets.
- **Three usable hotspots**: the rusted lighthouse door + brass padlock, the oil
  can by the stairs, and the old wooden chest under the round window.
- **Dialogue**: click Nara or Pip — both remember what you have done and their
  lines change as the puzzle progresses.
- **Inventory strip**: brass key, oil can, and (later) matches. Select an object,
  then click a place to use it.
- **A complete puzzle, end to end**: take the oil → find the brass key behind
  the sea chart → unlock the door and the chest → take the matches → fill the
  lamp with oil → light it with the matches → **win**: the beam sweeps the sea
  and the ship turns to safety.
- **Procedural sound**: waves, storm wind, gull cries, chimes, and the flame —
  all WebAudio, no audio files. Press **M** to mute.

## Play it

Serve `game/` with any static server and open `game/index.html` in desktop
Chrome (no network requests, everything loads from `game/`):

```sh
node serve.ts
# open http://localhost:8080
```

## Layout

- `game/index.html` — page, 1280×720 canvas, local scripts only
- `game/js/scene.js` — paints the scene: dusk sky, sea, cliff, lighthouse, rain
- `game/js/character.js` — Nara + Pip: drawing, idle animation, dialogue bubble
- `game/js/hotspots.js` — hotspots: hit areas, hover glow, labels, cursor hints
- `game/js/inventory.js` — inventory strip: objects, select/use, goal line
- `game/js/dialogue.js` — dialogue queue + lines that remember the story
- `game/js/audio.js` — procedural WebAudio sounds (waves, wind, flame)
- `game/js/game.js` — state machine, input, game loop, win screen
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to `/output`
  and writes `/output/dossier.json` with the vendored make.fun library
- `vendor/makefun-game.ts` — the kit's library, unchanged
- `screenshots/` — 4 real renders of the game running in desktop Chrome

## License

MIT — see [LICENSE](LICENSE).
