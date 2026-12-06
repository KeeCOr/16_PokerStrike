import { battleScreenPoint } from './BattleView.js';
import { CARD_LAYOUT } from './CardUI.js';

const { CARD_W, CARD_H, CARD_Y, HAND_START_X, HAND_GAP, SHARED_CENTER_X, SHARED_GAP, SHARED_SCALE } = CARD_LAYOUT;

export const CARD_ACTION_FEEDBACK = Object.freeze({
  MAX_CARDS: 7,
  SUMMON_MS: 440,
  REPLACE_MS: 260,
  BURN_MS: 300,
  SCALE: 0.27,
  START_Y: CARD_Y - 32,
  // Clone bottoms must stay strictly above y784 so the original hand VALUE digits (y801) stay readable.
  MAX_BOTTOM: 783,
  EDGE: 16,
  END_SCALE: 0.7,
  REPLACE_DX: 40,
  REPLACE_DY: 24,
  BURN_DY: 28,
  DEPTH: Object.freeze({ summon: 15, replacement: 16, burn: 17 }),
});

const { MAX_CARDS, SCALE, START_Y, MAX_BOTTOM, EDGE, END_SCALE, DEPTH } = CARD_ACTION_FEEDBACK;

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const STOP_EVENTS = ['pause', 'sleep'];
const END_EVENTS = ['shutdown', 'destroy'];

const handX = index => HAND_START_X + index * (CARD_W + HAND_GAP);
const startY = scale => Math.min(START_Y, MAX_BOTTOM - (CARD_H * scale) / 2);
const isPoint = p => !!p && Number.isFinite(p.x) && Number.isFinite(p.y);

function sharedXs(count) {
  const width = Math.floor(CARD_W * SHARED_SCALE);
  const total = count * (width + SHARED_GAP) - SHARED_GAP;
  const start = Math.floor(SHARED_CENTER_X - total / 2 + width / 2);
  return Array.from({ length: count }, (_, i) => start + i * (width + SHARED_GAP));
}

// Keeps a coordinate inside [EDGE, size - EDGE]; a screen too small for that range collapses to EDGE (never inverts).
function fit(value, size) {
  if (!Number.isFinite(value)) return NaN;
  const hi = Number.isFinite(size) ? Math.max(EDGE, size - EDGE) : Infinity;
  return Math.min(Math.max(value, EDGE), hi);
}

function validItem(item) {
  const { x, y, scale, to } = item;
  return !!item.card && scale > 0 && [x, y, scale].every(Number.isFinite)
    && !!to && [to.x, to.y, to.scale, to.alpha].every(Number.isFinite) && to.scale > 0;
}

// Presentation only: clones existing CardUI card visuals; never reads RNG or writes game state.
// All departing clones start small (SCALE) above the hand and only move up/left while shrinking, so they
// never cover the live hand values. Tween eases never overshoot, so start/end bounds bound the whole motion.
export default class CardActionFeedback {
  constructor(scene, cardUI) {
    this.scene = scene;
    this.cardUI = cardUI;
    this._roots = [];
    this._bases = new WeakMap();
    this._kind = null;
    this._disposed = false;

    const doc = globalThis.document;
    const win = globalThis.window;
    this._focused = doc?.hasFocus ? doc.hasFocus() : true;
    this._mql = win?.matchMedia?.(REDUCED_MOTION_QUERY) ?? null;
    this._reduced = !!this._mql?.matches;

    this._onBlur = () => { this._focused = false; this.cancel(); };
    this._onFocus = () => { this._focused = true; };
    this._onVisibility = () => { if (globalThis.document?.hidden) this.cancel(); };
    this._onMotion = event => { this._reduced = !!event.matches; if (this._reduced) this.cancel(); };
    this._onStop = () => this.cancel();
    this._onEnd = () => this.dispose();
    this._onUpdate = () => { if (this._roots.length && !this._canPlay()) this.cancel(); };

    win?.addEventListener?.('blur', this._onBlur);
    win?.addEventListener?.('focus', this._onFocus);
    doc?.addEventListener?.('visibilitychange', this._onVisibility);
    this._mql?.addEventListener?.('change', this._onMotion);
    STOP_EVENTS.forEach(name => scene.events?.on(name, this._onStop));
    END_EVENTS.forEach(name => scene.events?.on(name, this._onEnd));
    scene.events?.on('update', this._onUpdate);
  }

  get activeRoots() { return [...this._roots]; }

  get activeGroups() { return this._kind ? [{ kind: this._kind, roots: [...this._roots] }] : []; }

  // Current on-screen box of a live clone root (assumes the card is centred on its root, as CardUI draws it).
  bounds(root) {
    const base = this._bases.get(root);
    if (!root?.active || base === undefined) return null;
    const scale = base * (root.scale ?? 1);
    const w = CARD_W * scale;
    const h = CARD_H * scale;
    return { scale, left: root.x - w / 2, right: root.x + w / 2, top: root.y - h / 2, bottom: root.y + h / 2 };
  }

  summon(usedCards, placedUnit, gameScene) {
    const grid = gameScene?.grid ?? gameScene?.unitManager?.grid;
    if (!grid || !this._isLive(placedUnit, gameScene?.unitManager?.units)) { this.cancel(); return; }
    const dest = this._destination(gameScene, grid, placedUnit);
    if (!dest) { this.cancel(); return; }
    const endScale = SCALE * END_SCALE;
    const y = startY(SCALE);
    const to = { x: dest.x, y: Math.min(dest.y, MAX_BOTTOM - (CARD_H * endScale) / 2), scale: endScale, alpha: 0.2 };
    this._spawn('summon', (usedCards ?? []).filter(Boolean).map((card, i) => ({
      card, x: handX(i), y, scale: SCALE, to, duration: CARD_ACTION_FEEDBACK.SUMMON_MS, ease: 'Cubic.easeIn',
    })));
  }

