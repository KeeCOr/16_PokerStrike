import { effectsSnapshot, setEffectsMuted, stopAllEffects } from './AudioCuePlayer.js';
export function installAudioControls(game) {
  const bar = document.createElement('div');
  bar.setAttribute('aria-label', '소리 설정');
  Object.assign(bar.style, {position:'fixed',left:'8px',top:'8px',zIndex:'100',display:'flex',gap:'4px'});
  const music = document.createElement('button'), effects = document.createElement('button');
  for (const button of [music,effects]) { button.type='button';Object.assign(button.style,{font:'12px sans-serif',padding:'5px 7px',color:'#f2e4c3',background:'#142237',border:'1px solid #786a49',borderRadius:'4px'});bar.append(button); }
  const musicIsMuted = () => { if (globalThis.GameBgm) return globalThis.GameBgm.getMuted(); try { return globalThis.localStorage?.getItem('game-bgm-muted') === 'true'; } catch { return false; } };
  const sync = () => { const musicMuted=musicIsMuted(),sfxMuted=effectsSnapshot().muted;music.textContent=`음악 ${musicMuted?'끔':'켬'}`;effects.textContent=`효과음 ${sfxMuted?'끔':'켬'}`;music.setAttribute('aria-pressed',String(musicMuted));effects.setAttribute('aria-pressed',String(sfxMuted)); };
  music.setAttribute('aria-label','배경음악 음소거');effects.setAttribute('aria-label','효과음 음소거');
  music.onclick=()=>{globalThis.GameBgm?.setMuted(!globalThis.GameBgm.getMuted());sync();};effects.onclick=()=>{setEffectsMuted(!effectsSnapshot().muted);sync();};
  document.body.append(bar);sync();
  const dispose=()=>{stopAllEffects();bar.remove();};game.events.once('destroy',dispose);
  return dispose;
}
