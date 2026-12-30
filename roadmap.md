# Roadmap: Punch, Slap, Poke

This list follows the current repository. Items under **Next** include gaps between Mal's stated design and the live build. Items under **Later** include Face For Games direction and unconfirmed suggestions, labelled as such.

There was no earlier roadmap file in the repository. Existing design notes from the README, `HEART_FIX_NOTES.md`, and the level table are folded in here.

---

## Done

- First-person arena with Rock gloves, Paper fish, and Scissors blades
- Desktop mouse, keyboard, and pointer-lock look
- Mobile fire pads, shape buttons, and touch look
- Gamepad look, move, fire, and pause
- Webcam hand tracking with MediaPipe, including jab, swipe, snip, and finger-click
- WebXR hand tracking and headset entry, with Quest-class performance tuning
- Wave-to-start tutorial and Rock / Paper / Scissors / heart lessons
- XR pose-guide hands and a localhost shape editor
- Half-heart on a single hand, join-to-fuse heart shield
- PartyKit-compatible shared rooms and visible partner fighters
- Shared heart-half fuse between two players
- Endless waves, Champion every eight waves, local high score
- Enemy types: brawler, rusher, thrower, with spaced spawns
- Thrown hazards, crate physics, heavy bag, gumball machine, trees
- Power meter, powered shots, combo scoring
- Social props: thumbs, peace, Rock On, Spock, birdie, wave
- Grenade lob with a three-second fuse
- Soft fail: health returns at 55% instead of a hard game over
- Share cards and menu version label v0.2
- `levels.ts` 40-level Easy / Medium / Hard / Expert table added to the tree
- Half-heart classification and shield-join fixes recorded in `HEART_FIX_NOTES.md`

---

## Next

These are the nearest gaps against Mal's stated design and against unused code already in the tree:

- Decide whether `levels.ts` should drive waves, then either wire it in or document it as unused on purpose
- Restore or retire the parked walkway speed lever
- Align the menu version string with the latest content version
- Update the README walkway-throttle paragraph so it matches the parked lever
- Circle-fist power-up, if Mal still wants live fist circles rather than hold-to-charge
- In-flight control of a thrown glove or other shot
- Paper as a karate slice of bottles and crates, if the fish projectile is only a stand-in
- Let players slap other players in a shared room, as the site card describes
- Stronger on-rails travel if the Final Fight path is still the target

---

## Later

Stated Face For Games direction:

- Keep developing the grey-box prototype over time
- Replace AI-generated site thumbnails with real screenshots
- Add multiplayer where it fits, including head-to-head if this title suits it

Proposed ideas (not confirmed by Mal):

- Rock Paper Scissors matchups against enemy types
- A real win condition or a finite campaign
- Single-switch fallback
- Unlockable weapon looks
- Boss fights at the end of a tier
- Hosted relay that does not depend on a PartyKit deploy
- Lovable hosting or Lovable Cloud storage, if Mal chooses that later

---

## Notes for agents

When you finish a Next item, move it to Done and update `docs/GAME_DESIGN.md` in the same change.
