/** GM 调试面板：跳波、放挡板、改运行时数值 */

import { BAFFLES, TOTAL_WAVES, BOSS_META } from './config.js';

function $(id) {
  return document.getElementById(id);
}

function baffleChoices() {
  return Object.keys(BAFFLES)
    .filter((id) => BAFFLES[id] && BAFFLES[id].hitMode !== 'enhance' && !BAFFLES[id].bossHazard)
    .sort();
}

function enhanceChoices() {
  return Object.keys(BAFFLES)
    .filter((id) => BAFFLES[id]?.hitMode === 'enhance')
    .sort();
}

function fillSelect(sel, ids, labelFn) {
  if (!sel) return;
  sel.innerHTML = '';
  for (const id of ids) {
    const opt = document.createElement('option');
    opt.value = id;
    opt.textContent = labelFn(id);
    sel.appendChild(opt);
  }
}

/**
 * @param {object} api
 */
export function mountGm(api) {
  const panel = $('gm-panel');
  const toggle = $('gm-toggle');
  if (!panel || !toggle) return;

  const logEl = $('gm-log');
  const log = (msg) => {
    if (logEl) logEl.textContent = msg;
    console.info('[GM]', msg);
  };

  fillSelect($('gm-baffle-id'), baffleChoices(), (id) => `${BAFFLES[id].name} (${id})`);
  fillSelect($('gm-enhance-id'), enhanceChoices(), (id) => `${BAFFLES[id].name} (${id})`);
  fillSelect($('gm-strategy-id'), ['immortal_spring', 'lone_hero', 'skill_echo', 'mana_haste'], (id) => ({
    immortal_spring: '不朽之泉',
    lone_hero: '孤胆英雄',
    skill_echo: '技能回响',
    mana_haste: '魔能加速',
  }[id] || id));

  const waveSel = $('gm-wave');
  if (waveSel) {
    waveSel.max = String(TOTAL_WAVES);
    waveSel.value = '1';
  }

  function syncForm() {
    const rt = api.getRuntime();
    const run = api.getRun();
    if ($('gm-ball-speed')) $('gm-ball-speed').value = String(rt.ballSpeed);
    if ($('gm-ball-flight')) $('gm-ball-flight').value = String(rt.ballFlightTime);
    if ($('gm-hit-cd')) $('gm-hit-cd').value = String(rt.hitCooldown);
    if (run) {
      if ($('gm-wave')) $('gm-wave').value = String(run.wave);
      if ($('gm-self-hp')) $('gm-self-hp').value = String(run.selfHp);
      if ($('gm-enemy-hp')) $('gm-enemy-hp').value = String(run.enemyHp);
    }
    const bid = $('gm-baffle-id')?.value;
    const b = bid && BAFFLES[bid];
    if (b) {
      if ($('gm-per-hit')) $('gm-per-hit').value = String(b.perHit ?? 1);
      if ($('gm-per-hit-pct')) $('gm-per-hit-pct').value = String(b.perHitPct ?? 0);
      if ($('gm-toy-value')) $('gm-toy-value').value = String(b.toyValue ?? 0);
    }
  }

  const params = new URLSearchParams(location.search);
  const openByQuery = params.get('gm') === '1' || params.get('gm') === 'true';
  if (openByQuery) panel.classList.remove('hidden');
  else panel.classList.add('hidden');

  toggle.addEventListener('click', () => {
    panel.classList.toggle('hidden');
    if (!panel.classList.contains('hidden')) syncForm();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === '`' || e.key === '~') {
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      panel.classList.toggle('hidden');
      if (!panel.classList.contains('hidden')) syncForm();
      e.preventDefault();
    }
  });

  $('gm-sync')?.addEventListener('click', () => {
    syncForm();
    log('已同步当前局内数值');
  });

  $('gm-goto-wave')?.addEventListener('click', () => {
    const w = Number($('gm-wave')?.value || 1);
    const msg = api.gotoWave(w);
    syncForm();
    log(msg);
  });

  $('gm-apply-hp')?.addEventListener('click', () => {
    const selfHp = Number($('gm-self-hp')?.value);
    const enemyHp = Number($('gm-enemy-hp')?.value);
    log(api.applyHp(selfHp, enemyHp));
    syncForm();
  });

  $('gm-apply-ball')?.addEventListener('click', () => {
    log(api.applyBallParams({
      ballSpeed: Number($('gm-ball-speed')?.value),
      ballFlightTime: Number($('gm-ball-flight')?.value),
      hitCooldown: Number($('gm-hit-cd')?.value),
    }));
    syncForm();
  });

  $('gm-baffle-id')?.addEventListener('change', syncForm);

  $('gm-apply-baffle-stats')?.addEventListener('click', () => {
    const id = $('gm-baffle-id')?.value;
    log(api.applyBaffleStats(id, {
      perHit: Number($('gm-per-hit')?.value),
      perHitPct: Number($('gm-per-hit-pct')?.value),
      toyValue: Number($('gm-toy-value')?.value),
    }));
    syncForm();
  });

  $('gm-add-baffle')?.addEventListener('click', () => {
    const id = $('gm-baffle-id')?.value;
    log(api.addBaffle(id));
  });

  $('gm-clear-baffles')?.addEventListener('click', () => {
    log(api.clearBaffles());
  });

  $('gm-add-enhance')?.addEventListener('click', () => {
    const id = $('gm-enhance-id')?.value;
    log(api.addEnhance(id));
  });

  $('gm-add-strategy')?.addEventListener('click', () => {
    const id = $('gm-strategy-id')?.value;
    log(api.addStrategy(id));
  });

  $('gm-win-wave')?.addEventListener('click', () => log(api.winWave()));
  $('gm-open-rogue')?.addEventListener('click', () => log(api.openRogueNow()));
  $('gm-refresh-boss')?.addEventListener('click', () => {
    log(api.refreshBoss());
    syncForm();
  });
  $('gm-skip-to-clash')?.addEventListener('click', () => log(api.skipToClash()));
  $('gm-clear-data')?.addEventListener('click', () => {
    log(api.clearData());
    syncForm();
  });

  // Boss 快捷跳转
  for (const [wave, key] of Object.entries({ 10: 'medusa', 20: 'slime', 30: 'dragon' })) {
    const btn = $(`gm-boss-${key}`);
    btn?.addEventListener('click', () => {
      if ($('gm-wave')) $('gm-wave').value = wave;
      log(api.gotoWave(Number(wave)));
      syncForm();
    });
  }

  syncForm();
  const bosses = Object.values(BOSS_META).map((b) => b.name).join('/');
  log(`GM 就绪 · Boss波 ${bosses} · ~ 开关面板`);
}
