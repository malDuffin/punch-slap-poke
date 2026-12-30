# Punch Slap Poke

First-person beat-em-up: **Rock** punches, **Paper** slaps, **Scissors** pokes.

First prototype video (11 August 2026): [watch on X](https://x.com/FaceForGames/status/2087266037704151517)
- Later prototype video (18 August 2026): [watch on X](https://x.com/FaceForGames/status/2089759636874236041)
- Later prototype video (22 August 2026): [watch on X](https://x.com/FaceForGames/status/2091205086579994754)

Public title on [Face For Games](https://FaceForGames.com): **Glove Fight**, also called **Punch, Slap, Poke**.

Desktop (mouse + WASD), mobile, webcam hand tracking, and **WebXR** (Quest, Pico, Vision Pro).

Realtime co-op over **PartyKit**: share a room, make half-hearts, fuse a shield.

Tracking runs in the browser. Camera video stays on the device.

## Docs

- [Game design](docs/GAME_DESIGN.md): concept, controls, current build versus intended design, open questions
- [Agent instructions](AGENTS.md): setup, architecture, conventions, privacy rules
- [Roadmap](roadmap.md): done, next, later
- [Claude pointer](CLAUDE.md): short redirect to `AGENTS.md`

## Play

```bash
npm install
npm run dev:all   # Vite :8080 + PartyKit :1999
# or: npm run dev   (app only; join stays offline)
```

Then open the app and:

- **Desktop**: click to lock, WASD to move, click / space to punch
- **Camera hands**: enable the camera, make rock / paper / scissors
- **VR**: tap **Enter VR** on a headset (Quest, Pico, Vision Pro). Vision Pro needs a full Safari tab, not an embed.
- **Multiplayer**: pick a room code, share the link, press **Join room**

## Build and check

```bash
npm run typecheck
npm run lint
npm run build
npm run preview   # serves the production build on :8080
```

Optional Playwright checks live in `scripts/` and need the dev server running. There is no `npm test` script.

## Gestures

| Shape | Visual | Attack |
| --- | --- | --- |
| Closed fist | Boxing glove | Punch (long range) |
| Open palm | Fish | Slap (2×, short range) |
| Index + middle | Scissor blades | Poke |
| Thumb out (up / down) | Thumbs prop | Social only. A tucked thumb stays a fist |
| Half heart (index + loose thumb) | Half-heart on that hand | Walk two halves together. They glow, then fuse a shield |
| Fist high + throw + open | Grenade | 3s fuse, then blast |

Finger-click (thumb + middle) powers up the next hit (2× glow). **H** toggles half-heart pose.

Hold **Space** to fill the power meter. A full meter powers the next shot.

## Multiplayer (PartyKit)

The arena is a PartyKit room (`party/server.ts`). Clients send pose + hand-gesture snapshots; the server relays them. Two fighters in the same room see each other as capsules.

- Same room code → same arena
- A half-heart on your hand becomes a half-heart model
- When two halves (yours + a friend's, or both of yours) close in, they glow harder
- Full glow creates the heart shield

Local preview proxies `/parties` to the relay on port 1999. `npm run dev:all` starts the local relay in `scripts/arena-relay.mjs`. To use hosted PartyKit, deploy with `npx partykit deploy` and set `VITE_PARTYKIT_HOST` to the `*.partykit.dev` host.

## Stack

React 19 · Vite · TanStack Start · Three.js · Box3D Wasm · MediaPipe Hands · WebXR · PartyKit

MediaPipe WASM is fetched from the CDN at runtime when local files are absent (not checked into git).
