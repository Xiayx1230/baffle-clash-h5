/**
 * 对冲：碰撞体积、职业攻击（射程/单体群体/攻速）
 */

export function hitboxRadiusApprox(hb) {
  if (!hb) return 8;
  if (hb.kind === 'circle') return hb.r;
  return Math.max(hb.w, hb.h) * 0.5;
}

/** 轴对齐包围：用于粗测 */
export function hitboxAABB(u) {
  const hb = u.hitbox;
  if (hb.kind === 'circle') {
    return { x: u.x - hb.r, y: u.y - hb.r, w: hb.r * 2, h: hb.r * 2 };
  }
  return { x: u.x - hb.w / 2, y: u.y - hb.h / 2, w: hb.w, h: hb.h };
}

export function hitboxesOverlap(a, b) {
  const A = hitboxAABB(a);
  const B = hitboxAABB(b);
  return A.x < B.x + B.w && A.x + A.w > B.x && A.y < B.y + B.h && A.y + A.h > B.y;
}

/** 圆心距 − 双方半径 ≈ 体表间距（矩形按近似半径） */
export function surfaceGap(a, b) {
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  return d - hitboxRadiusApprox(a.hitbox) - hitboxRadiusApprox(b.hitbox);
}

export function centerDist(a, b) {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

/** 骨龙溅射：主目标周围约一个身位 */
const BONE_SPLASH_R = 42;

/**
 * 伤害：闪避 → 暴击×2 → 攻×倍率 − 防×系数
 * @returns {{ dmg: number, dodge?: boolean, crit?: boolean }}
 */
export function calcDamage(attacker, defender) {
  if (Math.random() < (defender.dodge || 0)) {
    return { dmg: 0, dodge: true, crit: false };
  }
  let mul = attacker.atkMul || 1;
  if (defender.status?.freeze?.left > 0) mul *= 1.2;
  let crit = false;
  if (Math.random() < (attacker.crit || 0)) {
    mul *= 2;
    crit = true;
  }
  const raw = attacker.atk * mul;
  const mitigated = raw - (defender.def || 0) * 0.45;
  return { dmg: Math.max(1, Math.round(mitigated)), dodge: false, crit };
}

/**
 * 推开重叠单位（只改位置）
 */
export function separateUnits(units, dt) {
  const n = units.length;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const a = units[i];
      const b = units[j];
      if (!hitboxesOverlap(a, b)) continue;
      let dx = b.x - a.x;
      let dy = b.y - a.y;
      let dist = Math.hypot(dx, dy);
      if (dist < 0.001) {
        dx = 1;
        dy = 0;
        dist = 1;
      }
      const need = hitboxRadiusApprox(a.hitbox) + hitboxRadiusApprox(b.hitbox) + 0.5;
      const overlap = need - dist;
      if (overlap <= 0) continue;
      const nx = dx / dist;
      const ny = dy / dist;
      const push = Math.min(overlap * 0.55, 40 * dt * 60);
      // 质量感：大体型少让
      const ma = hitboxRadiusApprox(a.hitbox);
      const mb = hitboxRadiusApprox(b.hitbox);
      const sum = ma + mb || 1;
      a.x -= nx * push * (mb / sum);
      a.y -= ny * push * (mb / sum);
      b.x += nx * push * (ma / sum);
      b.y += ny * push * (ma / sum);
    }
  }
}

/**
 * 是否在攻击距离内（体表间距 ≤ atkRange）
 */
export function inAttackRange(attacker, target) {
  return surfaceGap(attacker, target) <= (attacker.atkRange || 0);
}

/** 跳斩当前这一段的射程倍率。没有跳斩时返回 0。 */
export function leapReach(attacker, heroSkills = null) {
  if (!attacker || attacker.id !== 'blademaster' || !heroSkills) return 0;
  const charges = heroSkills.leapCharges;
  const leaps = (charges && charges.length) || heroSkills.leap || 0;
  if (leaps <= 0) return 0;
  const rangeMul = charges?.[0]?.rangeMul || heroSkills._lastLeap?.rangeMul || 3;
  const echo = heroSkills.echoRangeMul || 1;
  return (attacker.atkRange || 0) * rangeMul * echo;
}

