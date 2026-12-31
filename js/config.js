/** 全游戏配表：结构逻辑在此；可调数值来自 data/数值表.xlsx → balance-data.js */

import { BALANCE } from './balance-data.js?v=balance1';

const G = BALANCE.global || {};

export const GRID_W = G.GRID_W ?? 10;
export const GRID_H = G.GRID_H ?? 10;
export const TOTAL_WAVES = G.TOTAL_WAVES ?? 30;
export const SELF_HP_MAX = G.SELF_HP_MAX ?? 40;
export const BALL_FLIGHT_TIME = G.BALL_FLIGHT_TIME ?? 5;
export const BALL_SPEED = G.BALL_SPEED ?? 340;
export const HIT_COOLDOWN = G.HIT_COOLDOWN ?? 0.28;

/** 全局兜底（表里已按挡板配置；这里仅作缺字段默认） */
export const HIT_BALANCE = {
  diminishFullHits: 0,
  diminishFalloff: 0,
  ghostAfterHits: 0,
  ghostDuration: 0,
};

/** 读挡板命中平衡（每块挡板自己的有效次数 / 虚化） */
export function hitBalanceOf(baffle) {
  return {
    diminishFullHits: baffle.diminishFullHits ?? HIT_BALANCE.diminishFullHits,
    diminishFalloff: baffle.diminishFalloff ?? HIT_BALANCE.diminishFalloff,
    ghostAfterHits: baffle.ghostAfterHits ?? HIT_BALANCE.ghostAfterHits,
    ghostDuration: baffle.ghostDuration ?? HIT_BALANCE.ghostDuration,
  };
}

export function hitRewardWeight(baffle, hitIndex) {
  const bal = hitBalanceOf(baffle);
  if (bal.diminishFullHits <= 0 || bal.diminishFalloff <= 0) return 1;
  if (hitIndex <= bal.diminishFullHits) return 1;
  return Math.pow(bal.diminishFalloff, hitIndex - bal.diminishFullHits);
}

export const BAFFLES = { ...(BALANCE.baffles || {}) };
export const UNITS = { ...(BALANCE.units || {}) };
export const ENEMY_UNITS = { ...(BALANCE.enemies || {}) };
export const ROGUE_WEIGHTS = { ...(BALANCE.rogueWeights || {}) };

/**
 * 成长叠层：系数读对应挡板行（与兵种 id 相同）
 * scaleAtkMul / scaleAtkInterval 为 0 表示升级不加攻速、不加倍率
 */
export function scaleStats(def, stacks) {
  const s = Math.max(1, stacks);
  const grow = s - 1;
  const b = BAFFLES[def.id] || {};

  const atkGrow = b.atkGrow ?? 0.35;
  const defGrow = b.defGrow ?? 0.25;
  const hpGrow = b.hpGrow ?? 0.4;
  const moveGrow = b.moveSpeedGrow ?? 2;
  const rangeMelee = b.atkRangeMeleeGrow ?? 1;
  const rangeRanged = b.atkRangeRangedGrow ?? 3;
  const aoeGrow = b.aoeGrow ?? 4;
  const mulGrow = b.scaleAtkMul ?? 0;
  const ivShrink = b.scaleAtkInterval ?? 0;

  // 体型不随叠层变大；碰撞体始终用兵种基础 hitbox
  const hb = def.hitbox.kind === 'circle'
    ? { kind: 'circle', r: def.hitbox.r }
    : { kind: 'rect', w: def.hitbox.w, h: def.hitbox.h };

  let atkInterval = def.atkInterval;
  if (ivShrink > 0) {
    atkInterval = Math.max(0.28, def.atkInterval - grow * ivShrink);
  }

  return {
    atk: def.atk + grow * Math.max(1, Math.round(def.atk * atkGrow)),
    def: def.def + grow * Math.max(0, Math.round(def.def * defGrow)),
    hp: def.hp + grow * Math.max(3, Math.round(def.hp * hpGrow)),
    moveSpeed: def.moveSpeed + grow * moveGrow,
    atkInterval,
    atkRange: def.atkRange + (def.role === 'ranged' || def.role === 'aoe' ? grow * rangeRanged : grow * rangeMelee),
    atkMul: Number((def.atkMul + grow * mulGrow).toFixed(2)),
    aoe: def.aoe > 0 ? def.aoe + grow * aoeGrow : 0,
    aoeMul: def.aoeMul,
    hitbox: hb,
  };
}

