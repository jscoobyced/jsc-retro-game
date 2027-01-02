// T1 runs in a Node environment, but the plan adds no dependencies (no
// @types/node): this declares only what assets.test.ts uses — reading a
// file's bytes for the PNG and WAV header checks — the same "stub what you
// need" as the phaser-node-shim's browser globals.
declare module 'node:fs' {
  export function readFileSync(path: string): Buffer;
}

// The Buffer surface the header check touches, nothing more.
interface Buffer {
  length: number;
  subarray(start?: number, end?: number): Buffer;
  toString(encoding: 'hex' | 'ascii'): string;
  readUInt16LE(offset: number): number;
  readUInt32BE(offset: number): number;
  readUInt32LE(offset: number): number;
}
