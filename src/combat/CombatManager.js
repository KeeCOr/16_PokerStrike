import { ROLE } from '../units/UnitData.js';
import { CELL_SIZE } from '../grid/Grid.js';
import { VFX_TEXTURES } from '../assets/art/AssetKeys.js';

// Projectile color by unit role
const PROJ_COLOR = {
  [ROLE.AREA]:          0xff6622,
  [ROLE.SNIPER]:        0xccff44,
  [ROLE.SUPPORT_SLOW]:  0x44ddff,
  earth:                0xaaaaff, // ???띿꽦 (C suit)
  [ROLE.ATTACK]:        0xffffff,
  [ROLE.SUPPORT_SPEED]: 0x44ff88,
};
const PROJ_SPEED = 380; // px/sec
const DIAGONAL_PROJECTILE_ROTATION_OFFSET = -Math.PI / 4;

function getProjectileRotation(from, to, vfx) {
  return Math.atan2(to.y - from.y, to.x - from.x) + (vfx?.projectileRotationOffset ?? 0);
}

export const COMBAT_VFX_STYLE = {
  MAX_IMPACT_SIZE: 38,
  IMPACT_EXPAND_SCALE: 1.14,
  MAX_ACTIVE_PROJECTILES: 96,
};

export const ROLE_VFX = {
  [ROLE.AREA]: {
    projectile: VFX_TEXTURES.FIRE_PROJECTILE,
    impact: VFX_TEXTURES.FIRE_IMPACT,
    projectileSize: 30,
    projectileRotationOffset: DIAGONAL_PROJECTILE_ROTATION_OFFSET,
    impactSize: 34,
  },
  [ROLE.SUPPORT_SLOW]: {
    projectile: VFX_TEXTURES.ICE_PROJECTILE,
    impact: VFX_TEXTURES.ICE_IMPACT,
    projectileSize: 30,
    projectileRotationOffset: DIAGONAL_PROJECTILE_ROTATION_OFFSET,
    impactSize: 34,
  },
  [ROLE.ATTACK]: {
    projectile: VFX_TEXTURES.CLUB_PROJECTILE,
    impact: VFX_TEXTURES.ARMOR_BREAK_IMPACT,
    projectileSize: 28,
    projectileRotationOffset: DIAGONAL_PROJECTILE_ROTATION_OFFSET,
    impactSize: 32,
  },
  [ROLE.SNIPER]: {
    projectile: VFX_TEXTURES.SPADE_PROJECTILE,
    impact: VFX_TEXTURES.PIERCE_IMPACT,
    projectileSize: 34,
    projectileRotationOffset: DIAGONAL_PROJECTILE_ROTATION_OFFSET,
    impactSize: 32,
  },
  [ROLE.SUPPORT_SPEED]: {
    projectile: VFX_TEXTURES.HIT_SPARK,
    impact: VFX_TEXTURES.AURA_RING,
    projectileSize: 26,
    projectileRotationOffset: DIAGONAL_PROJECTILE_ROTATION_OFFSET,
    impactSize: 36,
  },
};

export default class CombatManager {
  constructor(scene) {
    this.scene = scene;
    this.projectiles = [];
    this._rewardAccum = 0;
  }

  update(time, delta) {
    const units   = this.scene.unitManager.units;
    const enemies = this.scene.enemyManager.getAll();

    // Move active projectiles
    const dtSec = delta / 1000;
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      const dx = p.tx - p.x;
      const dy = p.ty - p.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const move = PROJ_SPEED * dtSec;
      if (dist <= move) {
        this._spawnImpact(p.tx, p.ty, p.role);
        p.sprite.destroy();
        this.projectiles.splice(i, 1);
      } else {
        p.x += (dx / dist) * move;
        p.y += (dy / dist) * move;
        p.sprite.setPosition(p.x, p.y);
        if (p.sprite.setRotation) p.sprite.setRotation(getProjectileRotation({ x: p.x, y: p.y }, { x: p.tx, y: p.ty }, ROLE_VFX[p.role]));
      }
    }

