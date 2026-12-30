# Agent instructions: Punch, Slap, Poke

These notes are for any coding agent working in this repository (Cursor, Grok, Claude, Codex, and similar). GitHub is the source of truth.

**Required reading before you change gameplay:** [`docs/GAME_DESIGN.md`](docs/GAME_DESIGN.md).

Also read [`README.md`](README.md) for play and run steps, and [`roadmap.md`](roadmap.md) for done, next, and later work.

---

## Project purpose

Punch, Slap, Poke (public title **Glove Fight**) is a Face For Games browser prototype: a first-person hand-tracked beat-em-up. Rock punches, Paper slaps, Scissors poke. Desktop, mobile, webcam hands, and WebXR are supported. Shared rooms use a PartyKit-compatible relay.

Face For Games (https://FaceForGames.com) makes accessible browser games with novel inputs. Tracking runs locally. Video never leaves the device.

This repository is an early grey-box prototype. Keep it easy to host on ordinary static or Node hosts. Lovable hosting and Lovable Cloud storage are a possible later step and are not set up now.

---

## Setup and verification

```bash
npm install
npm run dev:all    # app on :8080 and local arena relay on :1999
npm run dev        # app only; room join stays offline
npm run typecheck
npm run lint
npm run build
npm run preview    # production preview on :8080
```

Useful extras:

```bash
npm run party          # local relay only
npm run party:kit      # PartyKit dev server on :1999
npx partykit deploy    # deploy party/server.ts, then set VITE_PARTYKIT_HOST
```

Playwright scripts in `scripts/` (`browser-smoke.mjs`, `glove-qa.mjs`, `heart-lever-qa.mjs`, `mp-heart-qa.mjs`) expect a running app on `http://127.0.0.1:8080`. They are manual checks, not an npm test suite.

After a gameplay or docs change:

1. Run `npm run typecheck` and `npm run lint` when you touch TypeScript or config.
2. Load the menu and start a run if the change can affect play.
3. Update `docs/GAME_DESIGN.md` and `roadmap.md` when behaviour, controls, or backlog items change.

There is no automated unit-test command in `package.json`.

---

## Architecture map

The playable app is a TanStack Start + Vite + React page. `/` mounts `GloveFight`, which owns the canvas HUD and creates `GloveFightEngine`.

```
src/routes/index.tsx          mounts the game
src/routes/__root.tsx         HTML shell, share meta, auth provider
src/components/game/
  GloveFight.tsx              menu, HUD, tutorial chrome, room join
  engine.ts                   scene, loop, input, waves, XR, combat
  types.ts                    HUD and phase types
  levels.ts                   40-level table (present, not imported by the engine)
  handCamera.ts               MediaPipe webcam tracking and gesture classification
  xrSupport.ts                headset detection, session setup, device tuning
  meshes.ts                   gloves, fish, blades, enemies, props, walkway
  physics.ts                  Box3D world for crates, grenades, playground bodies
  poseGuides.ts               XR tutorial hand ghosts
  poseCal.ts                  optional local shape editor
  audio.ts                    Web Audio effects and music bed
  CameraTrackPip.tsx          mirrored camera preview
  MotionCueOverlay.tsx        full-screen punch and slap cues
  debugConsole.ts             optional on-screen console
src/lib/multiplayer/
  partyClient.ts              room client used by the engine
  p2p.ts                      unused WebRTC helper
party/server.ts               PartyKit relay (membership + broadcast)
scripts/arena-relay.mjs       local stand-in for that relay
scripts/arena-vite-plugin.mjs Vite proxy for /parties
public/xr/left.glb, right.glb skinned XR hand meshes
```

`engine.ts` is large and marked `@ts-nocheck`. Prefer small, local edits. Read the nearby functions before changing spawn, hit, XR, or heart logic.

Scaffold leftovers that the fight does not use for play: Better Auth under `src/lib/auth/`, PGLite/Neon helpers in `src/lib/db.ts`, and `migrations/0001_auth.sql`. Leave them unless a task asks for accounts or storage.

---

## Key conventions

- Match existing file style. `engine.ts` uses tabs and loose typing. Most other game files use TypeScript and two-space indent.
- Keep combat shapes named `punch`, `slap`, and `poke` in code. Player-facing copy can say Rock, Paper, and Scissors.
- Left and right hands are independent.
- Desktop, touch, and gamepad fallbacks must keep working when camera or XR is missing.
- MediaPipe WASM and the gesture model load from `/mediapipe/` when present, otherwise from the CDN. Those binaries are gitignored.
- Quest-class devices use the cheaper tuning in `xrSupport.ts`. Do not raise particle, shadow, or physics cost on headsets without checking frame time.
- Multiplayer stays client-side for combat. The relay only shares presence and hand snapshots.
- Do not commit secrets, `.env` files, or camera recordings.
- Do not add a vendor-specific hosting lock-in. `VITE_PARTYKIT_HOST` and ordinary Vite/Nitro output should stay enough to run elsewhere.

---

## Accessibility and privacy

- Camera and microphone data stay on the device. This game requests camera video only. The Vite permissions policy sets `microphone=()`.
- Tracking is optional. The menu must still offer mouse, touch, and keyboard play.
- Keep a playable fallback for every combat action.
- Do not upload, log, or persist webcam frames.
- Heart, wave, and shape detection should stay usable with one hand where the current design already allows it. Half-hearts already work per hand.
- Preserve readable HUD text, pause, and mute.

---

## Design doc and roadmap

If you change how the game plays, looks, or is controlled:

1. Update `docs/GAME_DESIGN.md` so current-state claims still match the code.
2. Move finished work in `roadmap.md` and add newly discovered gaps.
3. Keep Mal's stated intent separate from suggestions. Put unconfirmed ideas under **Proposed ideas (not confirmed by Mal)**.

`HEART_FIX_NOTES.md` is a short historical note about half-heart rules. Prefer the design doc for current behaviour.

---

## Hosting

The production build is `npm run build` (Vite + Nitro, Vercel preset). Preview with `npm run preview`. Multiplayer needs a reachable relay. Local `dev:all` is enough for two browsers on one machine.

GitHub remains the source of truth for code and docs.
