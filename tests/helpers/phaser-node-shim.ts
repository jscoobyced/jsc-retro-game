// Phaser 4 runs device and canvas feature detection when the module is
// imported, which needs a few browser globals. This is not a DOM test
// environment (T2 keeps the vitest environment 'node'): these stubs only let
// `import 'phaser'` complete in Node so the game config can be asserted on.
// Import this before anything that imports Phaser.

const context = {
  fillStyle: '',
  fillRect(): void {},
  putImageData(): void {},
  getImageData: () => ({ data: new Uint8ClampedArray(4) }),
};

(globalThis as { window?: unknown }).window ??= globalThis;
(globalThis as { document?: unknown }).document ??= {
  documentElement: {},
  createElement: () => ({ style: {}, setAttribute(): void {}, getContext: () => context }),
  body: {},
  head: {},
};
(globalThis as { Image?: unknown }).Image ??= class {};
(globalThis as { HTMLCanvasElement?: unknown }).HTMLCanvasElement ??= class {};