/** 跳斩索敌：力劈华山取射程内当前生命最高者，否则取射程内最近者。 */
export function pickLeapTarget(attacker, foes, heroSkills = null) {
  const reach = leapReach(attacker, heroSkills);
  if (reach <= 0) return null;
  const mountain = heroSkills?.leapCharges?.[0]?.branch === 'mountain';
  let best = null;
  let bestHp = -1;
  let bestGap = Infinity;
  for (const f of foes || []) {
    if (!f || f.hp <= 0 || f.dying) continue;
    const gap = surfaceGap(attacker, f);
    if (gap > reach) continue;
    if (mountain) {
      if (f.hp > bestHp || (f.hp === bestHp && gap < bestGap)) {
        best = f;
        bestHp = f.hp;
        bestGap = gap;
      }
    } else if (gap < bestGap) {
      best = f;
      bestGap = gap;
    }
  }
  return best;
}

/**
 * 找最近敌
 */
export function nearestFoe(u, foes) {
  let best = null;
  let bestD = Infinity;
  for (const f of foes) {
    if (f.hp <= 0 || f.dying) continue;
    const d = centerDist(u, f);
    if (d < bestD) {
      bestD = d;
      best = f;
    }
  }
  return best;
}

/** 全局攻速：0.5 = 攻速减半（攻击间隔 ×2） */
const ATK_SPEED_MUL = 0.5;

/** 前摇 / 后摇时长（由攻速拆分） */
export function attackTimings(u) {
  const iv = Math.max(0.28, (u.atkInterval || 0.55) / ATK_SPEED_MUL);
  return {
    windup: Math.max(0.09, iv * 0.34),
    recover: Math.max(0.1, iv * 0.4),
    idle: Math.max(0.05, iv * 0.26),
  };
}

/**
 * 对主目标结算伤害（出手瞬间）
 * @returns {{hits, fx}|null}
 */
/**
 * @param {object} [heroSkills] 剑圣技能充能 { whirlwind, leap, leapMul, leapCharges }
 */
