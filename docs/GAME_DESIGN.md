# Game design: Punch, Slap, Poke

This document is the design source of truth for agents and humans working on the game. It separates **what Mal has stated**, **what the code does today**, and **proposed ideas that Mal has not confirmed**.

The public title on Face For Games is **Glove Fight**, with the alternative name **Punch, Slap, Poke**. The repository and package name use `punch-slap-poke`. The in-game menu currently reads **Glove Fight v0.2**. The latest commit message calls the tree **v0.3**.

Promo videos on FaceForGames.com are AI-generated concept art. They are not footage of this build.

---

## Concept and the idea behind the prototype

Mal described the game as a first-person 3D beat-em-up in the spirit of Final Fight. The player moves along a linear path. Tracked hands appear as floating boxing gloves. Punching into the screen fires a glove forward like a missile. An open hand can slice thrown items, slap other players, taunt, or make friends.

The Face For Games card copy frames the same idea as Street Fighter mixed with Rock Paper Scissors hand shapes:

- **Rock / Punch.** Clench a fist and punch to fire the glove forward like a missile.
- **Paper / Slap.** Open the hand flat to karate-slice bottles and crates, or slap other players.
- **Scissors / Poke.** The matching third shape.
- Social shapes: middle finger, V sign, or Rock On to taunt; thumbs up, wave, finger heart, or peace sign to make friends.
- Extra motion: move the fists in a circle to power up, and control projectile moves while they are in flight.

Mal later called it a Rock Paper Scissors inspired fighting game, and showed it running in the Meta Quest 3 browser.

The prototype exists to prove that those hand shapes and strikes can drive a first-person fight in the browser. Face For Games describes titles like this as grey-box prototypes that will be developed further, with AI-generated thumbnails replaced by real screenshots over time.

---

## Who it is for

Face For Games makes accessible browser games with novel inputs. This title is aimed at people who can play with:

- a webcam and one or two hands
- a WebXR headset with hand tracking
- a mouse, keyboard, touch screen, or gamepad as fallback

No download or account is required to play. Camera frames stay in the browser.

Mal has not named a narrower audience (age, ability profile, or session length). Treat the game as a public prototype for anyone who can reach a modern browser.

---

## Core loop

What the running build actually does:

1. Load the ring, then open the menu.
2. Start a run. A tutorial asks the player to wave, then practise Rock, Paper, Scissors, and the heart shield.
3. Fight endless waves of cartoon enemies that walk toward the player.
4. Choose a hand shape, fire that shape as a projectile, and clear the wave.
5. After every eight waves, a Champion banner appears. The run continues on a harder loop.
6. If health reaches zero, the player stays in the fight at partial health. There is no lasting game over.

Score, combo, and a local high score (`localStorage` key `glove-fight-highscore-v2`) track the run.

---

## Controls and accessibility

Every combat shape has a desktop fallback. Camera and headset play sit on top of that.

### Combat shapes

| Shape | Typical input | Weapon in the current build | Role |
| --- | --- | --- | --- |
| Rock | Closed fist; keys `1` / `Q`; left mouse | Boxing glove projectile | Long-range punch |
| Paper | Open palm; keys `2` / `E` | Cartoon fish projectile | Slap. Higher damage and a wider hit than the glove |
| Scissors | Index and middle out, ring and pinky curled; keys `3` / `R` | Flying scissor blades | Poke. On camera and XR, a finger snip fires the shot |

Left and right hands can hold different shapes. A jab, click, or trigger fires that hand's current shape.

Paper ignores the thumb, so a stuck-out thumb does not steal the slap. Scissors also ignore the thumb. A tucked thumb on a fist stays Rock.

### Motion that fires a shot

- **Desktop:** left click fires the left hand, right click fires the right hand. Middle click cycles the shape.
- **Mobile:** on-screen L and R fire pads, plus shape buttons.
- **Camera:** a forward jab punches, a sideways swipe slaps, an upward lift can read as an uppercut, and a scissors snip fires the blades.
- **WebXR:** tracked hands or controllers. A thrust fires. Vision Pro play uses hand tracking, with gaze and pinch rays turned off.

Strike strength scales with how hard the hand moved. Projectile speed follows the punch speed when motion data is available.

### Power

Two power-ups exist in code:

- Hold **Space**, the mobile charge button, or gamepad shoulders to fill the power meter. A full meter makes the next shot powered, then the meter resets. While charging, the desktop gloves circle on screen.
- A finger click (thumb and middle, or thumb and index) arms a one-shot double-strength hit on that hand.

Mal asked for circling the fists to power up. The current charge is a hold, with a circling glove animation. Live fist-circle detection is not in the engine.

### Heart shield

A half-heart is a C shape: thumb below a curled index. Other fingers can be ignored. Each hand can show its own half.

When two live halves meet (both of the player's hands, or one local half and a friend's half), they glow and fuse a temporary heart shield in front of the player. The shield blocks melee and lasts a few seconds, then goes on a short cooldown.

Desktop **H**, the menu heart button, and the mobile heart button toggle the half-heart pose.

### Social and extra moves

