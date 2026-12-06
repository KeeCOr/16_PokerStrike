import { afterEach, expect, it, vi } from 'vitest';
vi.mock('phaser',()=>({default:{Scene:class {}}}));
import UIScene from '../../src/scenes/UIScene.js';
import { stopAllEffects } from '../../src/audio/AudioCuePlayer.js';
afterEach(stopAllEffects);
it('actual UIScene handler renders shield and status separately and only sounds positive HP damage',()=>{
 const labels=[],played=[];const scene=new UIScene();scene.add={text(x,y,label){labels.push(label);return {active:true,y,setOrigin(){return this;},setDepth(){return this;},setStroke(){return this;},destroy(){this.active=false;}};}};scene.tweens={add(){}};scene.sound={add(key){return {play(){played.push(key);return true;},stop(){},destroy(){}};}};
 scene._showAttackFeedback({x:20,y:30,damage:0,shieldAbsorbed:10,kind:'shield'});expect(labels).toEqual(['방패 10']);expect(played).toHaveLength(0);
 scene._showAttackFeedback({x:20,y:30,damage:2,shieldAbsorbed:3,kind:'damage'});expect(labels.at(-1)).toBe('-2 · 방패 3');expect(played).toHaveLength(1);
 scene._showAttackFeedback({x:20,y:30,damage:0,kind:'status',status:'slow'});expect(labels.at(-1)).toBe('SLOW');expect(played).toHaveLength(1);scene._clearAttackFeedback();expect(scene._attackFeedbackObjects).toHaveLength(0);
});
