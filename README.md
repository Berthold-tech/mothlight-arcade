# Mothlight — Lantern of the Night Garden

[![Mothlight](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![Rank](https://make.fun/badge/best-arcade-game-20261201-2000/Berthold-tech/mothlight-arcade/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![Reward](https://make.fun/badge/best-arcade-game-20261201-2000/Berthold-tech/mothlight-arcade/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

You are a luna moth carrying a lantern through a night garden. Gather
moonpetals to score, chain them into combos, and thread the needle past
falling thorn-spores for Dare bonuses. Bats sweep the sky from wave 2,
spiral spore bursts arrive in wave 3, and spider webs slow you down from
wave 4. Three lantern flames are all you get — when the last one goes out,
the garden shows your final score.

## How to play

- **Move:** mouse, or WASD / arrow keys. The moth answers in the same frame.
- **Collect:** fly through moonpetals. Each one in a row without a hit raises
  your combo and pays more points.
- **Dare:** let a thorn-spore pass very close without touching it for +25.
- **Survive:** thorn-spores and bats cost one flame; webs slow you down.
- **Waves:** each wave lasts 26 seconds, then pays a clear bonus and gets
  faster and denser. A new pattern arrives every wave.
- **Restart:** press **R** at any time — instant, no menus. **P** pauses.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

No build step, no network requests, no audio files: all art is drawn
procedurally on canvas and all sound is synthesised with WebAudio.

Screenshots in `screenshots/` are staged deterministically: open
`game/index.html` with `?shot=start|play|wave|end&seed=1` to reproduce each
one exactly. `shots.json` lists the four shots in order (cover first).
