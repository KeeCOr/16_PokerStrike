import './vendor/game-metrics.js';

export const metrics=globalThis.GameMetrics.createGameMetrics({
  gameId:'game-16',buildId:'0.4.3-metrics3',environment:'playtest',actorType:'human',
  eventSchemas:{
    run_ended:{base_hp:'number',wave:'number'},
    summon_committed:{rank:'number',suit:'string',cost:'number',bonus_gold:'number',gold_before:'number',gold_after:'number',placed:'boolean',phase_id:'string',stage_id:'string'},
    magic_committed:{rank:'number',suit:'string',burned_cards:'number',phase_id:'string',stage_id:'string'},
    replacement_committed:{slot:'number',cost:'number',gold_before:'number',gold_after:'number',drew_card:'boolean',phase_id:'string',stage_id:'string'}
  }
});

export function recordPokerAction(scene,name,params){
  const runId=scene.stageManager?.metricsActive?scene.stageManager.metricsRunId:null;
  return metrics.record(name,{...params,phase_id:runId?'stage':'preparation',stage_id:`stage_${scene.stageManager?.stageIndex??scene.startStageIndex??0}`},{runId:runId||null,screenId:'battle'});
}
export function endStageMetrics(scene,outcome){
  const runId=scene.stageManager?.metricsRunId;
  if(!runId||!scene.stageManager.metricsActive)return null;
  const event=metrics.endRun(outcome,{base_hp:scene.baseHp,wave:scene.registry.get('wave')??1},{runId,screenId:'result'});
  scene.stageManager.metricsActive=false;
  return event;
}
