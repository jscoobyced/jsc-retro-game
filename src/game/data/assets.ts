// A11: the asset catalog — the single typed registry of everything the game
// loads from public/assets/: one entry per key with its file and frame size,
// plus the animations built from those frames (G82, G83, G53). PreloadScene
// (G2) loads exactly these files and defines exactly these animations; the
// entity code references only catalog keys and animation ids, never file
// paths. Pure data (A4), no Phaser.
//
// Naming: the enemy config's sprite field is its walk animation id (G78,
// G82); the tower config's spriteKeys are its per-level frame keys (G84) and
// its attack animation id is <tower id>-attack (G83) — the Basic Tower's is
// 'basic-attack'.

export interface AssetEntry {
  file: string; // the file under public/assets/
  width: number; // frame size in pixels (V4)
  height: number;
}

// One key per file. Enemy walks are the two-frame step (G82); the tower
// levels keep the silhouette, added detail only (G84).
export const ASSETS: Record<string, AssetEntry> = {
  // the four enemy walk pairs (G78, G82)
  'basic-walk-0': { file: 'assets/sprites/enemies/basic-walk-0.png', width: 32, height: 32 },
  'basic-walk-1': { file: 'assets/sprites/enemies/basic-walk-1.png', width: 32, height: 32 },
  'runner-walk-0': { file: 'assets/sprites/enemies/runner-walk-0.png', width: 32, height: 32 },
  'runner-walk-1': { file: 'assets/sprites/enemies/runner-walk-1.png', width: 32, height: 32 },
  'brute-walk-0': { file: 'assets/sprites/enemies/brute-walk-0.png', width: 32, height: 32 },
  'brute-walk-1': { file: 'assets/sprites/enemies/brute-walk-1.png', width: 32, height: 32 },
  'swarm-walk-0': { file: 'assets/sprites/enemies/swarm-walk-0.png', width: 32, height: 32 },
  'swarm-walk-1': { file: 'assets/sprites/enemies/swarm-walk-1.png', width: 32, height: 32 },
  // the tower: one sprite per level, plus the fire/recoil attack frames (G83, G84)
  'basic-level-1': { file: 'assets/sprites/tower/basic-level-1.png', width: 48, height: 48 },
  'basic-level-2': { file: 'assets/sprites/tower/basic-level-2.png', width: 48, height: 48 },
  'basic-level-3': { file: 'assets/sprites/tower/basic-level-3.png', width: 48, height: 48 },
  'basic-attack-0': { file: 'assets/sprites/tower/basic-attack-0.png', width: 48, height: 48 },
  'basic-attack-1': { file: 'assets/sprites/tower/basic-attack-1.png', width: 48, height: 48 },
  // the projectile and the combat effects (G51, G53)
  projectile: { file: 'assets/sprites/projectile.png', width: 16, height: 16 },
  spark: { file: 'assets/effects/spark.png', width: 4, height: 4 },
  'explosion-0': { file: 'assets/effects/explosion-0.png', width: 32, height: 32 },
  'explosion-1': { file: 'assets/effects/explosion-1.png', width: 32, height: 32 },
  'explosion-2': { file: 'assets/effects/explosion-2.png', width: 32, height: 32 },
  // the terrain texture (G6, V11)
  tuft: { file: 'assets/terrain/tuft.png', width: 16, height: 16 },
  pebble: { file: 'assets/terrain/pebble.png', width: 16, height: 16 },
  // the dock card icon (G38)
  'tower-icon': { file: 'assets/ui/tower-icon.png', width: 16, height: 16 },
};

export interface AssetAnimation {
  key: string; // the Phaser animation id
  frames: string[]; // catalog keys, in play order
  frameRate: number; // frames per second
  repeat: number; // -1: loops forever, 0: plays once and stops
}

// The playback speeds are fixed values (the plan): the walk loops at 8 fps,
// the one-shot effects at ~120 ms per frame.
const WALK_FRAME_RATE = 8;
const ONE_SHOT_FRAME_RATE = 1000 / 120;

// The four walk loops (G82), the tower's attack feedback (G83), the defeat
// effect (G53).
export const ANIMATIONS: AssetAnimation[] = [
  {
    key: 'basic-walk',
    frames: ['basic-walk-0', 'basic-walk-1'],
    frameRate: WALK_FRAME_RATE,
    repeat: -1,
  },
  {
    key: 'runner-walk',
    frames: ['runner-walk-0', 'runner-walk-1'],
    frameRate: WALK_FRAME_RATE,
    repeat: -1,
  },
  {
    key: 'brute-walk',
    frames: ['brute-walk-0', 'brute-walk-1'],
    frameRate: WALK_FRAME_RATE,
    repeat: -1,
  },
  {
    key: 'swarm-walk',
    frames: ['swarm-walk-0', 'swarm-walk-1'],
    frameRate: WALK_FRAME_RATE,
    repeat: -1,
  },
  {
    key: 'basic-attack',
    frames: ['basic-attack-0', 'basic-attack-1'],
    frameRate: ONE_SHOT_FRAME_RATE,
    repeat: 0,
  },
  {
    key: 'explosion',
    frames: ['explosion-0', 'explosion-1', 'explosion-2'],
    frameRate: ONE_SHOT_FRAME_RATE,
    repeat: 0,
  },
];
