import { afterEach, describe, expect, it, vi } from 'vitest';
import { EventEmitter } from 'node:events';
import Card from '../../src/cards/Card.js';
import { CARD_LAYOUT } from '../../src/ui/CardUI.js';
import CardActionFeedback, { CARD_ACTION_FEEDBACK as FB } from '../../src/ui/CardActionFeedback.js';

// Identity projection unless a test injects a bad camera result via gameScene.cameraPoint.
vi.mock('../../src/ui/BattleView.js', () => ({ battleScreenPoint: (scene, point) => scene.cameraPoint ?? point }));

const { CARD_Y, CARD_H } = CARD_LAYOUT;
const VALUE_Y = 801;
const BOTTOM_LIMIT = 784;

const card = (suit, value) => new Card(suit, value);
const obj = () => { const o = { active: true, scale: 1, destroy() { o.active = false; }, setDepth() { return o; } }; return o; };

function env({ focused = true, hidden = false, reduced = false, size = { width: 640, height: 960 } } = {}) {
  const mql = Object.assign(new EventTarget(), { matches: reduced });
  const win = Object.assign(new EventTarget(), { matchMedia: () => mql });
  const doc = Object.assign(new EventTarget(), { hidden, hasFocus: () => focused });
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', doc);
  const tweens = [];
  const scene = {
    _activeTab: 'card', events: new EventEmitter(), scale: size,
    scene: { isActive: () => true, isPaused: () => false, isSleeping: () => false, isVisible: () => true },
    add: { rectangle: obj, container: (x, y, kids) => Object.assign(obj(), { x, y, kids }) },
    tweens: { add: cfg => { tweens.push(cfg); return cfg; }, killTweensOf: vi.fn() },
  };
  const original = Object.assign(obj(), { y: VALUE_Y, displayHeight: 20 });
  const cardObjects = [[original]];
  const cardUI = { cardObjects, _drawCard: vi.fn(() => [obj()]) };
  const fb = new CardActionFeedback(scene, cardUI);
  return { fb, scene, tweens, mql, win, doc, cardUI, cardObjects, original };
}

const hand = ['H7', 'S8', 'D9', 'C10', 'HJ'].map(c => card(c[0], c.slice(1)));
const shared = [card('DQ', 'K'), card('SA', 'A'), card('H', 'A')];

const liveUnit = () => ({ col: 1, row: 2, sprite: { active: true } });
const gameFor = (unit, world = { x: 300, y: 300 }, extra = {}) => ({
  grid: { cellToWorld: () => world }, unitManager: { units: unit ? [unit] : [] }, ...extra,
});

const lerp = (a, b, t) => a + (b - a) * t;
// Samples each tween's start, quarter points and end; clone bounds are linear in t because eases never overshoot.
function sweep({ fb, tweens }) {
  return tweens.flatMap(cfg => {
    const root = cfg.targets;
    const from = { x: root.x, y: root.y, scale: root.scale };
    const boxes = [0, 0.25, 0.5, 0.75, 1].map(t => {
      Object.assign(root, { x: lerp(from.x, cfg.x, t), y: lerp(from.y, cfg.y, t), scale: lerp(from.scale, cfg.scale, t) });
      return fb.bounds(root);
    });
    Object.assign(root, from);
    return boxes;
  });
}

const actions = {
  summon: ({ fb }) => { const u = liveUnit(); fb.summon(hand, u, gameFor(u)); },
  replacement: ({ fb }) => fb.replacement(hand[2], 2, null),
  burn: ({ fb }) => fb.burn(hand, shared),
};

afterEach(() => vi.unstubAllGlobals());