/** Boss 波：波号 → bossId（棋盘灾害 + 对冲 Boss 单位） */
export const BOSS_WAVES = {
  10: 'medusa',
  20: 'slime',
  30: 'dragon',
};

export const BOSS_META = {
  medusa: {
    id: 'medusa',
    name: '美杜莎',
    enemyId: 'medusa',
    tip: 'Boss·美杜莎：挡板被石化，首次触碰只解咒不生效',
  },
  slime: {
    id: 'slime',
    name: '史莱姆之王',
    enemyId: 'slimeking',
    tip: 'Boss·史莱姆之王：3块粘液会反弹并减速，不可移动',
  },
  dragon: {
    id: 'dragon',
    name: '火龙',
    enemyId: 'firedragon',
    tip: 'Boss·火龙：岩浆灼伤当前生命（不改上限），上场结算，可吸血抬回',
  },
};

function buildWave(wave) {
  const t = (wave - 1) / (TOTAL_WAVES - 1);
  let enemyHp = Math.round(12 + t * 55);
  const gruntCount = Math.min(10, 3 + Math.floor(wave / 3));
  const bruteCount = wave < 4 ? 0 : Math.min(6, Math.floor((wave - 2) / 3));
  const eliteCount = wave < 10 ? 0 : Math.min(3, Math.floor((wave - 8) / 5));
  const skeletonCount = wave < 5 ? 0 : Math.min(5, Math.floor((wave - 3) / 3));
  const fishmanCount = wave < 8 ? 0 : Math.min(4, Math.floor((wave - 6) / 4));
  const scale = 1 + (wave - 1) * 0.08;
  const bossKey = BOSS_WAVES[wave] || null;
  const boss = bossKey ? BOSS_META[bossKey] : null;
  const enemies = [];
  if (boss) {
    enemyHp = Math.round(enemyHp * 1.35 + 20);
    enemies.push({ id: boss.enemyId, count: 1, scale: scale * 1.15 });
    enemies.push({ id: 'grunt', count: Math.max(2, Math.floor(gruntCount * 0.5)), scale });
    if (skeletonCount > 0) {
      enemies.push({ id: 'skeleton', count: Math.max(1, Math.floor(skeletonCount * 0.6)), scale });
    }
    if (fishmanCount > 0) {
      enemies.push({ id: 'fishman', count: Math.max(1, Math.floor(fishmanCount * 0.6)), scale });
    }
    if (bruteCount > 0) enemies.push({ id: 'brute', count: Math.max(1, Math.floor(bruteCount * 0.5)), scale });
  } else {
    // 有骷髅/小鱼时略减爪兵，避免同波过挤
    const gruntN = Math.max(
      2,
      gruntCount - Math.floor(skeletonCount * 0.5) - Math.floor(fishmanCount * 0.5),
    );
    enemies.push({ id: 'grunt', count: gruntN, scale });
    if (skeletonCount > 0) enemies.push({ id: 'skeleton', count: skeletonCount, scale });
    if (fishmanCount > 0) enemies.push({ id: 'fishman', count: fishmanCount, scale });
    if (bruteCount > 0) enemies.push({ id: 'brute', count: bruteCount, scale });
    if (eliteCount > 0) enemies.push({ id: 'elite', count: eliteCount, scale });
  }
  return { wave, enemyHp, enemies, boss: bossKey };
}

function waveFromBalance(row) {
  return {
    wave: row.wave,
    enemyHp: row.enemyHp,
    enemies: Array.isArray(row.enemies) ? row.enemies : [],
    boss: row.boss || null,
  };
}

export const WAVE_TABLE = Array.isArray(BALANCE.waves) && BALANCE.waves.length
  ? BALANCE.waves.map(waveFromBalance)
  : Array.from({ length: TOTAL_WAVES }, (_, i) => buildWave(i + 1));

export function waveBossMeta(wave) {
  const row = WAVE_TABLE[wave - 1];
  const key = row?.boss || BOSS_WAVES[wave];
  return key ? BOSS_META[key] : null;
}

/** 解析全局表 INITIAL_BAFFLES：id@x,y,rot|id@x,y,rot */
export function parseInitialBaffles(text) {
  const raw = String(text || '').trim();
  if (!raw) {
    return [
      { x: 3, y: 3, id: 'warrior', rot: 0 },
      { x: 6, y: 6, id: 'mage', rot: 0 },
    ];
  }
  const list = [];
  for (const part of raw.split('|')) {
    const s = part.trim();
    if (!s || s.startsWith('#')) continue;
    const [idPart, posPart] = s.split('@');
    if (!idPart || !posPart) continue;
    const id = idPart.trim();
    const [xs, ys, rs] = posPart.split(',').map((t) => t.trim());
    const x = Number(xs);
    const y = Number(ys);
    const rot = Number(rs || 0);
    if (!id || Number.isNaN(x) || Number.isNaN(y)) continue;
    list.push({ id, x, y, rot: ((rot % 4) + 4) % 4 });
  }
  return list.length
    ? list
    : [
        { x: 3, y: 3, id: 'warrior', rot: 0 },
        { x: 6, y: 6, id: 'mage', rot: 0 },
      ];
}

