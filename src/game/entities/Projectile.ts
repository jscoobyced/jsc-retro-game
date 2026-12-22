import Phaser from 'phaser';
import type { Enemy } from './Enemy.js';
import { hexColor } from '../utils/color.js';
import { ACCENT, INK, UI_TEXT } from '../utils/constants.js';

// G51: the homing projectile. A movement calculation, not a physics body —
// the step is clamped to the remaining distance, so it can never tunnel a
// target at any frame rate. It homes to the target's live position each
// frame, impacts when the remaining distance is within one step (or the
// target's radius), and destroys itself without damage when the target is
// no longer alive (G51). Visual per mockup 2: an 8×8 ui-text square with two
// 4×4 ink-50% trail squares 8 and 16 px behind it, and a 4×4 accent spark
// drawn at the impact point before the damage is applied (G53).
export class Projectile {
  private destroyed = false;
  private x: number;
  private y: number;
  private dx = 1; // travel direction, unit vector — the trails follow it
  private dy = 0;

  private readonly body: Phaser.GameObjects.Rectangle;
  private readonly trailNear: Phaser.GameObjects.Rectangle;
  private readonly trailFar: Phaser.GameObjects.Rectangle;

  constructor(
    private readonly scene: Phaser.Scene,
    x: number,
    y: number,
    private readonly speed: number,
    private readonly target: Enemy,
    private readonly onImpact: () => void,
  ) {
    this.x = x;
    this.y = y;
    const p = target.getPosition();
    const d = Math.hypot(p.x - x, p.y - y);
    if (d > 0) {
      this.dx = (p.x - x) / d;
      this.dy = (p.y - y) / d;
    }
    this.body = scene.add.rectangle(x, y, 8, 8, hexColor(UI_TEXT));
    this.trailNear = scene.add.rectangle(
      x - this.dx * 8,
      y - this.dy * 8,
      4,
      4,
      hexColor(INK),
      0.5,
    );
    this.trailFar = scene.add.rectangle(
      x - this.dx * 16,
      y - this.dy * 16,
      4,
      4,
      hexColor(INK),
      0.5,
    );
  }

  update(deltaMs: number): void {
    if (this.destroyed) return;
    if (!this.target.isAlive()) {
      // G51: the target died or escaped before arrival — no damage.
      this.destroy();
      return;
    }
    const position = this.target.getPosition();
    let dx = position.x - this.x;
    let dy = position.y - this.y;
    const remaining = Math.hypot(dx, dy);
    if (remaining > 0) {
      dx /= remaining;
      dy /= remaining;
    }
    const step = (this.speed * deltaMs) / 1000;
    if (remaining <= step || remaining <= this.target.getRadius()) {
      // G51: impact — snap to the target's edge along the approach.
      const edgeX = position.x - dx * this.target.getRadius();
      const edgeY = position.y - dy * this.target.getRadius();
      this.spark(edgeX, edgeY);
      this.onImpact(); // G52: exactly once — the impact destroys this
      this.destroy();
      return;
    }
    const move = Math.min(step, remaining);
    this.x += dx * move;
    this.y += dy * move;
    this.dx = dx;
    this.dy = dy;
    this.body.setPosition(this.x, this.y);
    this.trailNear.setPosition(this.x - dx * 8, this.y - dy * 8);
    this.trailFar.setPosition(this.x - dx * 16, this.y - dy * 16);
  }

  get isDestroyed(): boolean {
    return this.destroyed;
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.body.destroy();
    this.trailNear.destroy();
    this.trailFar.destroy();
  }

  // G53: the 4×4 accent spark at the impact point — drawn before the damage
  // lands, and it outlives the projectile (the scene's clock owns it).
  private spark(x: number, y: number): void {
    const s = this.scene.add.rectangle(x, y, 4, 4, hexColor(ACCENT));
    this.scene.time.delayedCall(150, () => s.destroy());
  }
}