describe('independent UI readability and scene transitions', () => {
  it.each(['summon', 'replacement', 'burn'])('%s keeps departures miniature above current hand values', kind => {
    const e = env(); actions[kind](e);
    expect(e.fb.activeRoots.length).toBeGreaterThan(0);
    for (const root of e.fb.activeRoots) {
      const b = e.fb.bounds(root);
      expect(b.right - b.left).toBeLessThanOrEqual(20);
      expect(b.bottom - b.top).toBeLessThanOrEqual(30);
      expect(b.bottom).toBeLessThan(784);
    }
    expect(e.original.active).toBe(true); expect(e.original.y).toBe(801);
  });
  it.each([['isVisible', false], ['isActive', false], ['isPaused', true], ['isSleeping', true]])('clears a running action on actual next scene frame %s', (method, value) => {
    const e = env(); actions.burn(e); const roots = e.fb.activeRoots;
    expect(roots.length).toBeGreaterThan(0);
    e.scene.scene[method] = () => value; e.scene.events.emit('update');
    expect(e.fb.activeRoots).toHaveLength(0); expect(roots.every(r => !r.active)).toBe(true);
    e.scene.scene[method] = () => !value; e.scene.events.emit('update'); expect(e.fb.activeRoots).toHaveLength(0);
  });
  it('reports a rejected throwing projection once without breaking the committed action', () => {
    const e = env(); const u = liveUnit(); const g = gameFor(u);
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      g.grid.cellToWorld = () => { throw new Error('bad grid'); };
      expect(() => { e.fb.summon(hand, u, g); e.fb.summon(hand, u, g); }).not.toThrow();
      expect(e.fb.activeRoots).toHaveLength(0); expect(warning).toHaveBeenCalledTimes(1);
      expect(String(warning.mock.calls[0][0])).toContain('CardActionFeedback');
    } finally { warning.mockRestore(); }
  });
});

describe('CardActionFeedback lifecycle', () => {
  it('caps clones at 7 and keeps one current action, killing the previous owned tweens', () => {
    const { fb, scene } = env();
    fb.burn(hand, shared);
    expect(fb.activeRoots).toHaveLength(7);
    const previous = fb.activeRoots;
    fb.replacement(hand[0], 0, hand[1]);
    expect(scene.tweens.killTweensOf).toHaveBeenCalledWith(previous);
    expect(previous.every(r => !r.active)).toBe(true);
    expect(fb.activeGroups).toEqual([{ kind: 'replacement', roots: fb.activeRoots }]);
    expect(fb.activeRoots).toHaveLength(1);
  });

  it('cleans up on natural completion', () => {
    const { fb, tweens } = env();
    fb.burn(hand, []);
    const roots = fb.activeRoots;
    tweens.forEach(t => t.onComplete());
    expect(roots.every(r => !r.active)).toBe(true);
    expect(fb.activeRoots).toEqual([]);
    expect(fb.activeGroups).toEqual([]);
  });

  it.each([
    ['unfocused at start', { focused: false }],
    ['hidden', { hidden: true }],
    ['reduced motion', { reduced: true }],
  ])('rejects when %s', (_name, opts) => {
    const { fb, tweens } = env(opts);
    fb.replacement(hand[0], 0, null);
    expect(fb.activeRoots).toEqual([]);
    expect(tweens).toHaveLength(0);
  });

  it.each([
    ['paused', s => { s.scene.isPaused = () => true; }],
    ['inactive', s => { s.scene.isActive = () => false; }],
    ['invisible', s => { s.scene.isVisible = () => false; }],
    ['sleeping', s => { s.scene.isSleeping = () => true; }],
    ['non-card tab', s => { s._activeTab = 'upgrade'; }],
  ])('rejects when scene is %s', (_name, mutate) => {
    const { fb, scene, tweens } = env();
    mutate(scene);
    fb.burn(hand, shared);
    expect(tweens).toHaveLength(0);
  });

  it.each([
    ['blur', ({ win }) => win.dispatchEvent(new Event('blur'))],
    ['hidden', ({ doc }) => { doc.hidden = true; doc.dispatchEvent(new Event('visibilitychange')); }],
    ['reduced-motion change', ({ mql }) => mql.dispatchEvent(Object.assign(new Event('change'), { matches: true }))],
    ['pause', ({ scene }) => scene.events.emit('pause')],
    ['sleep', ({ scene }) => scene.events.emit('sleep')],
    ['shutdown', ({ scene }) => scene.events.emit('shutdown')],
  ])('cancels on %s without replay', (_name, trigger) => {
    const e = env();
    e.fb.burn(hand, shared);
    const roots = e.fb.activeRoots;
    trigger(e);
    expect(roots.every(r => !r.active)).toBe(true);
    expect(e.fb.activeRoots).toEqual([]);
    e.win.dispatchEvent(new Event('focus'));
    expect(e.fb.activeRoots).toEqual([]);
    expect(e.tweens).toHaveLength(7);
  });

  it('dispose removes listeners, ignores later actions, and never touches original UI objects', () => {
    const e = env();
    e.fb.replacement(hand[0], 0, null);
    e.fb.dispose();
    expect(e.scene.events.listenerCount('pause')).toBe(0);
    expect(e.scene.events.listenerCount('shutdown')).toBe(0);
    e.fb.burn(hand, shared);
    e.fb.dispose();
    expect(e.tweens).toHaveLength(1);
    expect(e.fb.activeRoots).toEqual([]);
    expect(e.cardUI.cardObjects).toBe(e.cardObjects);
    expect(e.cardObjects[0][0].active).toBe(true);
  });

  // Changed from the original: the clamped destination must now also keep the clone above y784, so the old
  // fixed y:944 expectation is replaced by an x clamp plus a bounds assertion.
  it('skips a summon whose unit is not live and clamps the destination on-screen', () => {
    const e = env();
    const unit = liveUnit();
    const game = gameFor(null, { x: -500, y: 9999 });
    e.fb.summon(hand, unit, game);
    expect(e.tweens).toHaveLength(0);
    game.unitManager.units.push(unit);
    e.fb.summon(hand, unit, game);
    expect(e.tweens).toHaveLength(5);
    expect(e.tweens[0].x).toBe(16);
    expect(sweep(e).every(b => b.bottom < BOTTOM_LIMIT)).toBe(true);
  });
});

