import { describe, it, expect } from 'vitest';
import { MageGuide } from '../../src/ui/MageGuide.js';
describe('card mage action tutorial', () => {
 it('waits for successful actions and only offers affordable replacement', () => {
  const g = new MageGuide();
  expect(g.step({cards:5,gold:10,summonCost:5,replaceCost:2})).toBe('summon');
  g.record('summon', false);
  expect(g.step({cards:5,gold:10,summonCost:5,replaceCost:2})).toBe('summon');
  g.record('summon', true);
  expect(g.step({cards:5,gold:0,summonCost:5,replaceCost:2})).toBe('wait');
  expect(g.step({cards:5,gold:2,summonCost:5,replaceCost:2})).toBe('replace');
  g.record('replace', true);
  expect(g.step({cards:2,gold:2,replaceCost:2})).toBe('wait');
  expect(g.step({cards:5,gold:2,replaceCost:2})).toBe('magic');
  g.record('magic', true);
  expect(g.step({cards:5})).toBe('done');
 });
 it('replay resets guidance alone', () => {
  const g = new MageGuide();g.record('summon',true);g.reset();
  expect(g.step({cards:5,gold:10,summonCost:5})).toBe('summon');
 });
});