    // Units attack enemies
    for (const unit of units) {
      if (unit.frozen) continue;
      unit.atkCooldown -= delta;
      if (unit.atkCooldown > 0) continue;

      const unitPos   = this.scene.grid.cellToWorld(unit.col, unit.row);
      const rangeInPx = unit.stats.range * CELL_SIZE;
      const s         = unit.stats;
      const role      = s.role;

      const canHitAerial = role === ROLE.SNIPER || role === ROLE.AREA;
      const inRange = enemies.filter(e => {
        if (e.isAerial && !canHitAerial) return false;
        const dx = e.x - unitPos.x;
        const dy = e.y - unitPos.y;
        return Math.sqrt(dx * dx + dy * dy) <= rangeInPx;
      });

      if (inRange.length === 0) continue;

      inRange.sort((a, b) => b.row - a.row);
      const target = inRange[0];

      // ?? ?뚮윭?? ?ㅼ쨷 ?源?怨듦꺽 ??
      if (s.multiTarget > 1) {
        const targets = inRange.slice(0, s.multiTarget);
        for (const t of targets) {
          this._spawnProjectile(unitPos, { x: t.x, y: t.y }, role);
          this._applyAttack(unit, t, enemies);
        }
      // ?? ?ъ뭅?몃뱶: 吏곸꽑 愿??怨듦꺽 ??
      } else if (s.piercing) {
        const dx0 = target.x - unitPos.x;
        const dy0 = target.y - unitPos.y;
        const len = Math.sqrt(dx0 * dx0 + dy0 * dy0) || 1;
        const nx = dx0 / len;
        const ny = dy0 / len;
        const pierceCells = rangeInPx + CELL_SIZE;
        const pierceTargets = inRange.filter(e => {
          const dx = e.x - unitPos.x;
          const dy = e.y - unitPos.y;
          const dot = dx * nx + dy * ny;
          if (dot <= 0) return false;
          const perp = Math.abs(dx * ny - dy * nx);
          return perp <= CELL_SIZE * 0.55 && dot <= pierceCells;
        });
        for (const t of pierceTargets) {
          this._applyAttack(unit, t, enemies);
        }
        this._spawnProjectile(unitPos, { x: target.x, y: target.y }, role);
      // ?? 湲곕낯 ?⑥씪 怨듦꺽 ??
      } else {
        this._spawnProjectile(unitPos, { x: target.x, y: target.y }, role);
        this._applyAttack(unit, target, enemies);
      }

      unit.atkCooldown = Math.floor(1000 / unit.stats.atkSpeed);
    }

    // ?? ?ㅽ듃?덉씠?명뵆?ъ떆: 二쇨린 踰꾪봽 ?ㅻ씪 ??
    for (const unit of units) {
      if (!unit.stats.auraInterval) continue;
      if (unit.nextAuraTick === undefined) unit.nextAuraTick = time + unit.stats.auraInterval;
      if (time < unit.nextAuraTick) continue;
      unit.nextAuraTick = time + unit.stats.auraInterval;

      const pos = this.scene.grid.cellToWorld(unit.col, unit.row);
      const radiusPx = unit.stats.auraRadius * CELL_SIZE;
      const buffMult = 1 + unit.stats.auraBuff;

      for (const u of units) {
        if (u === unit) continue;
        if (u.suit !== unit.suit) continue;
        const uPos = this.scene.grid.cellToWorld(u.col, u.row);
        const dx = uPos.x - pos.x;
        const dy = uPos.y - pos.y;
        if (Math.sqrt(dx * dx + dy * dy) > radiusPx) continue;
        u.stats.atkSpeed = +(u.stats.atkSpeed * buffMult).toFixed(3);
        if (typeof u.showStatusText === 'function') {
          u.showStatusText('강화', unit.stats.auraDuration, 0xffee44);
        }
        this.scene.time.delayedCall(unit.stats.auraDuration, () => {
          u.stats.atkSpeed = +(u.stats.atkSpeed / buffMult).toFixed(3);
        });
      }
      // ?ㅻ씪 諛쒕룞 ?쒓컖 ?④낵
      const gfx = this.scene.add.circle(pos.x, pos.y, radiusPx, 0xffee44, 0.18).setDepth(5);
      const auraKey = VFX_TEXTURES.AURA_RING;
      if (this.scene.textures?.exists?.(auraKey) && this.scene.add.image) {
        gfx.destroy();
        const aura = this.scene.add.image(pos.x, pos.y, auraKey)
          .setDepth(5)
          .setAlpha(0.72)
          .setDisplaySize(radiusPx * 2, radiusPx * 2);
        this.scene.tweens.add({
          targets: aura, alpha: 0, scaleX: 1.35, scaleY: 1.35,
          duration: 700, ease: 'Quad.easeOut',
          onComplete: () => aura.destroy(),
        });
      } else {
        this.scene.tweens.add({
          targets: gfx, alpha: 0, scaleX: 1.4, scaleY: 1.4,
          duration: 600, ease: 'Quad.easeOut',
          onComplete: () => gfx.destroy(),
        });
      }
    }