describe('CardActionFeedback departing clone geometry', () => {
  it.each(Object.keys(actions))('%s: every clone starts at CARD_Y-32 at .27 and stays above the hand values', kind => {
    const e = env();
    actions[kind](e);
    expect(e.fb.activeRoots.length).toBeGreaterThan(0);
    for (const root of e.fb.activeRoots) {
      expect(root.y).toBe(Math.min(CARD_Y - 32, FB.MAX_BOTTOM - (CARD_H * FB.SCALE) / 2));
      const box = e.fb.bounds(root);
      expect(box.scale).toBeCloseTo(0.27);
      expect(box.bottom).toBeLessThan(BOTTOM_LIMIT);
    }
    const boxes = sweep(e);
    expect(boxes).toHaveLength(e.tweens.length * 5);
    const originalTop = e.original.y - e.original.displayHeight / 2;
    for (const box of boxes) {
      expect(box.bottom).toBeLessThan(BOTTOM_LIMIT);
      expect(box.bottom).toBeLessThan(originalTop);
      expect(box.bottom).toBeLessThan(VALUE_Y);
    }
    expect(e.original.active).toBe(true);
  });

  it('keeps summon clones above y784 even when the destination is at the bottom of the screen', () => {
    const e = env();
    const u = liveUnit();
    e.fb.summon(hand, u, gameFor(u, { x: 320, y: 99999 }));
    expect(e.tweens).toHaveLength(5);
    expect(sweep(e).every(b => b.bottom < BOTTOM_LIMIT)).toBe(true);
  });

  it('replacement departs short left and up, shrinking and fading', () => {
    const e = env();
    e.fb.replacement(hand[2], 2, null);
    const [cfg] = e.tweens;
    const root = cfg.targets;
    expect(cfg.x).toBeLessThan(root.x);
    expect(cfg.y).toBeLessThan(root.y);
    expect(root.x - cfg.x).toBeLessThanOrEqual(FB.REPLACE_DX);
    expect(cfg.scale).toBeLessThan(1);
    expect(cfg.alpha).toBe(0);
  });

  it('burn departs short up with shrink and fade, never returning', () => {
    const e = env();
    e.fb.burn(hand, shared);
    expect(e.tweens).toHaveLength(7);
    for (const cfg of e.tweens) {
      const root = cfg.targets;
      expect(cfg.x).toBe(root.x);
      expect(cfg.y).toBeLessThan(root.y);
      expect(root.y - cfg.y).toBeLessThanOrEqual(FB.BURN_DY);
      expect(cfg.scale).toBeLessThan(1);
      expect(cfg.alpha).toBe(0);
      expect(cfg.yoyo).toBeUndefined();
      expect(cfg.repeat).toBeUndefined();
    }
  });

  it('does not invert edge bounds on a screen smaller than twice the edge margin', () => {
    const e = env({ size: { width: 20, height: 20 } });
    const u = liveUnit();
    e.fb.summon(hand, u, gameFor(u, { x: 500, y: 500 }));
    expect(e.tweens).toHaveLength(5);
    expect(e.tweens[0].x).toBe(FB.EDGE);
    expect(Number.isFinite(e.tweens[0].y)).toBe(true);
  });
});

