// The palette tokens (A4, V2) are '#rrggbb' strings; Phaser 4 shapes and
// text styles take numeric colors, so every use site converts once.
export const hexColor = (hex: string): number => parseInt(hex.slice(1), 16);