export const INITIAL_BAFFLES = parseInitialBaffles(G.INITIAL_BAFFLES);
export const INITIAL_BAFFLES_UNDEAD = parseInitialBaffles(
  G.INITIAL_BAFFLES_UNDEAD || 'lich@2,2,0|undead_summon@6,5,0',
);
export const INITIAL_BAFFLES_BEAST = parseInitialBaffles(
  G.INITIAL_BAFFLES_BEAST || 'chimera@3,4,0|plus_one@0,6,0',
);

export const ROGUE_POOL = Object.keys(BAFFLES);

/**
 * 波间三选一
 * @param {number} count
 * @param {Set<string>|string[]} [ownedIds] 场上已有挡板 typeId（uniqueOnce 的不再出现）
 */
/** 描述含「本局永久生效」则用本局命中，否则用本波命中（波间清零） */
export function enhanceHitsArePermanent(baffle) {
  return String(baffle?.desc || '').includes('本局永久生效');
}

/**
 * 剑圣挡板强化结算
 * @param {number} waveHits 本波命中
 * @param {number} runHits 本局命中
 * @param {Set<string>|string[]} enhanceIds
 */
export function bladeEnhanceStats(waveHits, runHits, enhanceIds) {
  // 兼容旧调用：bladeEnhanceStats(hits, ids)
  if (enhanceIds == null && (Array.isArray(runHits) || runHits instanceof Set || typeof runHits === 'object')) {
    enhanceIds = runHits;
    runHits = waveHits;
  }
  const owned = enhanceIds instanceof Set ? enhanceIds : new Set(enhanceIds || []);
  let atk = 0;
  let hp = 0;
  let lifeSteal = 0;
  let dodge = 0;
  let crit = 0;
  for (const id of owned) {
    const b = BAFFLES[id];
    if (!b || b.hitMode !== 'enhance') continue;
    const hits = Math.max(0, enhanceHitsArePermanent(b) ? (runHits || 0) : (waveHits || 0));
    const every = Math.max(1, b.diminishFullHits || 1);
    const amt = b.toyValue || 0;
    const times = Math.floor(hits / every);
    if (times <= 0 || amt === 0) continue;
    const add = times * amt;
    switch (b.toyEffect) {
      case 'bladeAtk': atk += add; break;
      case 'bladeHp': hp += add; break;
      case 'bladeLifeSteal': lifeSteal += add; break;
      case 'bladeDodge': dodge += add; break;
      case 'bladeCrit': crit += add; break;
      default: break;
    }
  }
  return {
    atk: Math.round(atk),
    hp: Math.round(hp),
    lifeSteal: Math.min(0.8, lifeSteal),
    dodge: Math.min(0.6, dodge),
    crit: Math.min(0.8, crit),
  };
}

/** 剑圣三线展示名 */
export const BUILD_TAG_LABEL = {
  burst: '爆发',
  sustain: '续航',
  ball: '弹道',
  core: '核心',
};

export function buildTagOf(baffleOrId) {
  const b = typeof baffleOrId === 'string' ? BAFFLES[baffleOrId] : baffleOrId;
  return b?.buildTag || null;
}

/** 已有牌主导线；平票默认爆发 */
export function dominantBuildTag(ownedIds = []) {
  const scores = { burst: 0, sustain: 0, ball: 0 };
  for (const id of ownedIds) {
    const t = buildTagOf(id);
    if (t && scores[t] != null) scores[t] += 1;
  }
  let best = 'burst';
  let bestN = -1;
  for (const k of ['burst', 'sustain', 'ball']) {
    if (scores[k] > bestN) {
      bestN = scores[k];
      best = k;
    }
  }
  return best;
}

/** 同线已拥有的一张牌名（搭配提示） */
export function synergyPartnerName(buildTag, ownedIds = []) {
  if (!buildTag || buildTag === 'core') return '';
  for (const id of ownedIds) {
    const b = BAFFLES[id];
    if (b?.buildTag === buildTag) return b.name;
  }
  const coreId = ownedIds.find((id) => BAFFLES[id]?.buildTag === 'core');
  if (coreId && BAFFLES[coreId]) return BAFFLES[coreId].name;
  return '';
}