export function resolveAttackHits(attacker, primary, foes, heroSkills = null) {
  if (!primary || primary.hp <= 0 || primary.dying) return null;

  // 剑圣：消耗技能充能
  let atkMulBonus = 1;
  let aoe = attacker.aoe || 0;
  let rangeMul = 1;
  let usedLeap = false;
  let usedWhirlwind = false;
  let usedSkillWhirl = false;
  const echoMul = heroSkills?.echoRangeMul || 1;
  let leapFromX = attacker.x;
  let leapFromY = attacker.y;
  let faceAng = Math.atan2(primary.y - attacker.y, primary.x - attacker.x);
  let usedTornado = false;
  let tornadoMul = 1.2;
  if (attacker.id === 'blademaster' && heroSkills) {
    const whirlQueue = heroSkills.whirlwindQueue;
    const queuedWhirl = whirlQueue && whirlQueue.length ? whirlQueue[0] : null;
    if (queuedWhirl || (heroSkills.whirlwind || 0) > 0) {
      if (queuedWhirl) {
        whirlQueue.shift();
        heroSkills.whirlwind = whirlQueue.length;
        heroSkills._lastWhirl = queuedWhirl;
      } else {
        heroSkills.whirlwind -= 1;
        heroSkills._lastWhirl = {
          mul: heroSkills.whirlwindMul || 1.1,
          rangeMul: heroSkills.whirlwindRangeMul || 1,
          branch: heroSkills.whirlwindBranch || null,
        };
      }
      const whirl = heroSkills._lastWhirl;
      if (whirl.branch === 'tornado') {
        // 龙卷风单独放出，这一下仍走剑圣原本的攻击
        usedTornado = true;
        tornadoMul = 1.2;
      } else {
        usedWhirlwind = true;
        usedSkillWhirl = true;
        atkMulBonus *= whirl.mul || 1.1;
        aoe = Math.max(aoe, 36 * (whirl.rangeMul || 1));
      }
      // 剑气余波：消耗一层，旋风范围与倍率再抬一档
      if ((heroSkills.stormBoost || 0) > 0) {
        heroSkills.stormBoost -= 1;
        if (usedTornado) tornadoMul *= 1.12;
        else if (usedWhirlwind) {
          atkMulBonus *= 1.12;
          aoe = Math.max(aoe, 48);
        }
      }
      if (usedSkillWhirl) aoe *= echoMul;
    }
    const charges = heroSkills.leapCharges;
    const hasLeap = (charges && charges.length > 0) || (heroSkills.leap || 0) > 0;
    if (hasLeap) {
      let leapMul = heroSkills.leapMul || 1.2;
      if (charges && charges.length > 0) {
        const ch = charges.shift();
        heroSkills._lastLeap = ch;
        leapMul = ch.mul || 1.2;
        if (ch.branch === 'mountain') leapMul *= 1.5;
        heroSkills.leap = charges.length;
        heroSkills.leapMul = charges[0]?.mul || 1.2;
      } else {
        heroSkills.leap -= 1;
      }
      atkMulBonus *= leapMul;
      rangeMul = (heroSkills._lastLeap?.rangeMul || 3) * echoMul;
      usedLeap = true;
      const leapFoe = pickLeapTarget(attacker, foes, {
        leap: 1,
        leapCharges: [heroSkills._lastLeap || { rangeMul: heroSkills._lastLeap?.rangeMul || 3, branch: null }],
        echoRangeMul: echoMul,
      });
      if (leapFoe) primary = leapFoe;
      leapFromX = attacker.x;
      leapFromY = attacker.y;
      faceAng = Math.atan2(primary.y - attacker.y, primary.x - attacker.x);
      const landGap = Math.min(4, attacker.atkRange || 4);
      const landCenter =
        hitboxRadiusApprox(attacker.hitbox) + hitboxRadiusApprox(primary.hitbox) + landGap;
      const cur = Math.hypot(primary.x - attacker.x, primary.y - attacker.y) || 1;
      if (cur > landCenter + 0.5) {
        attacker.x = primary.x - Math.cos(faceAng) * landCenter;
        attacker.y = primary.y - Math.sin(faceAng) * landCenter;
      }
    }
  }

  // 顺劈：普攻打满 N 次后，下一次普攻变成旋风斩。技能充能的旋风/跳斩不计入、也不被顶掉。
  let usedCleave = false;
  let comboMul = 0;
  if (attacker.id === 'blademaster') {
    const skillBusy = usedWhirlwind || usedLeap;
    if (!skillBusy && attacker._bladeCleave && attacker._cleaveReady) {
      usedCleave = true;
      usedWhirlwind = true;
      atkMulBonus *= attacker._cleaveMul || 1.1;
      aoe = Math.max(aoe, 36);
      attacker._cleaveReady = false;
    } else if (!skillBusy && attacker._bladeCleave) {
      const every = Math.max(1, attacker._cleaveEvery || 3);
      attacker._cleaveCount = (attacker._cleaveCount || 0) + 1;
      if (attacker._cleaveCount >= every) {
        attacker._cleaveCount = 0;
        attacker._cleaveReady = true;
      }
    }
    if (!usedWhirlwind && !usedLeap && attacker._bladeCombo) {
      comboMul = attacker._comboMul || 0.7;
      atkMulBonus *= comboMul;
    }
  }

  const savedMul = attacker.atkMul;
  attacker.atkMul = (attacker.atkMul || 1) * atkMulBonus;

  const hits = [];
  if (aoe > 0) {
    for (const f of foes) {
      if (f.hp <= 0 || f.dying) continue;
      const d = centerDist(primary, f);
      if (d <= aoe) {
        const rolled = calcDamage(attacker, f);
        if (rolled.dodge) {
          hits.push({ target: f, dmg: 0, dodge: true, crit: false });
          continue;
        }
        let dmg = rolled.dmg;
        if (f !== primary) dmg = Math.max(1, Math.round(dmg * (attacker.aoeMul || 0.65)));
        hits.push({ target: f, dmg, dodge: false, crit: !!rolled.crit });
      }
    }
  } else {
    const rolled = calcDamage(attacker, primary);
    hits.push({
      target: primary,
      dmg: rolled.dmg,
      dodge: !!rolled.dodge,
      crit: !!rolled.crit,
    });
    const splash = attacker.splash || 0;
    if (splash > 0 && !rolled.dodge && rolled.dmg > 0) {
      const splashDmg = Math.max(1, Math.round(rolled.dmg * splash));
      for (const f of foes) {
        if (f === primary || f.hp <= 0 || f.dying) continue;
        if (centerDist(primary, f) > BONE_SPLASH_R) continue;
        hits.push({
          target: f,
          dmg: splashDmg,
          dodge: false,
          crit: false,
          splash: true,
        });
      }
    }
  }
  let comboHits = null;
  if (comboMul > 0) {
    const again = calcDamage(attacker, primary);
    comboHits = [{
      target: primary,
      dmg: again.dmg,
      dodge: !!again.dodge,
      crit: !!again.crit,
    }];
  }
  attacker.atkMul = savedMul;
  if (heroSkills && (usedSkillWhirl || usedLeap || usedTornado)) {
    heroSkills._skillReleased = true;
  }

  // 法师法球 / 旋风斩 / 跳斩 / 远程 / 近战
  let kind = 'melee';
  if (attacker.role === 'aoe' || (aoe > 0 && attacker.id === 'mage')) kind = 'orb';
  else if (usedLeap) kind = 'leap';
  else if (usedWhirlwind) kind = 'whirlwind';
  else if (aoe > 0) kind = 'aoe';
  else if (attacker.role === 'ranged') kind = 'ranged';
  void rangeMul;

  const flight = kind === 'orb' ? 0.38 : 0;
  const boom = kind === 'orb' ? 0.42 : 0;
  const maxLife = kind === 'orb'
    ? flight + boom
      : kind === 'whirlwind' ? 0.55
      : kind === 'leap' ? 0.58
        : kind === 'aoe' ? 0.35
          : kind === 'ranged' ? 0.28
            : 0.22;

  if (attacker.id === 'blademaster') {
    const now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0;
    attacker._skillFlash = {
      kind: usedLeap ? 'leap' : usedWhirlwind ? 'whirlwind' : 'melee',
      start: now,
      maxLife,
      until: now + maxLife,
    };
  }

  return {
    hits,
    launchTornado: usedTornado,
    tornadoMul: usedTornado ? tornadoMul : 0,
    // 法球爆炸、跳斩落地再结算伤害
    deferDamage: kind === 'orb' || kind === 'leap',
    fx: {
      kind,
      fromX: usedLeap ? leapFromX : attacker.x,
      fromY: usedLeap ? leapFromY : attacker.y,
      toX: usedLeap ? attacker.x : (usedWhirlwind ? attacker.x : primary.x),
      toY: usedLeap ? attacker.y : (usedWhirlwind ? attacker.y : primary.y),
      hitX: primary.x,
      hitY: primary.y,
      faceAng,
      unitId: attacker.id,
      aoe: aoe > 0,
      aoeR: aoe,
      skillBranch: usedCleave ? null : (usedWhirlwind ? (heroSkills?._lastWhirl?.branch || null) : (usedLeap ? (heroSkills?._lastLeap?.branch || null) : null)),
      color: attacker.color,
      life: maxLife,
      age: 0,
      maxLife,
      flightTime: flight,
      boomTime: boom,
      /** 跳斩：进度≥此比例视为落地 */
      landAt: kind === 'leap' ? 0.55 : 0,
      pendingHits: (kind === 'orb' || kind === 'leap') ? hits : null,
      boomed: false,
      comboHits,
      comboAt: 0.14,
      cleave: usedCleave,
    },
  };
}

