# Intent: sound — generate the game's sounds with the oscilla MCP and apply them

## Problem

The game is silent: every action, movement, and event — the tower firing, the projectile landing, an enemy dying, the enemies advancing along the path, a wave starting and ending, a life being lost, the run ending in defeat or victory — happens without any sound. The retro pixel-art identity has no audio side, and the player loses the instant feedback sound gives a wave fight: when the tower fires, when an enemy dies, when the wave starts, when an enemy gets through.

## Proposed outcome

The game has sound, generated with the oscilla MCP and applied to the game:

- A set of sound files (WAV) generated with the oscilla MCP — its SFX presets and/or short rendered stingers — committed to the repository under `public/assets/audio/`, registered in the asset catalog (A11) like every other asset, and loaded in preload (G2).
- Each sound plays at the moment of its event in the game:
  - **Combat:** the tower fires, the projectile impacts, an enemy is defeated (the defeat explosion), and enemies walking/running along the path (a subtle repeating cue while they move).
  - **Player actions:** placing a tower (the purchase) and upgrading a tower.
  - **Lives:** an enemy escaping past the base (a life is lost).
  - **Game events:** the game starting (Play from the main menu), a wave starting, a wave ending, game over, and victory.
- The sounds stay readable under intensity: cues for events that repeat quickly (many impacts and defeats in a swarm wave) are short and quiet, and the walking cue stays subtle even with a whole swarm on the path at once.
- Sound starts from the first player interaction (the Play tap). If the browser will not start audio, the game still boots and plays with no errors and no broken screens (Q2).
- Nothing about how the game looks or plays changes: no visual, layout, or gameplay changes — the sound rides on the game's existing events.

## Constraints

- The technology in `docs/TECH_STACK.md`. No new dependencies.
- Every audio file is generated with the oscilla MCP (its SFX presets or short rendered scores), is a mono 44.1 kHz WAV, and is committed to `public/assets/` — nothing is fetched at runtime and nothing loads from outside the machine (Q3). Every file is registered in the asset catalog (A11) and loaded in preload; the scene and entity code reference the catalog key, never the file path (A11).
- The sound is a reaction to the game's existing events and state; it never changes gameplay: damage, costs, economy math, wave timing, and state transitions stay untouched.
- The game boots and plays with zero console errors even when the browser blocks or delays audio (Q2); audio must never block a scene transition.
- Cues for rapidly repeating events stay short and quiet, so a swarm wave (dozens of impacts and defeats) does not become a wall of noise.
- Every unit test, old and new, runs in under 60 seconds on this computer, because CI runs on a much slower machine.

## Not in this change

- Continuous background music (a BGM loop under gameplay).
- A mute/volume control or a settings screen (the settings screen stays out of scope in the spec's "Not yet").
- Per-tower-type or per-enemy-type sound variations — one sound per event.
- Persisted audio settings (nothing is saved; there is nothing to save).
- Voices or singing (the oscilla voice is a beta and was not asked for).
- No visual changes: no new sprites, no HUD elements, no layout moves.

## Success criteria

1. `pnpm check` passes.
2. In a real browser, every event in the list plays its sound at the moment it happens: the tower firing, the projectile impact, an enemy defeated, enemies walking (subtle, even with a full swarm on the path), a tower placed, a tower upgraded, an enemy escaping, the game starting, a wave starting, a wave ending, game over, and victory.
3. A swarm wave with many simultaneous impacts and defeats stays audible and not destructive: the cues do not stack into a wall of noise, and no console errors or uncaught exceptions occur across the whole run (Q2).
4. On a fresh copy, the game boots to the main menu with zero console errors, no sound plays before the first interaction (the Play tap), and all audio is loaded from the repository — no network requests for sound (Q2, Q3).
5. Someone has used it end to end in a real browser, the way a user would, with every action tried, each screen looked at, and no errors in the console. Passing tests are necessary, but it isn't enough.

## Decisions

- **Music: out.** SFX plus short event stingers only — no continuous BGM loop, no composed jingle pieces; a BGM loop is a later change. (Owner, 2027-01-01)
- **Coverage: the full list.** Combat (fire, impact, defeat, walking), player actions (place, upgrade), lives (escape), and game events (game start, wave start, wave end, game over, victory). (Owner, 2027-01-01)
- **No mute/volume control.** Audio is always on; a mute control goes with the future settings screen. (Owner, 2027-01-01)
