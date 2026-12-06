import { AUDIO_KEYS } from '../assets/audio/AudioAssetKeys.js';

export const AUDIO_CUES = Object.freeze({
  UI_CLICK: 'ui-click',
  CARD_SELECT: 'card-select',
  SUMMON_CONFIRM: 'summon-confirm',
  MAGIC_CAST: 'magic-cast',
  ATTACK_HIT: 'attack-hit',
  ENEMY_KO: 'enemy-ko',
  STAGE_CLEAR: 'stage-clear',
  GAME_OVER: 'game-over',
});

export const CUE_TO_AUDIO_KEY = Object.freeze({
  [AUDIO_CUES.UI_CLICK]: AUDIO_KEYS.UI_CLICK,
  [AUDIO_CUES.CARD_SELECT]: AUDIO_KEYS.CARD_SELECT,
  [AUDIO_CUES.SUMMON_CONFIRM]: AUDIO_KEYS.SUMMON_CONFIRM,
  [AUDIO_CUES.MAGIC_CAST]: AUDIO_KEYS.MAGIC_CAST,
  [AUDIO_CUES.ATTACK_HIT]: AUDIO_KEYS.HIT,
  [AUDIO_CUES.ENEMY_KO]: AUDIO_KEYS.KO,
  [AUDIO_CUES.STAGE_CLEAR]: AUDIO_KEYS.STAGE_CLEAR,
  [AUDIO_CUES.GAME_OVER]: AUDIO_KEYS.FAILURE,
});

const DEFAULT_VOLUME_BY_CUE = Object.freeze({
  [AUDIO_CUES.UI_CLICK]: 0.45,
  [AUDIO_CUES.CARD_SELECT]: 0.5,
  [AUDIO_CUES.SUMMON_CONFIRM]: 0.7,
  [AUDIO_CUES.MAGIC_CAST]: 0.74,
  [AUDIO_CUES.ATTACK_HIT]: 0.38,
  [AUDIO_CUES.ENEMY_KO]: 0.58,
  [AUDIO_CUES.STAGE_CLEAR]: 0.68,
  [AUDIO_CUES.GAME_OVER]: 0.64,
});

const owners = new WeakMap();
const voices = new Set();
let muted = false, volume = 1, unfocused = false;
const hidden = () => Boolean(globalThis.document?.hidden);
export function stopAllEffects() { for (const voice of [...voices]) voice.release(); }
export function setEffectsMuted(value) { muted = Boolean(value); if (muted) stopAllEffects(); }
export function setEffectsVolume(value) { if (!Number.isFinite(value)) return; volume = Math.max(0, Math.min(1, value)); if (!volume) stopAllEffects(); else for (const voice of voices) voice.sound.setVolume?.(voice.baseVolume * volume); }
export function effectsSnapshot() { return { voices: voices.size, muted, volume, suspended: unfocused || hidden() }; }
export function beginAudioScene(scene) {
  const previous = owners.get(scene);
  previous?.dispose();
  previous?.unbind?.();
  const owner = { stopped: false, paused: false, dispose() { this.stopped = true; for (const voice of [...voices]) if (voice.owner === this) voice.release(); } };
  owners.set(scene, owner);
  const pause = () => { owner.paused = true; for (const voice of [...voices]) if (voice.owner === owner) voice.release(); };
  const resume = () => { owner.paused = false; };
  const dispose = () => { owner.dispose(); owner.unbind(); };
  const hooks = [['shutdown', dispose], ['destroy', dispose], ['pause', pause], ['sleep', pause], ['resume', resume], ['wake', resume]];
  owner.unbind = () => { for (const [event, fn] of hooks) scene.events?.off?.(event, fn); };
  for (const [event, fn] of hooks) scene.events?.on?.(event, fn);
  return owner;
}
if (globalThis.window?.addEventListener) {
  window.addEventListener('blur', () => { unfocused = true; stopAllEffects(); });
  window.addEventListener('focus', () => { unfocused = false; });
  document.addEventListener('visibilitychange', () => { if (hidden()) stopAllEffects(); });
}
export function playAudioCue(scene, cue, options = {}) {
  const key = CUE_TO_AUDIO_KEY[cue];
  if (!key || !scene?.sound?.add || scene.sound.locked || scene.sound.mute || scene.sound.volume === 0 || muted || volume === 0 || unfocused || hidden() || voices.size >= 6) return false;
  const owner = owners.get(scene) ?? beginAudioScene(scene);
  if (owner.stopped || owner.paused) return false;
  if (scene.cache?.audio?.exists && !scene.cache.audio.exists(key)) return false;
  const requested = options.volume ?? DEFAULT_VOLUME_BY_CUE[cue] ?? 0.5;
  const baseVolume = Number.isFinite(requested) ? Math.max(0, Math.min(1, requested)) : 0;
  if (!baseVolume) return false;
  let sound;
  try { sound = scene.sound.add(key); } catch { return false; }
  if (!sound) return false;
  let timer, released = false;
  const voice = { sound, owner, baseVolume, release() {
    if (released) return;
    released = true; clearTimeout(timer); voices.delete(voice);
    sound.off?.('complete', voice.release); sound.off?.('destroy', voice.release); sound.off?.('error', voice.release);
    sound.stop?.(); sound.destroy?.();
  } };
  voices.add(voice);
  sound.once?.('complete', voice.release); sound.once?.('destroy', voice.release); sound.once?.('error', voice.release);
  try {
    if (sound.play({ volume: baseVolume * volume }) !== true) { voice.release(); return false; }
  } catch { voice.release(); return false; }
  if (!released) timer = setTimeout(voice.release, 2500);
  return true;
}