describe('CardActionFeedback invalid input', () => {
  it.each([
    ['NaN x', { x: NaN, y: 10 }],
    ['Infinity y', { x: 10, y: Infinity }],
    ['-Infinity x', { x: -Infinity, y: 10 }],
    ['missing point', undefined],
  ])('rejects a grid target with %s before spawning', (_name, world) => {
    const e = env();
    const u = liveUnit();
    const game = gameFor(u, world);
    game.grid.cellToWorld = () => world; // preserve an explicitly missing point instead of helper default
    e.fb.summon(hand, u, game);
    expect(e.tweens).toHaveLength(0);
    expect(e.fb.activeRoots).toEqual([]);
    expect(e.scene.add.container).toBeTypeOf('function');
  });

  it.each([NaN, Infinity])('rejects a non-finite camera projection (%s)', value => {
    const e = env();
    const u = liveUnit();
    e.fb.summon(hand, u, gameFor(u, { x: 100, y: 100 }, { cameraPoint: { x: value, y: 50 } }));
    expect(e.tweens).toHaveLength(0);
    expect(e.fb.activeRoots).toEqual([]);
  });

  it('rejects a grid that throws without surfacing the error', () => {
    const e = env();
    const u = liveUnit();
    const game = gameFor(u);
    game.grid.cellToWorld = () => { throw new Error('bad grid'); };
    expect(() => e.fb.summon(hand, u, game)).not.toThrow();
    expect(e.tweens).toHaveLength(0);
  });

  it.each([
    ['NaN col', { col: NaN }],
    ['Infinity row', { row: Infinity }],
  ])('rejects a unit with %s', (_name, patch) => {
    const e = env();
    const u = { ...liveUnit(), ...patch };
    e.fb.summon(hand, u, gameFor(u));
    expect(e.tweens).toHaveLength(0);
  });

  it('rejects an invalid replacement index', () => {
    const e = env();
    e.fb.replacement(hand[0], NaN, null);
    e.fb.replacement(hand[0], -1, null);
    expect(e.tweens).toHaveLength(0);
  });
});

describe('CardActionFeedback unit liveness', () => {
  it('accepts only a unit with an active sprite that is in the manager', () => {
    const e = env();
    const u = liveUnit();
    e.fb.summon(hand, u, gameFor(u));
    expect(e.tweens).toHaveLength(5);
  });

  it.each([
    ['no sprite', u => { delete u.sprite; }],
    ['inactive sprite', u => { u.sprite.active = false; }],
    ['sprite with undefined active', u => { u.sprite = {}; }],
    ['unit flagged inactive', u => { u.active = false; }],
  ])('rejects a unit with %s', (_name, mutate) => {
    const e = env();
    const u = liveUnit();
    mutate(u);
    e.fb.summon(hand, u, gameFor(u));
    expect(e.tweens).toHaveLength(0);
  });

  it('rejects a unit destroyed by an immediate merge (absent from the manager)', () => {
    const e = env();
    const merged = liveUnit();
    merged.sprite.active = false;
    const survivor = liveUnit();
    e.fb.summon(hand, merged, gameFor(survivor));
    expect(e.tweens).toHaveLength(0);
  });

  it('rejects a unit outside the manager, a missing unit, and a manager without a unit collection', () => {
    const e = env();
    const u = liveUnit();
    e.fb.summon(hand, u, gameFor(null));
    e.fb.summon(hand, undefined, gameFor(u));
    const game = gameFor(u);
    delete game.unitManager.units;
    e.fb.summon(hand, u, game);
    expect(e.tweens).toHaveLength(0);
  });
});
