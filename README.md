# escape-room-game

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/ok1111000yes/escape-room-game/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/ok1111000yes/escape-room-game/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**The Clockmaker's Last Hour** — a one-room escape game. Rain, a stopped
grandfather clock, a sleeping cat, and a door locked three ways: a dial safe,
a dead keypad, and an iron deadbolt. Everything you need is in the room, and
the room is honest: what matters is hiding in plain sight.

Bounty page: https://make.fun/bounty/best-escape-room-game-20261221-1600

## Run it

Serve the `game/` folder with any static server and open it in a desktop browser:

```sh
npx serve game
```

No build step, no network requests, no assets — the room is hand-drawn SVG and
every sound (rain, ticks, locks, one cat) is synthesised with WebAudio.

To hand the entry in exactly as the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How to play

Click to look, take, and use. Found items land in the inventory bar; click one
to select it, or just click the room and it will meet you halfway. Three locks
stand between you and the rain. Press **H** for a hint that follows your
progress, **Esc** to close panels, and type digits on the keypad with your
keyboard. A timer and a lock counter keep score; escaping with no hints earns
the cat's full respect.

Source layout: `game/src/state.js` (puzzle logic, DOM-free and testable),
`scene.js` (the SVG workshop), `interactions.js` (clicks and keys),
`ui.js` (inventory, panels, toasts), `audio.js` (synthesised sound),
`main.js` (boot and screenshot states).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
