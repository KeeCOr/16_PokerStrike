import { evaluateHand, HAND_NAMES } from '../cards/HandEvaluator.js';
import { HAND_SIZE } from '../cards/Hand.js';
import { SHARED_SIZE } from '../cards/SharedCards.js';
import { SKILLS } from '../data/skills.js';

export const MAGIC_MIN_HAND = 3;

function findBestRank(cards, shared) {
  let best = -1;
  for (let a = 0; a < cards.length - 2; a++) {
    for (let b = a + 1; b < cards.length - 1; b++) {
      for (let c = b + 1; c < cards.length; c++) {
        const { rank } = evaluateHand([cards[a], cards[b], cards[c], ...shared]);
        if (rank > best) best = rank;
      }
    }
  }
  return best;
}

// Read-only forecast of _castMagic: never calls Deck methods, RNG or mutates piles.
export function buildMagicPreview(hand, sharedCards, deck) {
  const cards = hand.cards;
  if (cards.length < MAGIC_MIN_HAND) return { available: false, handCount: cards.length };

  const shared = sharedCards.getCards();
  const rank = findBestRank(cards, shared);
  const skill = SKILLS[rank];
  const refreshShared = skill?.effect === 'refreshShared';

  const drawCount = deck.drawPile.length;
  const discardCount = deck.discardPile.length;
  const refreshDemand = refreshShared ? SHARED_SIZE : 0;
  const demand = refreshDemand + SHARED_SIZE + HAND_SIZE;
  // Discard is recycled only when the draw pile alone cannot cover every draw.
  const drawn = demand <= drawCount ? demand : Math.min(demand, drawCount + discardCount);
  const recycled = drawn > drawCount;
  const replaced = Math.min(refreshDemand, drawn);
  const afterRefresh = drawn - replaced;
  const nextShared = Math.min(SHARED_SIZE, afterRefresh);
  const nextHand = Math.min(HAND_SIZE, afterRefresh - nextShared);

  return {
    available: true,
    rank,
    handName: HAND_NAMES[rank],
    skillName: skill?.name ?? null,
    refreshShared,
    handBurn: cards.length,
    sharedBurn: refreshShared ? replaced : shared.length,
    nextShared,
    nextHand,
    handShortfall: HAND_SIZE - nextHand,
    drawRemaining: (recycled ? drawCount + discardCount : drawCount) - drawn,
    discardRemaining: recycled ? 0 : discardCount,
  };
}

export function formatMagicPreview(model) {
  if (!model.available) return { title: `마법에 손패 ${MAGIC_MIN_HAND}장 필요` };
  const sharedLabel = model.refreshShared ? '교체된 공용' : '공용';
  return {
    title: model.skillName ? `${model.handName} / ${model.skillName}` : model.handName,
    burn: `소각 손패${model.handBurn} · ${sharedLabel}${model.sharedBurn}`,
    next: `다음 공용${model.nextShared} → 손패${model.nextHand} · 부족${model.handShortfall}`,
    deck: `남는 덱${model.drawRemaining} · 버림패${model.discardRemaining}`,
    note: '소각패는 재순환 안 됨',
  };
}