/**
 * 发动一次攻击：单体或群体（立即结算，兼容旧调用）
 */
export function performAttack(attacker, foes, heroSkills = null) {
  const primary = nearestFoe(attacker, foes);
  if (!primary || !inAttackRange(attacker, primary)) return null;
  return resolveAttackHits(attacker, primary, foes, heroSkills);
}

/** 剑圣跳斩时临时扩大判定射程 */
export function effectiveAtkRange(u, heroSkills = null) {
  const leap = leapReach(u, heroSkills);
  if (leap > 0) return leap;
  return u.atkRange || 0;
}

export function inAttackRangeHero(attacker, target, heroSkills = null) {
  return surfaceGap(attacker, target) <= effectiveAtkRange(attacker, heroSkills);
}

/**
 * 推进单位攻击状态机：idle → windup →（出手）→ recover → idle
 * @returns {{ struck?: {hits, fx}, moveMul: number }}
 */
export function tickAttack(u, foes, dt) {
  const timings = attackTimings(u);
  if (!u.atkPhase) u.atkPhase = 'idle';
  u.atkT = (u.atkT || 0) + dt;

  let moveMul = 1;
  let struck = null;

  if (u.atkPhase === 'windup') {
    moveMul = 0.08;
    const hsWindup = u._heroSkills || null;
    const leapLock = pickLeapTarget(u, foes, hsWindup);
    const target = leapLock || (u.atkLock && u.atkLock.hp > 0 && !u.atkLock.dying
      ? u.atkLock
      : nearestFoe(u, foes));
    u.atkLock = target;
    u.faceX = target ? target.x : u.faceX;
    u.faceY = target ? target.y : u.faceY;
    // 前摇进度 0→1
    u.atkProgress = Math.min(1, u.atkT / timings.windup);
    if (u.atkT >= timings.windup) {
      const hs = u._heroSkills || null;
      const strikeTarget = pickLeapTarget(u, foes, hs) || target;
      if (strikeTarget && strikeTarget.hp > 0 && !strikeTarget.dying && inAttackRangeHero(u, strikeTarget, hs)) {
        struck = resolveAttackHits(u, strikeTarget, foes, hs);
      }
      u.atkPhase = 'recover';
      u.atkT = 0;
      u.atkProgress = 0;
      u.atkLock = null;
    }
  } else if (u.atkPhase === 'recover') {
    moveMul = 0.22;
    u.atkProgress = Math.min(1, u.atkT / timings.recover);
    if (u.atkT >= timings.recover) {
      u.atkPhase = 'idle';
      u.atkT = 0;
      u.atkProgress = 0;
      u.atkIdleWait = timings.idle;
    }
  } else {
    // idle：冷却间隙后再起手
    u.atkIdleWait = Math.max(0, (u.atkIdleWait || 0) - dt);
    u.atkProgress = 0;
    const hs = u._heroSkills || null;
    const target = pickLeapTarget(u, foes, hs) || nearestFoe(u, foes);
    if (target && inAttackRangeHero(u, target, hs) && u.atkIdleWait <= 0) {
      u.atkPhase = 'windup';
      u.atkT = 0;
      u.atkLock = target;
      u.faceX = target.x;
      u.faceY = target.y;
      u.atkProgress = 0;
      moveMul = 0.08;
    } else if (target) {
      u.faceX = target.x;
      u.faceY = target.y;
    }
  }

  return { struck, moveMul };
}

