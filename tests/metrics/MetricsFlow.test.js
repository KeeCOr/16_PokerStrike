import {describe,it,expect,vi} from 'vitest';
vi.hoisted(()=>{globalThis.__GAME_METRICS_CONFIG__={environment:'qa',actorType:'automation'};});
vi.mock('phaser',()=>({default:{Scene:class{}}}));
import StageManager from '../../src/stages/StageManager.js';
import UIScene from '../../src/scenes/UIScene.js';
import GameScene from '../../src/scenes/GameScene.js';
import EconomyManager from '../../src/economy/EconomyManager.js';
import Deck from '../../src/cards/Deck.js';
import Hand from '../../src/cards/Hand.js';
import SharedCards from '../../src/cards/SharedCards.js';

describe('Committed poker actions metrics',()=>{
  it('distinguishes paid failed placement, rejects insufficient spend, and counts burned cards',async()=>{
    const {metrics,recordPokerAction}=await import('../../src/metrics.js');
    const game={baseHp:100,startStageIndex:0,upgradeTutorialShown:true,events:{emit(){}},registry:{get(){return 1;}},
      unitManager:{placeUnitRandom(){return null;}},economyManager:new EconomyManager(),rogueliteManager:{getGoldOnSummon(){return 0;}},magicManager:{cast(){}},showMagicEffect(){},_renderStageCleared(){}};
    const stage=new StageManager(game);game.stageManager=stage;stage.startStage(0);
    const ui=new UIScene();ui.scene={get(){return game;}};ui._refreshUI=()=>{};
    ui.deck=new Deck();ui.hand=new Hand();ui.sharedCards=new SharedCards();ui.sharedCards.fill(ui.deck);
    for(let i=0;i<5;i++)ui.hand.addCard(ui.deck.draw());
    ui._summon();game.economyManager.gold=0;ui._summon();ui._castMagic();
    GameScene.prototype._stageCleared.call(game,0);GameScene.prototype._stageCleared.call(game,0);
    const rows=metrics.exportJSONL().trim().split('\n').map(JSON.parse).filter(e=>e.run_id===stage.metricsRunId);
    const summons=rows.filter(e=>e.event_name==='summon_committed');
    expect(summons).toHaveLength(1);expect(summons[0].params.placed).toBe(false);
    expect(summons[0].params.gold_after).toBe(summons[0].params.gold_before-summons[0].params.cost+summons[0].params.bonus_gold);
    expect(rows.find(e=>e.event_name==='magic_committed').params.burned_cards).toBe(7);
    expect(rows.filter(e=>e.event_name==='run_ended')).toHaveLength(1);
    expect(rows.every(e=>e.environment==='qa'&&e.actor_type==='automation')).toBe(true);
    const preparation=recordPokerAction(game,'magic_committed',{rank:0,suit:'H',burned_cards:7});
    expect(preparation.run_id).toBe(null);expect(preparation.params.phase_id).toBe('preparation');
  });
});
