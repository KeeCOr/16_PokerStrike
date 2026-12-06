import { describe,expect,it } from 'vitest';
import CombatManager from '../../src/combat/CombatManager.js';
import Enemy from '../../src/enemies/Enemy.js';
import { getAttackFeedback } from '../../src/ui/AttackFeedback.js';
function hit({hp=20,shield=0,armor=0,damage=10}={}){const events=[];const scene={events:{emit:(name,payload)=>events.push(payload)}};const target=Object.assign(Object.create(Enemy.prototype),{hp,maxHp:hp,shield,armor,x:40,y:80,_drawHpBar(){}});const dead=new CombatManager(scene)._dealDamage({},target,damage);return {target,dead,payload:events[0]};}
describe('confirmed damage feedback',()=>{
 it('uses actual Enemy damage pipeline for full shield absorption, with no HP hit sound',()=>{const {target,payload}=hit({shield:20});expect([target.hp,target.shield]).toEqual([20,10]);expect(payload).toMatchObject({damage:0,shieldAbsorbed:10,kind:'shield'});expect(getAttackFeedback(payload)).toMatchObject({label:'방패 10',cue:null});});
 it('separates partial shield absorption and armor from actual HP delta',()=>{const {target,payload}=hit({shield:3,armor:0.5});expect([target.hp,target.shield]).toEqual([18,0]);expect(payload).toMatchObject({damage:2,shieldAbsorbed:3,kind:'damage'});expect(getAttackFeedback(payload).label).toBe('-2 · 방패 3');});
 it('caps lethal display to actual remaining HP and does not invent zero damage',()=>{const {payload,dead}=hit({hp:3});expect(dead).toBe(true);expect(payload.damage).toBe(3);expect(getAttackFeedback(payload)).toMatchObject({label:'KO -3',cue:'enemy-ko'});expect(getAttackFeedback({damage:0})).toBe(null);expect(getAttackFeedback({damage:99,kind:'status',status:'slow'})).toMatchObject({label:'SLOW',cue:null});});
});