const HUMAN_ONLY = new Set([
  'blademaster', 'whirlwind', 'leapstrike', 'bladestorm',
  'mage', 'fireball', 'icering',
  'blade_atk', 'blade_hp', 'blade_lifesteal', 'blade_dodge', 'blade_crit',
  'blade_cleave', 'blade_combo',
]);

const UNDEAD_ONLY = new Set([
  'lich', 'undead_summon', 'death_mod', 'skeleton_baffle',
  'bone_call', 'bone_call_l', 'bone_call_4', 'bone_call_5',
  'corpse_blast',
]);

const BEAST_ONLY = new Set([
  'chimera',
  'graft_bird', 'graft_mantis', 'graft_wolf', 'graft_bear', 'graft_hog',
  'plus_one', 'pair',
  'rebound_weak', 'rebound_mid', 'rebound_strong',
  'chimera_grow', 'chimera_double',
]);

function factionAllows(id, faction) {
  const f = faction || 'human';
  if (BEAST_ONLY.has(id)) return f === 'beast';
  if (f === 'beast') return false;
  if (UNDEAD_ONLY.has(id)) return f === 'undead';
  if (HUMAN_ONLY.has(id)) return f === 'human';
  return true;
}

function rogueEligibleIds(owned, faction = 'human') {
  const ids = [];
  for (const id of Object.keys(BAFFLES)) {
    const b = BAFFLES[id];
    if (!b) continue;
    if (b.bossHazard || b.category === 'hazard' || b.summoned) continue;
    if (!factionAllows(id, faction)) continue;
    if (b.uniqueOnce && owned.has(id)) continue;
    ids.push(id);
  }
  return ids;
}

function weightedPickId(pool, exclude) {
  const bag = [];
  for (const id of pool) {
    if (exclude.has(id)) continue;
    const w = ROGUE_WEIGHTS[id] ?? 5;
    for (let i = 0; i < w; i++) bag.push(id);
  }
  if (!bag.length) return null;
  return bag[Math.floor(Math.random() * bag.length)];
}

/** 旧版纯随机（池空回退） */
function pickRogueOptionsRandom(count, owned, faction = 'human') {
  const bag = [];
  for (const id of rogueEligibleIds(owned, faction)) {
    const w = ROGUE_WEIGHTS[id] ?? 5;
    for (let i = 0; i < w; i++) bag.push(id);
  }
  const picks = [];
  const used = new Set();
  while (picks.length < count && bag.length) {
    const i = Math.floor(Math.random() * bag.length);
    const id = bag[i];
    for (let j = bag.length - 1; j >= 0; j--) {
      if (bag[j] === id) bag.splice(j, 1);
    }
    if (!used.has(id)) {
      used.add(id);
      picks.push(id);
    }
  }
  return picks;
}

/**
 * 波间三选一：1 共鸣（主导线）+ 1 探索（其它线）+ 1 百搭
 * @param {number} count
 * @param {Set<string>|string[]} [ownedIds]
 */
export function pickRogueOptions(count = 3, ownedIds = [], faction = 'human') {
  const owned = ownedIds instanceof Set ? ownedIds : new Set(ownedIds);
  const all = rogueEligibleIds(owned, faction);
  if (all.length <= count) return all.slice(0, count);

  const dominant = dominantBuildTag([...owned]);
  const byTag = (tags) => all.filter((id) => {
    const t = buildTagOf(id);
    return t && tags.includes(t);
  });
  // core 可进共鸣与探索
  const resonatePool = byTag([dominant, 'core']);
  const explorePool = byTag(
    ['burst', 'sustain', 'ball'].filter((t) => t !== dominant).concat(['core']),
  );

  const picks = [];
  const used = new Set();
  const pushPick = (id) => {
    if (!id || used.has(id)) return false;
    used.add(id);
    picks.push(id);
    return true;
  };

  pushPick(weightedPickId(resonatePool.length ? resonatePool : all, used));
  pushPick(weightedPickId(explorePool.length ? explorePool : all, used));
  pushPick(weightedPickId(all, used));

  while (picks.length < count) {
    const id = weightedPickId(all, used);
    if (!id) break;
    pushPick(id);
  }

  if (picks.length < count) {
    return pickRogueOptionsRandom(count, owned, faction);
  }
  return picks.slice(0, count);
}