These change the hand prop and show a short message. They do not currently damage enemies or other players.

| Gesture | Desktop key | Current effect |
| --- | --- | --- |
| Thumbs up | `G` | Friendly pose, small power bump |
| Peace / V | `V` | Friendly pose |
| Rock On | `Y` | Taunt pose |
| Wave | `F` | Friendly pose |
| Birdie (middle finger) | `M` | Flapping bird prop on the hand |
| Taunt | `T` | Taunt pose |
| Grenade | `B` | Lobbed grenade, 3 second fuse, then a blast |

Camera and XR also recognise thumbs down and the Spock salute as social shapes. Site copy lists middle finger, V, Rock On, thumbs up, wave, finger heart, and peace as taunts or friend makers.

### Movement and look

- Desktop: click to lock the pointer, drag or mouse-look to aim, **WASD** or arrows to walk. The camera stays on a narrow corridor (about 2.4 m either side of the centre line) along the path.
- Gamepad: left stick moves, right stick looks, face buttons fire and change shape.
- Mobile: drag to look, on-screen pads to fire, walk, and charge.
- A moving walkway mesh is in the scene. The speed lever that would ride it is **parked** (`speedLeverWanted = false`). Shift and the lever grab do nothing useful until that flag is turned back on.

### Other keys

- **Escape** pauses and resumes.
- **D** toggles a hand and aim debug overlay. **[** and **]** change XR hand scale.
- The menu can force WebXR, show skinned XR hands, and switch projectile trails or particles.

### Accessibility notes from the current build

- Keyboard, mouse, touch, and gamepad can finish a run without a camera or headset.
- Camera tracking is optional and starts only after the player enables it.
- There is no single-switch mode in this repository.
- Reduced-motion preference is detected in the engine.
- Tutorial copy is large and centred. XR uses its own HUD panels.

---

## Mechanics, levels and content

### Enemies

Three combat types, drawn as tall cartoon props with faces and floating health bars:

| Type | Looks like | Behaviour in code |
| --- | --- | --- |
| Brawler | Punching bag or rock | Walks in and hits at close range |
| Rusher | Walking scissors | Faster, less health |
| Thrower | Paper bag or rolled newspaper | Walks slowly and throws hazards |

Enemies spawn one at a time, ahead of the player, and only after the previous spawn has left a gap. Faces bruise as health drops. Hitting an enemy adds score and a little power. Clearing a wave restores some health.

There is no Rock Paper Scissors weakness table. Any shape can damage any enemy. Shape choice changes damage, radius, and flight, not a counter matchup.

### Hazards and toys

During a fight, a living enemy (throwers first) can throw a hazard from head height. Hazards hurt the player on contact and can be shot down.

The arena also has knockable crate pyramids, a heavy bag, a gumball machine, punchable trees, stars as pickups, banners, and lanterns. Box3D physics drives crates, grenades, and some playground props. Combat hits on enemies are handled in the game engine rather than as full physics bodies.

### Waves and the unused level table

The live loop is endless:

- Wave 1 spawns one enemy. Later waves add more, up to 12 on desktop and 8 on a headset.
- Rushers appear from wave 4. Throwers appear from wave 5.
- Every eight waves the player is named Champion, then the next loop is harder.
- `MAX_WAVES` is 999. The HUD still carries a `maxWaves` field set to 8, which matches the Champion loop length rather than a final wave.

`src/components/game/levels.ts` defines 40 named levels in Easy, Medium, Hard, and Expert bands, with enemy mixes, multipliers, and hazard timings. **The engine does not import this file.** The v0.3 commit added the table only. Combo call-out lines also live in that file and are unused.

### Tutorial

Order: wave to start, Rock, Paper, Scissors, heart shield, enter the ring, countdown, then fight.

The wave meter fills while the player waves and drains if they stop. XR shows pose-guide hands during lessons. Taking a headset off soft-resets to the XR menu. Putting it back on recaptures height and restarts the tutorial.

### Multiplayer

Realtime rooms use a PartyKit-compatible relay:

- Local preview: `npm run dev:all` starts the app and `scripts/arena-relay.mjs` on port 1999. Vite proxies `/parties` to that relay.
- Deployed play needs `npx partykit deploy` and `VITE_PARTYKIT_HOST`, or another relay that speaks the same protocol (`party/server.ts`).

The server assigns slots and fans out pose and hand snapshots. It does not run combat. Other players appear as fighters in the same arena. Heart halves from different players can fuse a shield.

Players cannot currently slap, punch, or taunt each other for damage. Site copy says Paper can slap other players. That player-versus-player hit is not implemented.

A WebRTC helper (`src/lib/multiplayer/p2p.ts`) is in the tree and unused by the game. The live path is PartyKit.

### Shape editor

On localhost, the menu can open a shape editor that records yes and no examples for Rock, Paper, Scissors, and half-heart. Those examples stay in the browser. Production hosts hide this tool.

---

## Look and feel

The scene is a bright outdoor corridor: sky dome, hills, banners, lanterns, trees, and a rubber walkway. Weapons are chunky toys: red or gold gloves, a cartoon fish, metal shears. Enemies are oversized props with cartoon faces.

