export class MageGuide {
  constructor() { this.reset(); }
  reset() { this.actions = new Set(); }
  record(action, success) { if (success) this.actions.add(action); }
  step({ cards, gold, summonCost, replaceCost }) {
    if (!this.actions.has('summon')) return cards === 5 && gold >= summonCost ? 'summon' : 'wait';
    if (!this.actions.has('replace')) return cards > 0 && gold >= replaceCost ? 'replace' : 'wait';
    if (!this.actions.has('magic')) return cards >= 3 ? 'magic' : 'wait';
    return 'done';
  }
}