    // Freezer enemies: no longer freeze towers (removed mechanic)
  }

  _applyAttack(unit, target, enemies) {
    const s    = unit.stats;
    const role = s.role;

    if (role === ROLE.AREA) {
      // 遺? ?뺣쪧濡??ㅽ뵆?섏떆, ?꾨땲硫??⑥씪
      if (s.splashChance > 0 && Math.random() < s.splashChance) {
        const areaInPx = s.areaRadius * CELL_SIZE;
        for (const e of [...enemies]) {
          const dx = e.x - target.x;
          const dy = e.y - target.y;
          if (Math.sqrt(dx * dx + dy * dy) <= areaInPx) {
            const dead = this._dealDamage(unit, e, s.atk);
            if (dead) this._onEnemyDied(e);
          }
        }
      } else {
        const dead = this._dealDamage(unit, target, s.atk);
        if (dead) this._onEnemyDied(target);
      }

    } else if (role === ROLE.SUPPORT_SLOW) {
      // 臾? ?誘몄? ???뺣쪧 ?щ줈??(?깃툒???곕씪 踰붿쐞, slowImmune ???쒖쇅)
      const dead = this._dealDamage(unit, target, s.atk);
      if (dead) { this._onEnemyDied(target); return; }
      if (s.slowChance > 0 && Math.random() < s.slowChance) {
        if (s.slowRadius > 0) {
          const radiusPx = s.slowRadius * CELL_SIZE;
          for (const e of enemies) {
            if (e.slowImmune) continue;
            const dx = e.x - target.x;
            const dy = e.y - target.y;
            if (Math.sqrt(dx * dx + dy * dy) <= radiusPx) {
              if (typeof e.applySlow === 'function') {
                e.applySlow(s.slowAmount, s.slowDuration);
                this._emitAttackFeedback(unit, e, 0, 'status', 'slow');
              }
            }
          }
        } else if (!target.slowImmune) {
          if (typeof target.applySlow === 'function') {
            target.applySlow(s.slowAmount, s.slowDuration);
            this._emitAttackFeedback(unit, target, 0, 'status', 'slow');
          }
        }
      }

    } else if (s.stunChance > 0) {
      // ??C?띿꽦): ?誘몄? ???뺣쪧 ?ㅽ꽩 (?깃툒???곕씪 踰붿쐞쨌吏??
      if (s.armorBreakAmount > 0 && typeof target.applyArmorBreak === 'function') {
        target.applyArmorBreak(s.armorBreakAmount, s.armorBreakDuration);
      }
      const dead = this._dealDamage(unit, target, s.atk);
      if (dead) { this._onEnemyDied(target); return; }
      if (s.stunChance > 0 && Math.random() < s.stunChance) {
        if (s.stunRadius > 0) {
          const radiusPx = s.stunRadius * CELL_SIZE;
          for (const e of enemies) {
            const dx = e.x - target.x;
            const dy = e.y - target.y;
            if (Math.sqrt(dx * dx + dy * dy) <= radiusPx) {
              e.applyFreeze(s.stunDuration);
                this._emitAttackFeedback(unit, e, 0, 'status', 'stun');
            }
          }
        } else {
          target.applyFreeze(s.stunDuration);
          this._emitAttackFeedback(unit, target, 0, 'status', 'stun');
        }
      }

    } else if (role === ROLE.SNIPER) {
      // 諛붾엺: 湲곕낯 ?誘몄? + ??理쒕?HP% 異붽? ?誘몄? (諛⑹뼱??愿?? ?⑥씪)
      const bonusDmg = s.hpPctDamage > 0 ? Math.floor(target.maxHp * s.hpPctDamage) : 0;
      const dead = this._dealDamage(unit, target, s.atk + bonusDmg);
      if (dead) this._onEnemyDied(target);

    } else {
      // 湲곕낯 ?⑥씪 怨듦꺽
      const dead = this._dealDamage(unit, target, s.atk);
      if (dead) this._onEnemyDied(target);
    }
  }

  _dealDamage(unit, target, damage) {
    const beforeHp = target.hp;
    const beforeShield = target.shield;
    const dead = target.takeDamage(damage);
    const hpDamage = Number.isFinite(beforeHp) && Number.isFinite(target.hp) ? Math.max(0, beforeHp - target.hp) : 0;
    const shieldAbsorbed = Number.isFinite(beforeShield) && Number.isFinite(target.shield) ? Math.max(0, beforeShield - target.shield) : 0;
    if (hpDamage > 0 || shieldAbsorbed > 0) this._emitAttackFeedback(unit, target, hpDamage, hpDamage > 0 && dead ? 'kill' : hpDamage > 0 ? 'damage' : 'shield', null, shieldAbsorbed);
    return dead;
  }

  _emitAttackFeedback(unit, target, damage, kind = 'damage', status = null, shieldAbsorbed = 0) {
    this.scene.events?.emit?.('attack-feedback', {
      kind,
      status,
      damage,
      shieldAbsorbed,
      role: unit?.stats?.role,
      suit: unit?.suit,
      enemyType: target?.type,
      x: target?.x,
      y: target?.y,
    });
  }
  _spawnProjectile(from, to, role) {
    while (this.projectiles.length >= COMBAT_VFX_STYLE.MAX_ACTIVE_PROJECTILES) {
      const oldest = this.projectiles.shift();
      oldest?.sprite?.destroy?.();
    }
    const color = PROJ_COLOR[role] ?? 0xffffff;
    const size  = role === ROLE.SNIPER ? 5 : role === ROLE.AREA ? 6 : 4;
    const vfx = ROLE_VFX[role];
    let sprite;
    if (vfx?.projectile && this.scene.textures?.exists?.(vfx.projectile) && this.scene.add.image) {
      sprite = this.scene.add.image(from.x, from.y, vfx.projectile)
        .setDepth(6)
        .setDisplaySize(vfx.projectileSize, vfx.projectileSize);
      sprite.setRotation(getProjectileRotation(from, to, vfx));
    } else {
      sprite = this.scene.add.circle(from.x, from.y, size, color).setDepth(6);
    }
    this.projectiles.push({ x: from.x, y: from.y, tx: to.x, ty: to.y, role, sprite });
  }

  _spawnImpact(x, y, role) {
    const vfx = ROLE_VFX[role];
    if (!vfx?.impact || !this.scene.textures?.exists?.(vfx.impact) || !this.scene.add.image) return;
    const impact = this.scene.add.image(x, y, vfx.impact)
      .setDepth(7)
      .setAlpha(0.92)
      .setDisplaySize(vfx.impactSize, vfx.impactSize);
    const targetScaleX = (Number.isFinite(impact.scaleX) ? impact.scaleX : 1) * COMBAT_VFX_STYLE.IMPACT_EXPAND_SCALE;
    const targetScaleY = (Number.isFinite(impact.scaleY) ? impact.scaleY : targetScaleX) * COMBAT_VFX_STYLE.IMPACT_EXPAND_SCALE;
    this.scene.tweens.add({
      targets: impact,
      alpha: 0,
      scaleX: targetScaleX,
      scaleY: targetScaleY,
      duration: 260,
      ease: 'Quad.easeOut',
      onComplete: () => impact.destroy(),
    });
  }

  _onEnemyDied(enemy) {
    if (this.scene.economyManager) {
      this._rewardAccum += enemy.reward;
      const toAdd = Math.floor(this._rewardAccum);
      if (toAdd > 0) {
        this.scene.economyManager.addGold(toAdd);
        this._rewardAccum -= toAdd;
      }
      this.scene.events?.emit?.('battle-feedback', {
        type: 'kill',
        enemyType: enemy.type,
        reward: enemy.reward,
        goldAdded: toAdd,
      });
    }
    // ??? ?뺣쪧濡??뱀닔 ?ы솕(?? ?쒕엻
    if (Math.random() < 0.06) {
      this.scene.gems = (this.scene.gems ?? 0) + 1;
      this.scene.registry.set('gems', this.scene.gems);
    }
    this.scene.enemyManager.removeEnemy(enemy);
    if (enemy.type === 'splitter') {
      this.scene.enemyManager.spawnEnemy('basic', enemy.col, enemy.row);
      this.scene.enemyManager.spawnEnemy('basic', enemy.col, enemy.row);
    }
  }
}