Hits flash the screen, kick the camera, and play layered Web Audio effects. Camera punches and slaps can throw a full-screen POW or WHAP cue. Combo counts pop on the HUD. Post-processing adds bloom and a short juice pass on stronger hits.

The menu title is Glove Fight. Share cards live in `public/og.jpg` and `public/x-banner.jpg`.

This is still grey-box and toy-prop art, not a finished character set.

---

## What the prototype implements today versus the intended design

| Topic | Mal stated | Current build |
| --- | --- | --- |
| Camera | First-person 3D | First-person 3D |
| Path | Linear path, on rails, Final Fight like | Corridor movement with WASD or stick. Walkway mesh present. Speed lever parked. The player is not carried automatically down a street |
| Rock | Floating gloves; punch fires a glove missile | Implemented |
| Paper | Karate-slice thrown bottles and crates; slap other players | Open palm fires a fish projectile that can hit enemies, hazards, and props. No melee slice. No slap damage on other players |
| Scissors | Poke | Implemented as flying blades, fired by snip on tracked hands |
| Taunts and friends | Middle finger, V, Rock On, thumbs up, wave, finger heart, peace | Most of these shapes are recognised and shown as props. They do not change combat |
| Circle fists to power up | Stated on the site card | Hold to charge. Gloves circle while charging. Live fist circles are not detected |
| In-flight projectile control | Stated on the site card | Shots fly on the launch path. The player cannot steer them after release |
| Multiplayer | Co-op or head-to-head where it fits | Shared rooms, visible partners, shared heart shield. No head-to-head damage |
| Art | Grey-box now; real screenshots later | Toy props and procedural meshes |
| Headset | Quest 3 browser footage was shown | WebXR entry for Quest, Pico, Vision Pro, and similar browsers, with per-device quality tuning |

---

## Known differences between versions

- **Menu label:** the flat menu and XR menu still say Glove Fight v0.2.
- **Latest commit:** "v0.3: add 40-level Easy/Medium/Hard/Expert table" added `levels.ts` and did not hook it into `engine.ts`.
- **README:** still describes the walkway throttle as a live XR control. The lever is in the code and switched off.
- **Heart rules:** later commits made half-hearts work on one hand, required the two C shapes to meet, and let a fist beat a leftover half-heart. `HEART_FIX_NOTES.md` records that pass.
- **Scissors:** later commits fire on a snip rather than a punch, and accept half-curled ring and pinky fingers.
- **Enemies:** later commits made them taller, slower, and spawned with a gap so they do not stack.
- **Walkway lever:** parked in a later commit, with tutorial input gated at the same time.

There is no separate live host recorded for this repository. Treat GitHub `main` as the current playable version.

---

## Where the game is aiming to end up

Mal has said the grey-box prototypes will be developed further, and that multiplayer will be added where it fits, as co-op or head-to-head.

He has not written a shipping checklist, a final level count, a story, or a release date for this title. The site card is the fullest public statement of the fantasy: on-rails first-person fighting, Rock Paper Scissors hands, social gestures, circle power-up, and in-flight projectile control.

Until Mal confirms more, agents should treat the current endless-wave arena as the playable prototype, and treat the site card as the intended fantasy.

---

## Open questions for Mal

1. Should the public name stay **Glove Fight**, **Punch, Slap, Poke**, or both?
2. Should the menu version read v0.2 or v0.3?
3. Is the intended path a Final Fight street that carries the player forward, the current WASD corridor, or the parked walkway lever?
4. Should Paper stay a fish projectile, become a close karate slice, or do both?
5. Should Rock, Paper, and Scissors beat specific enemy types, or stay as three weapons with different damage?
6. Should players be able to slap or punch each other in a shared room?
7. Is circling the fists still the power-up, alongside or instead of hold-to-charge and finger-click?
8. Should shots be steerable after they leave the hand?
9. Should the unused 40-level table replace the endless eight-wave loops?
10. Is there a win condition, or should runs stay endless?
11. Which headset is the primary target for feel and performance?
12. Should social gestures stay cosmetic, or affect enemies, score, or other players?
13. Is a single-switch fallback wanted for this title?
14. Where should the next public build be hosted, and should multiplayer keep using PartyKit?

---

## Proposed ideas (not confirmed by Mal)

These are suggestions only. They are not Mal's plan.

- Wire `levels.ts` into `beginWave` so the 40 named levels actually run, or delete the unused table.
- Show the walkway lever again, or remove the unused walkway code from the play path.
- Add a clear Rock Paper Scissors counter if the fighting-game fantasy should include matchups.
- Let a Paper slap hit another player's capsule in co-op rooms, as the site card describes.
- Detect real fist circles for the power meter.
- Add a simple steer while a glove is in flight.
- Add a single-switch mode that cycles shape and fires, matching other Face For Games titles.
- Replace toy props with a consistent character set and capture real screenshots for the site card.
- Align the menu version string with the latest content version.

---

## Source notes for editors

When this file changes, keep the three-way split: Mal stated, current code, proposed ideas. Update `roadmap.md` in the same change if the backlog moves.