  // The incoming card is already rendered immediately by the original hand UI, so only the old card departs.
  replacement(oldCard, index, _newCard) {
    if (!oldCard || !Number.isInteger(index) || index < 0) { this.cancel(); return; }
    const x = handX(index);
    const y = startY(SCALE);
    const { REPLACE_DX, REPLACE_DY, REPLACE_MS } = CARD_ACTION_FEEDBACK;
    const to = { ...this._clamp({ x: x - REPLACE_DX, y: y - REPLACE_DY }), scale: SCALE * END_SCALE, alpha: 0 };
    this._spawn('replacement', [{
      card: oldCard, x, y, scale: SCALE, tint: 0x7be8ff, washAlpha: 0.28, to, duration: REPLACE_MS, ease: 'Quad.easeOut',
    }]);
  }

  burn(burnedHand, burnedShared) {
    const hand = (burnedHand ?? []).filter(Boolean);
    const shared = (burnedShared ?? []).filter(Boolean);
    const xs = sharedXs(shared.length);
    const y = startY(SCALE);
    const base = { y, scale: SCALE, tint: 0xff7a2f, washAlpha: 0.38, duration: CARD_ACTION_FEEDBACK.BURN_MS, ease: 'Quad.easeOut' };
    const make = (card, x) => ({
      ...base, card, x,
      to: { x, y: fit(y - CARD_ACTION_FEEDBACK.BURN_DY, this.scene.scale?.height), scale: SCALE * END_SCALE, alpha: 0 },
    });
    this._spawn('burn', [...hand.map((card, i) => make(card, handX(i))), ...shared.map((card, i) => make(card, xs[i]))]);
  }

  cancel() {
    const roots = this._roots;
    this._roots = [];
    this._kind = null;
    if (!roots.length) return;
    this.scene.tweens?.killTweensOf(roots);
    roots.forEach(root => { if (root.active) root.destroy(); });
  }

  dispose() {
    if (this._disposed) return;
    this.cancel();
    this._disposed = true;
    const doc = globalThis.document;
    const win = globalThis.window;
    win?.removeEventListener?.('blur', this._onBlur);
    win?.removeEventListener?.('focus', this._onFocus);
    doc?.removeEventListener?.('visibilitychange', this._onVisibility);
    this._mql?.removeEventListener?.('change', this._onMotion);
    STOP_EVENTS.forEach(name => this.scene.events?.off(name, this._onStop));
    END_EVENTS.forEach(name => this.scene.events?.off(name, this._onEnd));
    this.scene.events?.off('update', this._onUpdate);
  }

  _canPlay() {
    const scene = this.scene;
    const sys = scene.scene;
    return !this._disposed && this._focused && !globalThis.document?.hidden && !this._reduced
      && scene._activeTab === 'card'
      && sys?.isActive?.() !== false && sys?.isPaused?.() !== true
      && sys?.isSleeping?.() !== true && sys?.isVisible?.() !== false;
  }

  // Requires a real active sprite and proven membership in the unit manager's collection.
  // Only properties the unit actually exposes are read (no HP state is assumed).
  _isLive(unit, units) {
    if (!unit || !Number.isFinite(unit.col) || !Number.isFinite(unit.row)) return false;
    if (unit.active === false || unit.sprite?.active !== true) return false;
    if (Array.isArray(units)) return units.includes(unit);
    if (units instanceof Set) return units.has(unit);
    return false;
  }

  // Returns a finite, on-screen point or null. A throwing camera/grid must not break the already-committed summon.
  _destination(gameScene, grid, unit) {
    let world;
    let point;
    try {
      world = grid.cellToWorld(unit.col, unit.row);
      point = isPoint(world) ? battleScreenPoint(gameScene, world) : null;
    } catch (error) {
      if (!this._projectionWarning) {
        this._projectionWarning = true;
        console.warn("[CardActionFeedback] destination projection rejected", error);
      }
      return null;
    }
    return isPoint(point) ? this._clamp(point) : null;
  }

  _clamp(point) {
    const { width, height } = this.scene.scale ?? {};
    return { x: fit(point.x, width), y: fit(point.y, height) };
  }

  _spawn(kind, items) {
    this.cancel();
    if (!items.length || !this._canPlay()) return;
    const list = items.slice(0, MAX_CARDS);
    if (!list.every(validItem)) return;
    this._kind = kind;
    for (const item of list) {
      const parts = this.cardUI._drawCard(0, 0, item.card, item.scale);
      if (item.tint !== undefined) {
        parts.push(this.scene.add.rectangle(0, 0, CARD_W * item.scale, CARD_H * item.scale, item.tint, item.washAlpha));
      }
      const root = this.scene.add.container(item.x, item.y, parts).setDepth(DEPTH[kind]);
      this._bases.set(root, item.scale);
      this._roots.push(root);
      // Parts are drawn at item.scale, so the container scale tweens relative to 1.
      this.scene.tweens.add({
        targets: root, x: item.to.x, y: item.to.y, scale: item.to.scale / item.scale, alpha: item.to.alpha,
        duration: item.duration, ease: item.ease,
        onComplete: () => this._finish(root),
      });
    }
  }

  _finish(root) {
    this._roots = this._roots.filter(r => r !== root);
    if (root.active) root.destroy();
    if (!this._roots.length) this._kind = null;
  }
}
