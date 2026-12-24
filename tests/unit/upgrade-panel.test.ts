// G73, G74, G48: what the upgrade panel shows, against a stand-in scene that
// records text and visibility. The pixels themselves are the ui-check's job.
import { describe, expect, it, vi } from 'vitest';
import { GameStateManager } from '../../src/game/managers/GameStateManager.js';
import { TowerSelectionPanel } from '../../src/game/ui/TowerSelectionPanel.js';

vi.mock('phaser', () => ({ default: { Scenes: { Events: { SHUTDOWN: 'shutdown' } } } }));

interface Fake {
  text: string;
  visible: boolean;
}

// Any Phaser method chains; only setText and setVisible are remembered.
const fake = (): Fake => {
  const state: Record<string | symbol, unknown> = {
    text: '',
    visible: true,
    width: 70,
    height: 12,
  };
  const proxy: unknown = new Proxy(state, {
    get: (target, key) => {
      if (key in target) return target[key];
      return (value: unknown) => {
        if (key === 'setText') target.text = value;
        if (key === 'setVisible') target.visible = value;
        return proxy;
      };
    },
  });
  return proxy as Fake;
};

const openPanel = () => {
  const manager = new GameStateManager();
  const scene = {
    add: {
      text: fake,
      rectangle: fake,
      graphics: fake,
      container: fake,
      image: fake,
      sprite: fake,
    },
    events: { once: () => {} },
  };
  const panel = new TowerSelectionPanel(scene as never, manager);
  manager.start();
  manager.selectTowerType('basic');
  manager.placeTower('basic', 0, 0); // 100 → 50
  manager.selectTower(1);
  const parts = panel as unknown as Record<
    'nowVals' | 'nextVals' | 'panelCost' | 'btnLock' | 'maxLabel' | 'upgradeBtn',
    Fake
  >;
  return { manager, parts };
};

describe('upgrade panel (G74)', () => {
  it('locks the button while unaffordable and unlocks on a currency change', () => {
    const { manager, parts } = openPanel();

    expect(parts.panelCost.text).toBe('Cost 60');
    expect(parts.btnLock.visible).toBe(true);

    manager.addCurrency(10); // 50 → 60
    expect(parts.btnLock.visible).toBe(false);
  });

  it('follows an upgrade, then shows Max in place of the button', () => {
    const { manager, parts } = openPanel();
    manager.addCurrency(100); // 150: exactly both upgrades

    manager.upgradeTower(1);
    expect(parts.nowVals.text).toBe('DMG 75\nRNG 175\nSPD 1.2');
    expect(parts.nextVals.text).toBe('DMG 110\nRNG 200\nSPD 1.5');
    expect(parts.panelCost.text).toBe('Cost 90');
    expect(parts.maxLabel.visible).toBe(false);

    manager.upgradeTower(1);
    expect(parts.nextVals.text).toBe('—');
    expect(parts.maxLabel.visible).toBe(true);
    expect(parts.upgradeBtn.visible).toBe(false);
    expect(parts.btnLock.visible).toBe(false);
  });
});
