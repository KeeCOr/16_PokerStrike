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
const regularHand = 'H7 S7 D9 H10 SA';
const regularShared = 'C8 DQ';
const highHand = 'S7 D9 C10';
const highShared = 'HQ HA';
const pool = 'H8 S8 C9 S10 DJ CJ SK DK DA C7 HJ';

function fixture({ hand = regularHand, shared = regularShared, draw = 0, discard = 0 }) {
  const ui = new UIScene();
  const game = { events: new EventEmitter(), economyManager: new EconomyManager(), enemyManager: { getAll: () => [] },
    unitManager: { units: [], showSummonPreview() {} }, showMagicEffect() {} };
  game.magicManager = new MagicManager(game);
  ui.scene = { get: () => game };
  ui.deck = new Deck();
  const fixturePool = cards(pool);
  ui.deck.drawPile = fixturePool.slice(0, draw);
  ui.deck.discardPile = fixturePool.slice(draw, draw + discard);
  ui.deck.burnPile = cards('D7');
  ui.hand = new Hand();
  ui.hand.cards = cards(hand);
  ui.sharedCards = new SharedCards();
  ui.sharedCards.cards = cards(shared);
  // Match the registered UIScene refresh event without starting the Phaser scene.
  game.events.on('refreshSharedCards', () => { ui.sharedCards.consume(ui.deck); });
  let preview;
  const button = { on() {} };
  ui.cardUI = { render() {}, renderButtons(_draw, _replace, _summon, value) {
    preview = value;
    return { summonBtn: button, magicBtn: button, replaceBtn: button };
  } };
  ui._refreshUI = () => {};
  return { ui, preview() { ui._renderCardTab(); return preview; } };
}

function forecastMatchesCast({ input, expected, refreshShared = false }) {
  const { ui, preview } = fixture(input);
  const hand = [...ui.hand.cards];
  const shared = ui.sharedCards.getCards();
  const drawPile = [...ui.deck.drawPile];
  const discard = [...ui.deck.discardPile];
  const burn = [...ui.deck.burnPile];
  const draw = vi.spyOn(ui.deck, 'draw');
  const random = vi.spyOn(Math, 'random');
  try {
    expect(preview()).toMatchObject({ available: true, refreshShared, ...expected });
    expect(random).not.toHaveBeenCalled();
    expect(draw).not.toHaveBeenCalled();
    expect([ui.hand.cards, ui.sharedCards.cards, ui.deck.drawPile, ui.deck.discardPile, ui.deck.burnPile])
      .toEqual([hand, shared, drawPile, discard, burn]);
  } finally {
    random.mockRestore();
    draw.mockRestore();
  }
  const actualDraw = ui.deck.draw.bind(ui.deck);
  let draws = 0;
  ui.deck.draw = () => {
    if (++draws > 12) throw new Error('exhausted spell attempted an unbounded refill');
    return actualDraw();
  };
  ui._castMagic();
  const burned = ui.deck.burnPile.slice(burn.length);
  expect(burned.slice(0, hand.length)).toEqual(hand);
  if (refreshShared) expect(burned.slice(hand.length).some(card => shared.includes(card))).toBe(false);
  else expect(burned.slice(hand.length)).toEqual(shared);
  expect({ handBurn: hand.length, sharedBurn: burned.length - hand.length, nextShared: ui.sharedCards.cards.length,
    nextHand: ui.hand.cards.length, handShortfall: 5 - ui.hand.cards.length, drawRemaining: ui.deck.drawPile.length,
    discardRemaining: ui.deck.discardPile.length }).toEqual(expected);
}

describe('spell preview against the actual cast and deck', () => {
  it.each([
    ['5+2 with untouched discard', { draw: 8, discard: 3 }, { handBurn: 5, sharedBurn: 2, nextShared: 2, nextHand: 5, handShortfall: 0, drawRemaining: 1, discardRemaining: 3 }],
    ['short legal hand crossing into discard', { hand: 'H7 S7 D9 H10', draw: 6, discard: 2 }, { handBurn: 4, sharedBurn: 2, nextShared: 2, nextHand: 5, handShortfall: 0, drawRemaining: 1, discardRemaining: 0 }],
    ['empty draw with recyclable discard', { discard: 4 }, { handBurn: 5, sharedBurn: 2, nextShared: 2, nextHand: 2, handShortfall: 3, drawRemaining: 0, discardRemaining: 0 }],
    ['discards stay separate when the draw exactly fills both rows', { draw: 7, discard: 3 }, { handBurn: 5, sharedBurn: 2, nextShared: 2, nextHand: 5, handShortfall: 0, drawRemaining: 0, discardRemaining: 3 }],
    ['one card prioritized into shared', { draw: 1 }, { handBurn: 5, sharedBurn: 2, nextShared: 1, nextHand: 0, handShortfall: 5, drawRemaining: 0, discardRemaining: 0 }],
    ['empty draw and discard with an existing burn pile', {}, { handBurn: 5, sharedBurn: 2, nextShared: 0, nextHand: 0, handShortfall: 5, drawRemaining: 0, discardRemaining: 0 }],
    ['an empty shared row still permits a legal magic action', { shared: '', draw: 7 }, { handBurn: 5, sharedBurn: 0, nextShared: 2, nextHand: 5, handShortfall: 0, drawRemaining: 0, discardRemaining: 0 }],
  ])('%s', (_name, input, expected) => forecastMatchesCast({ input, expected }));

  it.each([
    ['full pre-refresh and second refill', { hand: highHand, shared: highShared, draw: 10 }, { handBurn: 3, sharedBurn: 2, nextShared: 2, nextHand: 5, handShortfall: 0, drawRemaining: 1, discardRemaining: 0 }],
    ['one newly drawn replacement burns while an empty pool cannot refill', { hand: highHand, shared: highShared, discard: 1 }, { handBurn: 3, sharedBurn: 1, nextShared: 0, nextHand: 0, handShortfall: 5, drawRemaining: 0, discardRemaining: 0 }],
  ])('high card with %s', (_name, input, expected) => forecastMatchesCast({ input, expected, refreshShared: true }));

  it('reports the hand threshold and leaves every pile unchanged when a cast is rejected', () => {
    const { ui, preview } = fixture({ hand: 'H7 S7', draw: 2 });
    expect(preview()).toMatchObject({ available: false, handCount: 2 });
    const before = [ui.hand.cards, ui.sharedCards.cards, ui.deck.drawPile, ui.deck.discardPile, ui.deck.burnPile].map(a => [...a]);
    ui._castMagic();
    expect([ui.hand.cards, ui.sharedCards.cards, ui.deck.drawPile, ui.deck.discardPile, ui.deck.burnPile]).toEqual(before);
  });

  it('stops the real shared refill after the first null draw instead of retrying forever', () => {
    const { ui } = fixture({ shared: '' });
    const originalDraw = ui.deck.draw.bind(ui.deck);
    let calls = 0;
    ui.deck.draw = () => {
      if (++calls > 1) throw new Error('shared refill kept drawing after the empty-pool sentinel');
      return originalDraw();
    };
    expect(() => ui.sharedCards.fill(ui.deck)).not.toThrow();
    expect(ui.sharedCards.cards).toEqual([]);
  });
});
