import { EventEmitter } from 'node:events';
import { describe, expect, it, vi } from 'vitest';
import Card from '../../src/cards/Card.js';
import Deck from '../../src/cards/Deck.js';
import Hand from '../../src/cards/Hand.js';
import SharedCards from '../../src/cards/SharedCards.js';
import EconomyManager from '../../src/economy/EconomyManager.js';
import MagicManager from '../../src/magic/MagicManager.js';
import UIScene from '../../src/scenes/UIScene.js';

vi.mock('phaser', () => ({ default: { Scene: class {} } }));

const cards = codes => codes.split(' ').filter(Boolean).map(([suit, ...value]) => new Card(suit, value.join('')));
const pool = 'H8 S8 C9 S10 DJ CJ SK DK DA C7 HJ';

function fixture({ hand = 'H7 S7 D9 H10 SA', shared = 'C8 DQ', draw = 8, unit = null, feedback } = {}) {
  const ui = new UIScene();
  const game = { events: new EventEmitter(), economyManager: new EconomyManager(), enemyManager: { getAll: () => [] },
    unitManager: { units: unit ? [unit] : [], showSummonPreview() {}, placeUnitRandom: vi.fn(() => unit) }, showMagicEffect() {} };
  game.economyManager.gold = 9999;
  game.magicManager = new MagicManager(game);
  ui.scene = { get: () => game };
  ui.deck = new Deck();
  ui.deck.drawPile = cards(pool).slice(0, draw);
  ui.deck.discardPile = [];
  ui.deck.burnPile = cards('D7');
  ui.hand = new Hand();
  ui.hand.cards = cards(hand);
  ui.sharedCards = new SharedCards();
  ui.sharedCards.cards = cards(shared);
  game.events.on('refreshSharedCards', () => { ui.sharedCards.consume(ui.deck); });
  let select;
  ui.cardUI = { enterReplaceMode(_hand, onSelect) { select = onSelect; } };
  ui._refreshUI = () => {};
  ui._cardActions = feedback;
  return { ui, game, pick: idx => select(idx) };
}

const spy = () => ({ summon: vi.fn(), replacement: vi.fn(), burn: vi.fn() });
const ids = list => list.map(c => c.id);
const snapshot = ui => [ui.hand.cards, ui.sharedCards.cards, ui.deck.drawPile, ui.deck.discardPile, ui.deck.burnPile].map(ids);

describe('UIScene card action feedback hooks', () => {
  it('reports the snapshot of used cards and the true placed unit on an accepted summon', () => {
    const unit = { col: 3, row: 4, stats: { atk: 7 }, sprite: { active: true } };
    const feedback = spy();
    const { ui, game } = fixture({ unit, feedback });
    const used = ids(ui.hand.cards);
    ui._summon();
    expect(feedback.summon).toHaveBeenCalledOnce();
    const [usedCards, placed, scene] = feedback.summon.mock.calls[0];
    expect(ids(usedCards)).toEqual(used);
    expect([placed, scene]).toEqual([unit, game]);
    expect(ui.hand.cards).toHaveLength(5);
    expect(ids(ui.deck.discardPile)).toEqual(used);
  });

  it('does not report a summon when placement is rejected', () => {
    const feedback = spy();
    const { ui } = fixture({ unit: null, feedback });
    ui._summon();
    expect(feedback.summon).not.toHaveBeenCalled();
    expect(ui.hand.cards).toHaveLength(5);
  });

  it('reports the actual old and new card of a replacement, and never a burn', () => {
    const feedback = spy();
    const { ui, pick } = fixture({ feedback });
    const old = ui.hand.cards[1];
    const next = ui.deck.drawPile[ui.deck.drawPile.length - 1];
    ui._replace();
    pick(1);
    expect(feedback.replacement).toHaveBeenCalledWith(old, 1, next);
    expect(ui.deck.discardPile).toContain(old);
    expect(ui.deck.burnPile).toHaveLength(1);
    expect(feedback.burn).not.toHaveBeenCalled();
  });

  it('reports exactly the cards burned after a mid-cast shared refresh', () => {
    const feedback = spy();
    const { ui } = fixture({ hand: 'S7 D9 C10', shared: 'HQ HA', draw: 10, feedback });
    const castShared = ids(ui.sharedCards.cards);
    const burnBefore = ui.deck.burnPile.length;
    ui._castMagic();
    expect(feedback.burn).toHaveBeenCalledOnce();
    const [burnedHand, burnedShared] = feedback.burn.mock.calls[0];
    const burned = ids(ui.deck.burnPile.slice(burnBefore));
    expect([...ids(burnedHand), ...ids(burnedShared)]).toEqual(burned);
    expect(ids(burnedShared).some(id => castShared.includes(id))).toBe(false);
    const live = new Set([...ids(ui.deck.drawPile), ...ids(ui.deck.discardPile), ...ids(ui.hand.cards), ...ids(ui.sharedCards.cards)]);
    expect(burned.some(id => live.has(id))).toBe(false);
  });

  it.each([
    ['summon', ui => ui._summon(), { unit: { col: 1, row: 1, stats: { atk: 1 }, sprite: { active: true } } }],
    ['replacement', (ui, pick) => { ui._replace(); pick(2); }, {}],
    ['magic', ui => ui._castMagic(), { hand: 'S7 D9 C10', shared: 'HQ HA', draw: 10 }],
  ])('adds no RNG or state change for %s compared with feedback absent', (_name, act, opts) => {
    const run = feedback => {
      const random = vi.spyOn(Math, 'random');
      const { ui, pick } = fixture({ ...opts, feedback });
      act(ui, pick);
      const result = { calls: random.mock.calls.length, state: snapshot(ui) };
      random.mockRestore();
      return result;
    };
    expect(run(spy())).toEqual(run(undefined));
  });
});
