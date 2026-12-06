export function getAttackFeedback(payload = {}) {
  const damage = Number.isFinite(payload.damage) ? Math.max(0, Math.round(payload.damage)) : 0;
  const shield = Number.isFinite(payload.shieldAbsorbed) ? Math.max(0, Math.round(payload.shieldAbsorbed)) : 0;
  if (payload.kind === 'status' && payload.status) return { label: ({slow:'SLOW',stun:'STUN'})[payload.status] || String(payload.status).toUpperCase(), cue: null };
  if (!damage && !shield) return null;
  const label = damage ? `${payload.kind === 'kill' ? 'KO ' : ''}-${damage}${shield ? ` · 방패 ${shield}` : ''}` : `방패 ${shield}`;
  return { label, cue: damage ? payload.kind === 'kill' ? 'enemy-ko' : 'attack-hit' : null };
}
