import speechTail from '../assets/ui/tutorial-speech-tail.svg?url';
const MESSAGES = {
 summon: ['첫 소환', '카드 5장의 족보를 확인한 뒤 소환을 눌러 보세요. 높은 족보가 더 강한 타워를 만듭니다.'],
 replace: ['카드 한 장 교체', '교체를 누르고 바꿀 카드를 골라 보세요. 교체 비용은 오르지만 다음 소환 비용은 할인됩니다.'],
 magic: ['첫 마법', '마법을 눌러 보세요. 내 카드 3장과 공용 카드 2장으로 족보를 판정하고 사용한 패는 소각됩니다.'],
 wait: ['자원과 손패 확인', '지금 가능한 행동을 살펴보세요. 필요한 카드와 골드가 준비되면 다음 목표를 알려 드릴게요.'],
 done: ['안내 완료', '소환·교체·마법을 직접 사용했어요. 이제 패와 자원을 보며 다음 행동을 결정하세요.'],
};

// DOM dock reserves its own space: it never intercepts board or card input.
export function createMageSpeech({ onStart, onReplay, onTarget, refreshScale }) {
  const style = document.createElement('style');
  style.textContent = `.mage-guide{flex:none;z-index:40;background:#142237;color:#fff2cf;border-top:2px solid #9b7b3f;padding:8px 12px;font:15px/1.4 sans-serif;max-height:40vh;overflow:auto}.mage-guide-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.mage-guide strong{color:#ffe3a0}.mage-guide p{position:relative;max-width:760px;margin:10px 0 5px;border:1px solid #c9a76b;background:#201a2b;border-radius:8px;padding:8px 10px}.mage-guide-tail{width:24px;height:18px;display:block;margin-bottom:-13px;margin-left:30px;transform:rotate(180deg);position:relative;z-index:1}.mage-guide button{font:inherit;color:#fff2cf;background:#263b53;border:1px solid #9b7b3f;border-radius:5px;padding:5px 10px;min-height:34px;cursor:pointer}.mage-guide button:focus-visible{outline:3px solid #65d9ff;outline-offset:2px}.mage-guide button:hover{background:#3c526c}.mage-guide [hidden]{display:none}`;
  document.head.append(style);
  const root = document.createElement('section');
  root.className = 'mage-guide';root.setAttribute('aria-label','카드 마법사 안내');
  const head = document.createElement('div');head.className='mage-guide-head';
  const badge = document.createElement('strong');badge.textContent='♠ 카드 마법사';
  const goal = document.createElement('span');goal.setAttribute('aria-live','polite');
  const body = document.createElement('p');
  const tail = document.createElement('img');tail.src=speechTail;tail.alt='';tail.className='mage-guide-tail';
  const controls = document.createElement('div');controls.className='mage-guide-head';
  const makeButton=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;return b;};
  let started=false, hidden=false, collapsed=false, lastStep;
  const start=()=>{if(!started){started=true;onStart();}};
  const resize=()=>requestAnimationFrame(refreshScale);
  const collapse=makeButton('접기',()=>{collapsed=!collapsed;body.hidden=collapsed;tail.hidden=collapsed;collapse.textContent=collapsed?'펼치기':'접기';collapse.setAttribute('aria-expanded',String(!collapsed));resize();});
  collapse.setAttribute('aria-expanded','true');
  const skip=makeButton('건너뛰기',()=>{start();hidden=true;body.hidden=true;tail.hidden=true;collapse.hidden=true;skip.hidden=true;begin.hidden=true;goal.textContent='안내를 건너뛰었어요';onTarget(null);resize();});
  const replay=makeButton('도움말 다시 보기',()=>{start();hidden=false;collapsed=false;body.hidden=false;tail.hidden=false;collapse.hidden=false;skip.hidden=false;begin.hidden=true;collapse.textContent='접기';collapse.setAttribute('aria-expanded','true');lastStep=null;onReplay();resize();});
  const begin=makeButton('손패 확인 · 시작',()=>{start();begin.hidden=true;lastStep=null;onReplay();resize();});
  head.append(badge,goal);controls.append(begin,collapse,skip,replay);root.append(head,tail,body,controls);document.body.append(root);
  goal.textContent='먼저 손패를 살펴보세요';body.textContent='저는 카드 마법사예요. 아래 카드 5장을 확인하세요. 시작하면 실제 행동에 맞춰 한 가지씩 안내할게요.';
  resize();
  return {
    update(step){if(hidden||!started||lastStep===step)return;lastStep=step;const [title,text]=MESSAGES[step];goal.textContent=`목표: ${title}`;body.textContent=text;onTarget(step);resize();},
    destroy(){onTarget(null);root.remove();style.remove();resize();},
  };
}
