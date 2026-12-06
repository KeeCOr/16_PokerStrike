import { afterEach, expect, it, vi } from 'vitest';
import { EventEmitter } from 'node:events';
import { installAudioControls } from '../../src/audio/AudioControls.js';
import { effectsSnapshot,setEffectsMuted } from '../../src/audio/AudioCuePlayer.js';
afterEach(()=>{vi.unstubAllGlobals();setEffectsMuted(false);});
it('shows persisted music mute before late BGM module and keeps effect toggle independent',()=>{
 const elements=[];vi.stubGlobal('document',{createElement(){const x={style:{},attributes:{},setAttribute(k,v){this.attributes[k]=v;},append(){},remove:vi.fn()};elements.push(x);return x;},body:{append(){}}});vi.stubGlobal('localStorage',{getItem:()=> 'true'});vi.stubGlobal('GameBgm',undefined);const game={events:new EventEmitter()};installAudioControls(game);expect(elements[1].textContent).toBe('음악 끔');expect(elements[1].attributes['aria-pressed']).toBe('true');const setMuted=vi.fn();vi.stubGlobal('GameBgm',{getMuted:()=>true,setMuted});elements[2].onclick();expect(effectsSnapshot().muted).toBe(true);expect(setMuted).not.toHaveBeenCalled();game.events.emit('destroy');expect(elements[0].remove).toHaveBeenCalledOnce();
});
