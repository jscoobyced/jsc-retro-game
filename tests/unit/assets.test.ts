import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ANIMATIONS, ASSETS, AUDIO } from '../../src/game/data/assets.js';

// A11, T1: the catalog's consistency — pure data plus each file's PNG header
// (IHDR), no Phaser, no DOM. A missing or mis-sized asset file fails here.
// The file field is the URL relative to the app root, which Vite serves from
// public/, so the on-disk path is public/<file>.

const PUBLIC_DIR = new URL('../../public/', import.meta.url).pathname;

// The real dimensions of a catalog file, read from the PNG's IHDR chunk.
const pngSize = (file: string): [number, number] => {
  let bytes: Buffer;
  try {
    bytes = readFileSync(PUBLIC_DIR + file);
  } catch {
    throw new Error(`asset file is missing from public: ${file}`);
  }
  const SIGNATURE = '89504e470d0a1a0a';
  if (bytes.length < 24 || bytes.subarray(0, 8).toString('hex') !== SIGNATURE) {
    throw new Error(`asset file is not a PNG: ${file}`);
  }
  return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
};

// The declared frame sizes the catalog must hold: the V4 sizes (enemies
// 32×32, tower 48×48, icons 16×16) and the plan's fixed sizes (projectile
// 16×16, spark 4×4, terrain 16×16, explosion 32×32).
const EXPECTED_SIZES: Record<string, [number, number]> = {
  'basic-walk-0': [32, 32],
  'basic-walk-1': [32, 32],
  'runner-walk-0': [32, 32],
  'runner-walk-1': [32, 32],
  'brute-walk-0': [32, 32],
  'brute-walk-1': [32, 32],
  'swarm-walk-0': [32, 32],
  'swarm-walk-1': [32, 32],
  'basic-level-1': [48, 48],
  'basic-level-2': [48, 48],
  'basic-level-3': [48, 48],
  'basic-attack-0': [48, 48],
  'basic-attack-1': [48, 48],
  projectile: [16, 16],
  spark: [4, 4],
  'explosion-0': [32, 32],
  'explosion-1': [32, 32],
  'explosion-2': [32, 32],
  tuft: [16, 16],
  pebble: [16, 16],
  'tower-icon': [16, 16],
};

// The real format of a catalog sound, read from the WAV's fmt chunk:
// G85 — mono, 44.1 kHz, 16-bit PCM.
const wavFormat = (file: string): { channels: number; rate: number; bits: number } => {
  let bytes: Buffer;
  try {
    bytes = readFileSync(PUBLIC_DIR + file);
  } catch {
    throw new Error(`audio file is missing from public: ${file}`);
  }
  if (
    bytes.length < 44 ||
    bytes.subarray(0, 4).toString('ascii') !== 'RIFF' ||
    bytes.subarray(8, 12).toString('ascii') !== 'WAVE'
  ) {
    throw new Error(`audio file is not a RIFF/WAVE file: ${file}`);
  }
  let i = 12;
  while (i + 8 <= bytes.length) {
    const id = bytes.subarray(i, i + 4).toString('ascii');
    const size = bytes.readUInt32LE(i + 4);
    if (id === 'fmt ') {
      return {
        channels: bytes.readUInt16LE(i + 10),
        rate: bytes.readUInt32LE(i + 12),
        bits: bytes.readUInt16LE(i + 22),
      };
    }
    i += 8 + size;
  }
  throw new Error(`audio file has no fmt chunk: ${file}`);
};

describe('the audio catalog (G85, A11, A13)', () => {
  it('has unique keys, one file each under public/assets/audio/', () => {
    const keys = Object.keys(AUDIO);
    expect(new Set(keys).size).toBe(keys.length);
    for (const [key, sound] of Object.entries(AUDIO)) {
      expect(sound.file, key).toMatch(/^assets\/audio\/[a-z-]+\.wav$/);
    }
    expect(new Set(Object.values(AUDIO).map((sound) => sound.file)).size).toBe(keys.length);
  });

  it('every file exists and its real WAV header is mono, 44.1 kHz, 16-bit PCM', () => {
    for (const [key, sound] of Object.entries(AUDIO)) {
      expect(wavFormat(sound.file), key).toEqual({ channels: 1, rate: 44100, bits: 16 });
    }
  });

  it('every volume is in (0, 1]', () => {
    for (const [key, sound] of Object.entries(AUDIO)) {
      expect(sound.volume, key).toBeGreaterThan(0);
      expect(sound.volume, key).toBeLessThanOrEqual(1);
    }
  });
});

describe('the asset catalog (A11)', () => {
  it('has unique keys, one per file in public/assets/', () => {
    const keys = Object.keys(ASSETS);
    expect(new Set(keys).size).toBe(keys.length);
    expect(new Set(Object.values(ASSETS).map((asset) => asset.file)).size).toBe(keys.length);
  });

  it('registers exactly the four walk loops, the tower attack and the defeat effect', () => {
    expect(ANIMATIONS.map((animation) => animation.key).sort()).toEqual([
      'basic-attack',
      'basic-walk',
      'brute-walk',
      'explosion',
      'runner-walk',
      'swarm-walk',
    ]);
  });

  it('every animation frame key exists in the catalog', () => {
    for (const animation of ANIMATIONS) {
      for (const frame of animation.frames) {
        expect(
          ASSETS,
          `animation '${animation.key}' references unknown key '${frame}'`,
        ).toHaveProperty(frame);
      }
    }
  });

  it('declares the V4 and plan-fixed frame size for every key', () => {
    expect(Object.keys(ASSETS).sort()).toEqual(Object.keys(EXPECTED_SIZES).sort());
    for (const [key, [width, height]] of Object.entries(EXPECTED_SIZES)) {
      expect(ASSETS[key], key).toMatchObject({ width, height });
    }
  });

  it('every file exists and its real PNG dimensions (IHDR) match the declaration', () => {
    for (const [key, asset] of Object.entries(ASSETS)) {
      const [width, height] = pngSize(asset.file);
      expect([width, height], key).toEqual([asset.width, asset.height]);
    }
  });
});