/** 绘制单位攻势姿态（前摇后仰 / 后摇前倾） */
export function attackPoseOffset(u) {
  const phase = u.atkPhase || 'idle';
  const p = u.atkProgress || 0;
  let faceAng = 0;
  if (u.faceX != null && u.faceY != null) {
    faceAng = Math.atan2(u.faceY - u.y, u.faceX - u.x);
  } else {
    faceAng = u.side === 'ally' ? 0 : Math.PI;
  }
  let pull = 0;
  if (phase === 'windup') {
    // 先蓄力后仰，末端猛冲（体型不变）
    pull = p < 0.7 ? -3.5 * (p / 0.7) : 4 * ((p - 0.7) / 0.3);
  } else if (phase === 'recover') {
    pull = 2.2 * (1 - p);
  }
  return {
    dx: Math.cos(faceAng) * pull,
    dy: Math.sin(faceAng) * pull,
    scale: 1,
    faceAng,
    phase,
    progress: p,
  };
}

/**
 * 双手大剑（握柄在 grip，bladeAng 为柄→刃尖方向）
 * @param {{ len?: number, aura?: boolean, auraColor?: string, scale?: number }} [opts]
 */
export function drawGreatsword(ctx, gripX, gripY, bladeAng, opts = {}) {
  const scale = opts.scale || 1;
  const len = (opts.len || 24) * scale;
  const aura = !!opts.aura;
  const auraColor = opts.auraColor || '#ff8a8a';
  const tipX = gripX + Math.cos(bladeAng) * len;
  const tipY = gripY + Math.sin(bladeAng) * len;
  const nx = -Math.sin(bladeAng);
  const ny = Math.cos(bladeAng);
  const hx = gripX - Math.cos(bladeAng) * 5 * scale;
  const hy = gripY - Math.sin(bladeAng) * 5 * scale;

  ctx.save();
  if (aura) {
    ctx.strokeStyle = auraColor;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 5.5 * scale;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(gripX + Math.cos(bladeAng) * 4 * scale, gripY + Math.sin(bladeAng) * 4 * scale);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 9 * scale;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // 刃
  ctx.fillStyle = '#d8dee8';
  ctx.strokeStyle = '#6a7380';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(gripX + nx * 2.2 * scale, gripY + ny * 2.2 * scale);
  ctx.lineTo(tipX + nx * 0.4 * scale, tipY + ny * 0.4 * scale);
  ctx.lineTo(tipX, tipY);
  ctx.lineTo(tipX - nx * 0.4 * scale, tipY - ny * 0.4 * scale);
  ctx.lineTo(gripX - nx * 2.2 * scale, gripY - ny * 2.2 * scale);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 刃脊高光
  ctx.strokeStyle = '#ffffffcc';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(gripX + Math.cos(bladeAng) * 3 * scale, gripY + Math.sin(bladeAng) * 3 * scale);
  ctx.lineTo(tipX - Math.cos(bladeAng) * 2 * scale, tipY - Math.sin(bladeAng) * 2 * scale);
  ctx.stroke();

  // 护手
  ctx.fillStyle = '#c4a35a';
  ctx.strokeStyle = '#7a6230';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(gripX, gripY, 3.2 * scale, 1.6 * scale, bladeAng, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 柄
  ctx.strokeStyle = '#5a4030';
  ctx.lineWidth = 2.4 * scale;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(gripX, gripY);
  ctx.lineTo(hx, hy);
  ctx.stroke();
  // 柄端
  ctx.fillStyle = '#e8d080';
  ctx.beginPath();
  ctx.arc(hx, hy, 1.6 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * 剑圣小人：双手握大剑
 * pose.mode: guard | windup | slash | spin | overhead | slam
 * pose.t: 0→1 动画进度；pose.spinAng 旋风角；pose.lift 跳起高度
 */
export function drawBlademasterFigure(ctx, x, y, faceAng, pose = {}) {
  const mode = pose.mode || 'guard';
  const t = pose.t || 0;
  const scale = pose.scale || 1;
  const lift = pose.lift || 0;
  const bodyY = y - lift;
  const flip = Math.cos(faceAng) < 0 ? -1 : 1;

  let swordAng = faceAng - 0.55 * flip;
  let gripX = x + Math.cos(faceAng) * 2 * scale;
  let gripY = bodyY + 2 * scale;
  let aura = false;

  if (mode === 'guard') {
    swordAng = faceAng - 0.85 * flip;
    gripX = x + Math.cos(faceAng) * 1.5 * scale;
    gripY = bodyY + 1 * scale;
  } else if (mode === 'windup') {
    swordAng = faceAng - 1.35 * flip - t * 0.35 * flip;
    gripX = x - Math.cos(faceAng) * (2 + t * 2) * scale;
    gripY = bodyY - (1 + t * 2) * scale;
  } else if (mode === 'slash') {
    swordAng = faceAng - 1.2 * flip + t * 2.2 * flip;
    gripX = x + Math.cos(faceAng) * (-1 + t * 5) * scale;
    gripY = bodyY + (1 - t * 2) * scale;
  } else if (mode === 'spin') {
    const spin = pose.spinAng != null ? pose.spinAng : faceAng + t * Math.PI * 2;
    swordAng = spin;
    gripX = x;
    gripY = bodyY + 1 * scale;
    aura = true;
  } else if (mode === 'overhead') {
    // 横举头顶：刃大致水平
    swordAng = faceAng + Math.PI * 0.5 * flip * 0.15;
    // 更水平
    swordAng = flip > 0 ? 0.05 : Math.PI - 0.05;
    gripX = x;
    gripY = bodyY - 10 * scale;
  } else if (mode === 'slam') {
    // 头顶横举 → 下劈竖直
    const p = Math.min(1, t);
    const startAng = flip > 0 ? 0.05 : Math.PI - 0.05;
    const endAng = Math.PI * 0.5;
    swordAng = startAng + (endAng - startAng) * p;
    gripX = x + Math.cos(faceAng) * (2 * p) * scale;
    gripY = bodyY - 10 * scale + 12 * p * scale;
    aura = p > 0.55;
  }

  ctx.save();
  // 影
  ctx.fillStyle = '#00000044';
  ctx.beginPath();
  ctx.ellipse(x, y + 6 * scale, 6 * scale, 2.2 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  // 腿
  ctx.strokeStyle = '#4a3a28';
  ctx.lineWidth = 2.2 * scale;
  ctx.lineCap = 'round';
  const legSpread = mode === 'slam' ? 3.5 : mode === 'spin' ? 2.5 : 2.2;
  ctx.beginPath();
  ctx.moveTo(x - legSpread * scale, bodyY + 7 * scale);
  ctx.lineTo(x - 1.5 * scale, bodyY + 1 * scale);
  ctx.moveTo(x + legSpread * scale, bodyY + 7 * scale);
  ctx.lineTo(x + 1.5 * scale, bodyY + 1 * scale);
  ctx.stroke();

  // 身
  ctx.fillStyle = '#e8d080';
  ctx.strokeStyle = '#8a7040';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x, bodyY - 5 * scale);
  ctx.lineTo(x + 5 * scale * flip, bodyY + 1 * scale);
  ctx.lineTo(x, bodyY + 5 * scale);
  ctx.lineTo(x - 4.5 * scale * flip, bodyY + 1 * scale);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 头
  ctx.fillStyle = '#f0e0c0';
  ctx.beginPath();
  ctx.arc(x, bodyY - 8 * scale, 3.4 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a7040';
  ctx.stroke();
  // 发饰
  ctx.fillStyle = '#c45a5a';
  ctx.beginPath();
  ctx.arc(x + flip * 2 * scale, bodyY - 10 * scale, 1.4 * scale, 0, Math.PI * 2);
  ctx.fill();

  // 双臂握柄
  ctx.strokeStyle = '#f0e0c0';
  ctx.lineWidth = 2 * scale;
  ctx.beginPath();
  ctx.moveTo(x - 3 * scale * flip, bodyY - 1 * scale);
  ctx.lineTo(gripX - 1 * scale, gripY);
  ctx.moveTo(x + 2 * scale * flip, bodyY);
  ctx.lineTo(gripX + 1 * scale, gripY);
  ctx.stroke();

  drawGreatsword(ctx, gripX, gripY, swordAng, {
    scale,
    len: mode === 'spin' || mode === 'slam' ? 26 : 24,
    aura,
    auraColor: mode === 'slam' ? '#7dffc4' : '#ff8a8a',
  });
  ctx.restore();
}

export function drawHitbox(ctx, u, stroke = '#ffffff55') {
  const hb = u.hitbox;
  ctx.save();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1;
  if (hb.kind === 'circle') {
    ctx.beginPath();
    ctx.arc(u.x, u.y, hb.r, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.strokeRect(u.x - hb.w / 2 + 0.5, u.y - hb.h / 2 + 0.5, hb.w - 1, hb.h - 1);
  }
  // 攻击距离环（淡）
  if (u.atkRange > 0) {
    ctx.strokeStyle = '#ffe08a33';
    ctx.beginPath();
    ctx.arc(u.x, u.y, hitboxRadiusApprox(hb) + u.atkRange, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}
