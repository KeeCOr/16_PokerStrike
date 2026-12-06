import { describe, expect, it } from 'vitest';
import CardUI, { ACTION_BUTTON_SPECS, ACTION_GROUP_SPECS, CARD_LAYOUT } from '../../src/ui/CardUI.js';
import { PANEL_Y } from '../../src/grid/Grid.js';

describe('CardUI layout', () => {
  it('reserves separate rows for tabs, labels, cards, previews, and buttons', () => {
    const tabCenterY = PANEL_Y + 18;
    const tabBottom = tabCenterY + 16;
    const metaTop = CARD_LAYOUT.META_Y - CARD_LAYOUT.META_H / 2;
    const metaBottom = CARD_LAYOUT.META_Y + CARD_LAYOUT.META_H / 2;
    const cardTop = CARD_LAYOUT.CARD_Y - CARD_LAYOUT.CARD_H / 2;
    const cardBottom = CARD_LAYOUT.CARD_Y + CARD_LAYOUT.CARD_H / 2;
    const previewTop = CARD_LAYOUT.PREVIEW_Y - CARD_LAYOUT.PREVIEW_H / 2;
    const previewBottom = CARD_LAYOUT.PREVIEW_Y + CARD_LAYOUT.PREVIEW_H / 2;
    const buttonTop = CARD_LAYOUT.ACTION_Y - CARD_LAYOUT.ACTION_H / 2;

    expect(metaTop).toBeGreaterThanOrEqual(tabBottom + 2);
    expect(metaBottom).toBeLessThanOrEqual(cardTop - 2);
    expect(previewTop).toBeGreaterThanOrEqual(cardBottom + 4);
    expect(previewBottom).toBeLessThanOrEqual(buttonTop - 4);
  });

  it('uses only suit icons for card suit labels and emphasizes value/icon typography', () => {
    expect(CARD_LAYOUT.SUIT_LABEL_USES_ICON_ONLY).toBe(true);
    expect(CARD_LAYOUT.VALUE_FONT).toBeGreaterThanOrEqual(26);
    expect(CARD_LAYOUT.SUIT_MARK_FONT).toBeGreaterThanOrEqual(18);
  });

  it('keeps action button labels visually centered without leading icons', () => {
    expect(CARD_LAYOUT.ACTION_TEXT_Y_OFFSET).toBe(2);
  });

  it('groups magic separately from hand actions with non-overlapping backplates', () => {
    const magicGroup = ACTION_GROUP_SPECS.magic;
    const handGroup = ACTION_GROUP_SPECS.hand;
    const magicRight = magicGroup.x + magicGroup.w / 2;
    const handLeft = handGroup.x - handGroup.w / 2;

    expect(magicGroup.label).toBe('MAGIC');
    expect(handGroup.label).toBe('HAND ACTIONS');
    expect(magicRight).toBeLessThanOrEqual(handLeft - CARD_LAYOUT.ACTION_GROUP_GAP);
    expect(ACTION_BUTTON_SPECS.magic.group).toBe('magic');
    expect(ACTION_BUTTON_SPECS.summon.group).toBe('hand');
    expect(ACTION_BUTTON_SPECS.replace.group).toBe('hand');
  });

  it('keeps the summon CTA visually primary over utility actions', () => {
    expect(ACTION_BUTTON_SPECS.summon.intent).toBe('primary');
    expect(ACTION_BUTTON_SPECS.magic.intent).toBe('utility');
    expect(ACTION_BUTTON_SPECS.replace.intent).toBe('utility');
    expect(ACTION_BUTTON_SPECS.replace.icon).toBe('replace');
    expect(ACTION_BUTTON_SPECS.summon.costIcon).toBe('gold');
    expect(ACTION_BUTTON_SPECS.replace.costIcon).toBe('gold');
    expect(ACTION_BUTTON_SPECS.summon.w).toBeGreaterThan(ACTION_BUTTON_SPECS.magic.w);
    expect(ACTION_BUTTON_SPECS.summon.w).toBeGreaterThan(ACTION_BUTTON_SPECS.replace.w);
  });

  it('keeps hand cards, separator, and shared cards in distinct readable zones', () => {
    const handRight = CARD_LAYOUT.HAND_START_X + 4 * (CARD_LAYOUT.CARD_W + CARD_LAYOUT.HAND_GAP) + CARD_LAYOUT.CARD_W / 2;
    const sharedCardW = Math.floor(CARD_LAYOUT.CARD_W * CARD_LAYOUT.SHARED_SCALE);
    const sharedTotal = 2 * sharedCardW + CARD_LAYOUT.SHARED_GAP;
    const sharedLeft = CARD_LAYOUT.SHARED_CENTER_X - sharedTotal / 2;

    expect(CARD_LAYOUT.HAND_GAP).toBeGreaterThanOrEqual(6);
    expect(handRight).toBeLessThanOrEqual(CARD_LAYOUT.SEPARATOR_X - 24);
    expect(sharedLeft).toBeGreaterThanOrEqual(CARD_LAYOUT.SEPARATOR_X + 48);
  });

  it('uses fixed preview text padding so long poker labels wrap inside strips', () => {
    expect(CARD_LAYOUT.PREVIEW_TEXT_PAD).toBeGreaterThanOrEqual(14);
    expect(CARD_LAYOUT.PREVIEW_TEXT_PAD).toBeLessThanOrEqual(24);
  });

  it('reserves the full hand-action width for three pre-commit decision zones', () => {
    expect(ACTION_GROUP_SPECS.hand.w).toBeGreaterThanOrEqual(420);
    expect(CARD_LAYOUT.PREVIEW_H).toBeGreaterThanOrEqual(22);
  });

  it('draws every magic consequence in the 960px canvas and removes them on a redraw', () => {
    const rows = [];
    const panels = [];
    const object = () => ({
      active: true,
      setDepth() { return this; },
      setOrigin() { return this; },
      setStrokeStyle() { return this; },
      setInteractive() { return this; },
      on() { return this; },
      destroy() { this.active = false; },
    });
    const ui = new CardUI({ add: {
      rectangle(x, y, width, height) {
        panels.push({ x, y, width, height });
        return object();
      },
      circle: object,
      text(x, y, text, style) {
        const label = { ...object(), x, y, text, fontSize: Number.parseInt(style.fontSize, 10) };
        rows.push(label);
        return label;
      },
    } });
    ui.renderButtons(5, 2, null, { available: true, refreshShared: true, handName: '탑',
      skillName: '공용 패 교체', handBurn: 3, sharedBurn: 1, nextShared: 0, nextHand: 0,
      handShortfall: 5, drawRemaining: 0, discardRemaining: 0 });
    const consequences = rows.filter(row => row.x === ACTION_BUTTON_SPECS.magic.x && row.text !== '마법 발동');
    expect(consequences.map(row => row.text)).toEqual([
      '탑 / 공용 패 교체',
      '소각 손패3 · 교체된 공용1',
      '다음 공용0 → 손패0 · 부족5',
      '남는 덱0 · 버림패0',
      '소각패는 재순환 안 됨',
    ]);
    const actionTop = CARD_LAYOUT.ACTION_Y - CARD_LAYOUT.ACTION_H / 2;
    const actionBottom = CARD_LAYOUT.ACTION_Y + CARD_LAYOUT.ACTION_H / 2;
    const panel = panels.find(item => item.x === ACTION_BUTTON_SPECS.magic.x && item.width === 188);
    expect(panel).toBeDefined();
    expect(panel.y - panel.height / 2).toBeGreaterThanOrEqual(CARD_LAYOUT.CARD_Y + CARD_LAYOUT.CARD_H / 2);
    expect(panel.y + panel.height / 2).toBeLessThan(actionTop);
    // The native Phaser fonts and 2px stroke can occupy 15 logical pixels per row.
    const ink = consequences.map((row, index) => {
      const halfTextureHeight = index === 4 ? 7 : 7.5;
      return { top: row.y - halfTextureHeight, bottom: row.y + halfTextureHeight };
    });
    expect(ink[0].top).toBeGreaterThanOrEqual(panel.y - panel.height / 2);
    expect(ink[2].bottom).toBeLessThanOrEqual(panel.y + panel.height / 2);
    expect(ink[0].bottom).toBeLessThan(ink[1].top);
    expect(ink[1].bottom).toBeLessThan(ink[2].top);
    expect(ink[3].bottom).toBeLessThan(ink[4].top);
    for (const row of consequences) expect(row.y + row.fontSize / 2).toBeLessThanOrEqual(960);
    for (const row of consequences.slice(-2)) {
      expect(row.y - row.fontSize / 2).toBeGreaterThan(actionTop);
      expect(row.y + row.fontSize / 2).toBeLessThanOrEqual(actionBottom);
    }
    ui.renderButtons(5, 2, null, { available: false, handCount: 2 });
    expect(consequences.every(row => !row.active)).toBe(true);
    expect(rows.filter(row => row.active).map(row => row.text)).toContain('마법에 손패 3장 필요');
  });
});
