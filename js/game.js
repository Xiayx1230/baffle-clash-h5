import {
  GRID_W,
  GRID_H,
  TOTAL_WAVES,
  SELF_HP_MAX,
  BAFFLES,
  UNITS,
  ENEMY_UNITS,
  WAVE_TABLE,
  INITIAL_BAFFLES,
  INITIAL_BAFFLES_UNDEAD,
  INITIAL_BAFFLES_BEAST,
  BALL_FLIGHT_TIME,
  BALL_SPEED,
  HIT_COOLDOWN,
  scaleStats,
  hitBalanceOf,
  hitRewardWeight,
  pickRogueOptions,
  BUILD_TAG_LABEL,
  buildTagOf,
  synergyPartnerName,
  bladeEnhanceStats,
  enhanceHitsArePermanent,
  waveBossMeta,
  BOSS_META,
} from './config.js?v=balance1';
import {
  ASSET_PATHS,
  preloadAssets,
  getImage,
  drawSprite,
  drawBaffleSprite,
  preparedIconUrl,
  drawSheetFrame,
  sheetFrameAt,
  getGreenSheet,
} from './assets.js?v=gmClear1';
import {
  collideBallWithPiece,
  resolveNearbyUids,
  drawPieceShape,
  strokePieceShape,
  withPieceClip,
  drawShape,
  SHAPE_LABEL,
} from './shapes.js';
import {
  worldCells,
  cellsInBounds,
  pixelBounds,
  occupyCount,
  rotateOffset,
} from './footprint.js';
import {
  separateUnits,
  nearestFoe,
  tickAttack,
  attackPoseOffset,
  drawHitbox,
  hitboxRadiusApprox,
  surfaceGap,
  inAttackRangeHero,
  pickLeapTarget,
  drawBlademasterFigure,
  calcDamage,
} from './combat.js?v=gmClear1';
import { mountGm } from './gm.js?v=gmClear1';

/** GM / 运行时可改的弹珠参数（初值来自配表） */
const RT = {
  ballSpeed: BALL_SPEED,
  ballFlightTime: BALL_FLIGHT_TIME,
  hitCooldown: HIT_COOLDOWN,
};

// V0.1：加一挡板每波最多成功触发3次，达到上限后虚化120秒。
const PLUS_ONE_USE_LIMIT = 3;
const V03_SKILL_META = {
  whirlwind: { thresholds: [3,4,5], branches: { tornado: '龙卷风', windeye: '风眼' } },
  leapstrike: { thresholds: [2,2,2], branches: { mountain: '力劈华山', shockwave: '震荡波' } },
  fireball: { thresholds: [3,3,3], branches: { domain: '火域', meteor: '陨星' } },
  icering: { thresholds: [3,3,3], branches: { freeze: '急冻', chain: '环环相扣' } },
};
function skillMetaOf(piece) { return V03_SKILL_META[piece?.typeId] || null; }

const PLUS_ONE_GHOST_SEC = 120;

const BLADE_SHEET = ASSET_PATHS.blademasterSheet;
const MAGE_SHEET = ASSET_PATHS.mageSheet;
const MAGE_SHEET_GRID = {
  cols: MAGE_SHEET.cols,
  rows: MAGE_SHEET.rows,
  crop: MAGE_SHEET.crop,
};
const CHIMERA_SHEET = ASSET_PATHS.chimeraSheet;
const CHIMERA_PARTS = ASSET_PATHS.chimeraParts;
const CHIMERA_HURT_FRAME = 0.08;
/** 走路每帧 90ms，一轮 720ms */
const CHIMERA_WALK_MS = 90;
/** 普攻：起手、撤肩、压低、快放、命中、跟势、收拳、归位。命中是第 5 帧 */
const CHIMERA_ATTACK_MS = [105, 100, 95, 45, 68, 85, 105, 115];
/** 击倒：受力到侧背落地，最后一帧停住 */
const CHIMERA_DOWN_MS = [65, 78, 76, 66, 88, 110, 140, 240];
const CORPSE_FX = ASSET_PATHS.corpseFxSheet;
const SKEL_SLASH_FX = ASSET_PATHS.skelSlashSheet;
const LICH_ORB_FX = ASSET_PATHS.lichOrbSheet;
const LICH_SHEET = ASSET_PATHS.lichSheet;
const LICH_SHEET_GRID = {
  cols: LICH_SHEET.cols,
  rows: LICH_SHEET.rows,
  crop: LICH_SHEET.crop,
};
const ALLY_SKEL_SHEET = ASSET_PATHS.allySkeletonSheet;
const ALLY_SKEL_GRID = {
  cols: ALLY_SKEL_SHEET.cols,
  rows: ALLY_SKEL_SHEET.rows,
  crop: ALLY_SKEL_SHEET.crop,
};
const BIG_SKEL_SHEET = ASSET_PATHS.bigSkeletonSheet;
const BIG_SKEL_GRID = {
  cols: BIG_SKEL_SHEET.cols,
  rows: BIG_SKEL_SHEET.rows,
  crop: BIG_SKEL_SHEET.crop,
};
const ENEMY_SHEET = ASSET_PATHS.enemySheet;
const ENEMY_SHEET_B = ASSET_PATHS.enemySheetB;
const BOSS_SHEET = ASSET_PATHS.bossSheet;
const DEATH_SHEET = ASSET_PATHS.deathSheet;
const DEATH_GRID = {
  cols: DEATH_SHEET.cols,
  rows: DEATH_SHEET.rows,
  crop: DEATH_SHEET.crop || 'row',
};
const DEATH_FRAME_SEC = 0.09;
const DEATH_HOLD_SEC = 0.14;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const el = {
  screenTitle: document.getElementById('screen-title'),
  screenFaction: document.getElementById('screen-faction'),
  screenBattle: document.getElementById('screen-battle'),
  screenResult: document.getElementById('screen-result'),
  btnStart: document.getElementById('btn-start'),
  btnFactionHuman: document.getElementById('faction-human'),
  btnFactionUndead: document.getElementById('faction-undead'),
  btnFactionBeast: document.getElementById('faction-beast'),
  btnQuit: document.getElementById('btn-quit'),
  btnSettings: document.getElementById('btn-settings'),
  popupSettings: document.getElementById('popup-settings'),
  settingsClose: document.getElementById('settings-close'),
  btnFire: document.getElementById('btn-fire'),
  btnSpeed: document.getElementById('btn-speed'),
  btnPause: document.getElementById('btn-pause'),
  btnZoom: document.getElementById('btn-zoom'),
  waveLabel: document.getElementById('wave-label'),
  selfHp: document.getElementById('self-hp'),
  enemyHp: document.getElementById('enemy-hp'),
  selfHpFill: document.getElementById('self-hp-fill'),
  enemyHpFill: document.getElementById('enemy-hp-fill'),
  selfHpText: document.getElementById('self-hp-text'),
  enemyHpText: document.getElementById('enemy-hp-text'),
  hint: document.getElementById('battle-hint'),
  flightWrap: document.getElementById('flight-wrap'),
  flightFill: document.getElementById('flight-fill'),
  flightText: document.getElementById('flight-text'),
  popupRogue: document.getElementById('popup-rogue'),
  rogueOptions: document.getElementById('rogue-options'),
  rogueSkip: document.getElementById('rogue-skip'),
  rogueRefresh: document.getElementById('rogue-refresh'),
  popupMuster: document.getElementById('popup-muster'),
  musterList: document.getElementById('muster-list'),
  musterFx: document.getElementById('muster-fx'),
  musterStart: document.getElementById('muster-start'),
  musterAuto: document.getElementById('muster-auto'),
  popupPlace: document.getElementById('popup-place'),
  popupPieceDetail: document.getElementById('popup-piece-detail'),
  pieceDetailTitle: document.getElementById('piece-detail-title'),
  pieceDetailIcon: document.getElementById('piece-detail-icon'),
  pieceDetailType: document.getElementById('piece-detail-type'),
  pieceDetailStars: document.getElementById('piece-detail-stars'),
  pieceDetailKind: document.getElementById('piece-detail-kind'),
  pieceDetailEffect: document.getElementById('piece-detail-effect'),
  pieceDetailUpgrade: document.getElementById('piece-detail-upgrade'),
  pieceUpgrade: document.getElementById('piece-upgrade'),
  pieceBranchA: document.getElementById('piece-branch-a'),
  pieceBranchB: document.getElementById('piece-branch-b'),
  pieceTake: document.getElementById('piece-take'),
  pieceDetailClose: document.getElementById('piece-detail-close'),
  placePreview: document.getElementById('place-preview'),
  placeConfirm: document.getElementById('place-confirm'),
  placeRotate: document.getElementById('place-rotate'),
  placeClose: document.getElementById('place-close'),
  resultTitle: document.getElementById('result-title'),
  resultDesc: document.getElementById('result-desc'),
  resultDetails: document.getElementById('result-details'),
  btnHome: document.getElementById('btn-home'),
  btnBag: document.getElementById('btn-bag'),
  btnStrategy: document.getElementById('btn-strategy'),
  btnShop: document.getElementById('btn-shop'),
  bagCount: document.getElementById('bag-count'),
  popupBag: document.getElementById('popup-bag'),
  popupStrategy: document.getElementById('popup-strategy'),
  popupShop: document.getElementById('popup-shop'),
  popupPause: document.getElementById('popup-pause'),
  pauseResume: document.getElementById('pause-resume'),
  pauseHome: document.getElementById('pause-home'),
  bagGrid: document.getElementById('bag-grid'),
  bagTip: document.getElementById('bag-tip'),
  bagClose: document.getElementById('bag-close'),
  strategyClose: document.getElementById('strategy-close'),
  shopClose: document.getElementById('shop-close'),
  strategySlots: document.getElementById('strategy-slots'),
  strategyTip: document.getElementById('strategy-tip'),
  popupStrategyPick: document.getElementById('popup-strategy-pick'),
  strategyPickList: document.getElementById('strategy-pick-list'),
  strategyPickSkip: document.getElementById('strategy-pick-skip'),
};

const W = 360;
const H = 640;
/** 上对冲、下弹珠格；对冲区略增高，格略上移 */
const ARENA = { x: 12, y: 40, w: 336, h: 196 };
/** 棋盘水平居中：(360 - 10×30) / 2 = 30 */
const GRID = { x: 30, y: 252, cell: 30 };
/** 普通单位统一身高（像素，脚底对齐）；Boss 为 1.5 倍。宽按行走身体比例 */
const UNIT_DRAW_SIZE = 60;
const BOSS_HEIGHT_MUL = 1.5;
/** 对冲地面带：角色只站在这层，避免浮在天空 */
const ARENA_GROUND = { topRatio: 0.46, bottomPad: 10, sidePad: 14 };
/**
 * 透视布局：灭点在框外；斜线贴底边切入、向上穿出视野，
 * 框内只看到一段透视（不是完整浮空梯形）。左右为同一站立平面。
 */
const ARENA_PERSP = {
  /** 灭点相对 ARENA 顶边再往上（×h） */
  vpAbove: 0.85,
  /** 底边走廊半宽占比；两侧合计约一半为平面 */
  botHalfRatio: 0.26,
};
/** 敌怪出生：对冲窗右下 150×150 内随机散开（Y 仍落在地面带内） */
const ENEMY_SPAWN_BOX = { w: 150, h: 150 };
const BALL_R = 9;

let dpr = 1;
/** title | rest | flying | muster | clash | rogue | place | result */
let state = 'title';
let lastT = 0;
let zoomed = false;
let run = null;

const TUTORIAL_KEY = 'baffleClashTutorialDone';
const TUTORIAL_STEPS = [
  null,
  { text: '点击人类流派', target: () => document.getElementById('faction-human') },
  { text: '左右移动箭头，使弹珠尽可能撞到尽量多次的挡板', target: () => document.getElementById('game') },
  { text: '点击发射弹球', target: () => document.getElementById('btn-fire') },
  { text: '点击开始战斗，勾选后自动开始', target: () => document.getElementById('popup-muster')?.querySelector('.popup-card') },
  { text: '波次结算3选1，可以选择刷新或放弃回血', target: () => document.getElementById('popup-rogue')?.querySelector('.rogue-shell') },
  { text: '选择挡板后，进行放置', target: () => document.getElementById('popup-place')?.querySelector('.popup-card') || document.getElementById('game') },
  { text: '拖动挡板进行可移动', target: () => document.getElementById('game') },
  { text: '点按挡板出现详细界面', target: () => document.getElementById('game') },
];
let tutorial = null;

/** 休整拖拽整块挡板 */
let drag = null; // { uid, grabOx, grabOy, px, py, moved }
let nextUid = 1;
/** 预加载后的 Image map：path → HTMLImageElement|null */
let images = {};

function emptyGrid() {
  return Array.from({ length: GRID_H }, () => Array(GRID_W).fill(null));
}

function emptyWaveFx() {
  return { flight: 0, speed: 0, scatter: 0, echoPick: 0, echoSpend: 0 };
}

const UNDEAD_START = INITIAL_BAFFLES_UNDEAD;
const BEAST_START = INITIAL_BAFFLES_BEAST;

function createRun(factionId = 'human') {
  nextUid = 1;
  const run0 = {
    wave: 1, clock: 0, serial: 0, casts: 0, hits: 0, upgrades: 0,
    selfHp: SELF_HP_MAX,
    selfHpMax: SELF_HP_MAX,
    strategyCards: [],
    strategyActive: [],
    strategyFx: { echoStacks: 0, hasteStacks: 0 },
    enemyHp: WAVE_TABLE[0].enemyHp,
    enemyHpMax: WAVE_TABLE[0].enemyHp,
    enemyForceMax: 0,
    paused: false,
    fired: false,
    /** grid[y][x] = piece.uid | null */
    grid: emptyGrid(),
    /** uid → { uid, typeId, ox, oy, rot } */
    pieces: {},
    /** uid → 冷却剩余秒 */
    hitCd: {},
    pendingSwarm: {},
    pendingScale: {},
    /** 死亡改装召唤的大骷髅：每只单独记攻防血 */
    pendingCustom: [],
    /** 碰撞加成银行：flat 小数累计，pct 百分比累计；跨波保留不足 1 的小数 */
    hitBank: { flat: {}, pct: {} },
    pendingBaffle: null,
    placeRot: 0,
    battleSpeed: 1,
    rogueRefreshes: 3,
    autoMuster: false,
    aimAngle: -Math.PI / 2 + 0.12,
    ball: null,
    units: [],
    floats: [],
    atkFx: [],
    fireZones: [],
    result: null,
    placeCursor: { x: 3, y: 3 },
    echoCharges: 0,
    /** 本波玩具效果计数，编队结算用 */
    waveFx: emptyWaveFx(),
    /** 已选强化 id（与挡板同池，不占格） */
    enhances: {},
    /** 剑圣挡板命中：本波（默认强化用，波间清零）/ 本局（描述含「本局永久生效」用） */
    bladeBaffleHitsWave: 0,
    bladeBaffleHitsRun: 0,
    /** Boss：medusa|slime|dragon|null；岩浆格；弹射灼烧待结算 */
    bossId: null,
    lavaCells: [],
    lavaSet: new Set(),
    pendingLavaDamage: 0,
    factionId,
    /** 5×5 背包，空位为 null，有货为 { id, rot, oneRound, bornWave } */
    bag: Array.from({ length: 25 }, () => null),
    placeFromBag: null,
  };
  run = run0;
  const start = factionId === 'undead'
    ? UNDEAD_START
    : (factionId === 'beast' ? BEAST_START : INITIAL_BAFFLES);
  for (const b of start) {
    placePiece(b.id, b.x, b.y, b.rot || 0);
  }
  return run0;
}

function chimeraFootprint() {
  const extra = Math.max(0, run?.enhances?.chimera_grow || 0);
  const cells = [[0, 0], [1, 0], [2, 0], [3, 0]];
  for (let i = 0; i < extra; i++) cells.push([4 + i, 0]);
  return cells;
}

function starEffectOf(piece) {
  const b = BAFFLES[piece?.typeId];
  const star = piece?.star || 1;
  return b?.starEffects?.[star] || null;
}

function pieceCells(piece) {
  const foot = piece.typeId === 'chimera' ? chimeraFootprint() : BAFFLES[piece.typeId].footprint;
  return worldCells(piece.ox, piece.oy, foot, piece.rot);
}

function clearPieceFromGrid(uid) {
  const piece = run.pieces[uid];
  if (!piece) return;
  for (const c of pieceCells(piece)) {
    if (run.grid[c.y]?.[c.x] === uid) run.grid[c.y][c.x] = null;
  }
}

function stampPieceOnGrid(uid) {
  const piece = run.pieces[uid];
  const skip = new Set();
  if (GRAFTS[piece.typeId]) {
    for (const p of graftPointWorld(piece.typeId, piece.ox, piece.oy, piece.rot)) {
      skip.add(`${p.x},${p.y}`);
    }
  }
  for (const c of pieceCells(piece)) {
    if (skip.has(`${c.x},${c.y}`)) continue;
    run.grid[c.y][c.x] = uid;
  }
}

function canPlaceType(typeId, ox, oy, rot, ignoreUid = null) {
  const def = BAFFLES[typeId];
  if (!def) return false;
  const cells = worldCells(ox, oy, def.footprint, rot);
  if (!cellsInBounds(cells, GRID_W, GRID_H)) return false;
  if (GRAFTS[typeId]) {
    const pts = graftPointWorld(typeId, ox, oy, rot);
    const ptSet = new Set(pts.map((p) => `${p.x},${p.y}`));
    const host = chimeraPiece();
    if (!host || !pts.length) return false;
    const hostSet = new Set(pieceCells(host).map((c) => `${c.x},${c.y}`));
    const taken = graftPointKeys(ignoreUid);
    const seen = new Set();
    for (const p of pts) {
      const key = `${p.x},${p.y}`;
      if (!hostSet.has(key) || seen.has(key) || taken.has(key)) return false;
      seen.add(key);
    }
    for (const c of cells) {
      if (ptSet.has(`${c.x},${c.y}`)) continue;
      const occ = run.grid[c.y][c.x];
      if (occ != null && occ !== ignoreUid) return false;
    }
    return true;
  }
  for (const c of cells) {
    const occ = run.grid[c.y][c.x];
    if (occ != null && occ !== ignoreUid) return false;
  }
  return true;
}

function placePiece(typeId, ox, oy, rot = 0, extra = {}) {
  if (!canPlaceType(typeId, ox, oy, rot)) return null;
  const def = BAFFLES[typeId];
  const uid = nextUid++;
  run.pieces[uid] = {
    uid,
    typeId,
    ox,
    oy,
    rot,
    waveHits: 0, order: ++run.serial, star: 1,
    passUses: 0,
    ghostUntil: 0,
    locked: !!(extra.locked || def?.immovable),
    bossHazard: !!(extra.bossHazard || def?.bossHazard),
    petrified: !!extra.petrified,
    ...extra,
  };
  if (isBoneCallId(typeId)) {
    const floor = boneElimFloor(typeId);
    if ((run.pieces[uid].boneElim || 0) < floor) run.pieces[uid].boneElim = floor;
  }
  stampPieceOnGrid(uid);
  return uid;
}

function isPieceLocked(piece) {
  if (!piece) return true;
  if (piece.locked) return true;
  const def = BAFFLES[piece.typeId];
  return !!(def && def.immovable);
}

/** 清掉上一波 Boss 灾害（粘液/岩浆/石化） */
function clearBossHazards() {
  if (!run) return;
  const drop = [];
  for (const uid of Object.keys(run.pieces)) {
    const p = run.pieces[uid];
    if (!p) continue;
    if (p.bossHazard || BAFFLES[p.typeId]?.bossHazard) drop.push(Number(uid));
    else p.petrified = false;
  }
  for (const uid of drop) {
    clearPieceFromGrid(uid);
    delete run.pieces[uid];
  }
  run.lavaCells = [];
  run.lavaSet = new Set();
  run.pendingLavaDamage = 0;
  run.bossId = null;
}

function placeSlimeHazards(count = 3) {
  const spots = [];
  for (const rot of [0, 1]) {
    for (let y = 0; y < GRID_H; y++) {
      for (let x = 0; x < GRID_W; x++) {
        if (canPlaceType('slime_goo', x, y, rot)) spots.push({ x, y, rot });
      }
    }
  }
  shuffle(spots);
  let placed = 0;
  for (const s of spots) {
    if (placed >= count) break;
    if (!canPlaceType('slime_goo', s.x, s.y, s.rot)) continue;
    if (placePiece('slime_goo', s.x, s.y, s.rot, { locked: true, bossHazard: true })) {
      placed += 1;
    }
  }
  return placed;
}

function placeLavaBand() {
  const horizontal = Math.random() < 0.5;
  const cells = [];
  if (horizontal) {
    const y = 1 + Math.floor(Math.random() * Math.max(1, GRID_H - 2));
    for (let x = 0; x < GRID_W; x++) cells.push({ x, y });
  } else {
    const x = 1 + Math.floor(Math.random() * Math.max(1, GRID_W - 2));
    for (let y = 0; y < GRID_H; y++) cells.push({ x, y });
  }
  run.lavaCells = cells;
  run.lavaSet = new Set(cells.map((c) => `${c.x},${c.y}`));
}

function applyBossHazardsForWave() {
  clearBossHazards();
  const meta = waveBossMeta(run.wave);
  if (!meta) return null;
  run.bossId = meta.id;
  if (meta.id === 'medusa') {
    for (const uid of Object.keys(run.pieces)) {
      const p = run.pieces[uid];
      if (!p || p.bossHazard) continue;
      p.petrified = true;
    }
  } else if (meta.id === 'slime') {
    const n = placeSlimeHazards(3);
    if (n <= 0) console.warn('[Boss] 粘液块放置失败：检查 slime_goo 配表与空位');
  } else if (meta.id === 'dragon') {
    placeLavaBand();
  }
  return meta;
}

function tickLavaHazard(ball) {
  if (!run.lavaSet || run.lavaSet.size === 0) {
    ball.inLava = false;
    return;
  }
  const g = gridOrigin();
  const cx = Math.floor((ball.x - g.x) / g.cell);
  const cy = Math.floor((ball.y - g.y) / g.cell);
  const on = run.lavaSet.has(`${cx},${cy}`);
  if (on) {
    if (!ball.inLava) {
      ball.inLava = true;
      run.pendingLavaDamage = (run.pendingLavaDamage || 0) + 1;
      pushFloat(ball.x, ball.y - 10, '灼烧+1', '#ff7040');
    }
  } else {
    ball.inLava = false;
  }
}

function isPieceGhost(piece) {
  return (piece.ghostUntil || 0) > pieceTime();
}

/** 虚化恢复进度 0→1（虚化期间自下而上回色） */
function ghostRecoverT(piece) {
  const until = piece.ghostUntil || 0;
  const now = pieceTime();
  if (until <= 0 || now >= until) return 1;
  const dur = Math.max(0.05, piece.ghostDur || 1);
  const start = piece.ghostStart != null ? piece.ghostStart : until - dur;
  return Math.max(0, Math.min(1, (now - start) / dur));
}

/**
 * 可虚化挡板的「本色剩余」：每次命中掉 1/n，虚化后按恢复进度回色。
 * n = ghostAfterHits
 */
function baffleColorRemain(piece, def) {
  const bal = hitBalanceOf(def);
  const n = bal.ghostAfterHits || 0;
  if (n <= 0) return 1;
  if (isPieceGhost(piece)) return ghostRecoverT(piece);
  const hits = Math.min(n, piece.waveHits || 0);
  return Math.max(0, 1 - hits / n);
}

/** 虚化瞬间：仅作用该挡板的轻微镜碎 */
function spawnMirrorShatter(piece) {
  const g = gridOrigin();
  const cells = pieceCells(piece);
  const b = pixelBounds(cells, g.x, g.y, g.cell);
  const shards = [];
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
    shards.push({
      ang,
      ox: (Math.random() - 0.5) * b.w * 0.35,
      oy: (Math.random() - 0.5) * b.h * 0.35,
      len: 5 + Math.random() * 9,
      spin: (Math.random() - 0.5) * 10,
      rot: Math.random() * Math.PI,
    });
  }
  const cracks = [];
  for (let i = 0; i < 5; i++) {
    cracks.push({
      a: (i / 5) * Math.PI + Math.random() * 0.4,
      len: Math.min(b.w, b.h) * (0.28 + Math.random() * 0.35),
    });
  }
  piece.shatterFx = {
    start: pieceTime(),
    life: 0.5,
    maxLife: 0.5,
    cx: b.x + b.w / 2,
    cy: b.y + b.h / 2,
    shards,
    cracks,
  };
}

function updateShatterFx(dt) {
  if (!run?.pieces) return;
  for (const uid of Object.keys(run.pieces)) {
    const fx = run.pieces[uid].shatterFx;
    if (!fx) continue;
    fx.life -= dt;
    if (fx.life <= 0) run.pieces[uid].shatterFx = null;
  }
}

function drawMirrorShatter(fx) {
  if (!fx || fx.life <= 0) return;
  const t = 1 - fx.life / fx.maxLife;
  const fade = Math.max(0, fx.life / fx.maxLife);
  ctx.save();
  ctx.translate(fx.cx, fx.cy);
  // 裂纹
  ctx.strokeStyle = `rgba(220,240,255,${0.85 * fade})`;
  ctx.lineWidth = 1.2;
  for (const c of fx.cracks) {
    const L = c.len * (0.7 + t * 0.5);
    ctx.beginPath();
    ctx.moveTo(-Math.cos(c.a) * L * 0.15, -Math.sin(c.a) * L * 0.15);
    ctx.lineTo(Math.cos(c.a) * L, Math.sin(c.a) * L);
    ctx.stroke();
  }
  // 碎片外飞
  for (const s of fx.shards) {
    const d = t * (10 + s.len);
    const x = s.ox + Math.cos(s.ang) * d;
    const y = s.oy + Math.sin(s.ang) * d;
    const rot = s.rot + s.spin * t;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = 0.75 * fade;
    ctx.strokeStyle = '#e8f4ff';
    ctx.fillStyle = 'rgba(180,210,230,0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-s.len * 0.35, -2);
    ctx.lineTo(s.len * 0.45, 0);
    ctx.lineTo(-s.len * 0.2, 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  // 一瞬闪光
  if (t < 0.18) {
    ctx.globalAlpha = (1 - t / 0.18) * 0.45;
    ctx.fillStyle = '#f0f8ff';
    ctx.beginPath();
    ctx.arc(0, 0, 8 + t * 20, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** 灰底 + 自下而上本色剩余比例（命中掉色 / 虚化回色共用） */
function drawBaffleColorRemain(def, cells, gx, gy, cell, img, remain, softGhost) {
  const grey = softGhost ? '#6d829466' : '#6d829488';
  const bounds = drawPieceShape(ctx, def.shape, cells, gx, gy, cell, grey, true);
  if (img) {
    withPieceClip(ctx, def.shape, cells, gx, gy, cell, (b) => {
      drawBaffleSprite(ctx, img, b.x, b.y, b.w, b.h, softGhost ? 0.2 : 0.28);
    });
  }
  if (remain > 0.001) {
    ctx.save();
    const rh = bounds.h * remain;
    ctx.beginPath();
    ctx.rect(bounds.x - 1, bounds.y + bounds.h - rh, bounds.w + 2, rh + 1);
    ctx.clip();
    drawPieceShape(ctx, def.shape, cells, gx, gy, cell, def.color, false);
    if (img) {
      withPieceClip(ctx, def.shape, cells, gx, gy, cell, (b) => {
        drawBaffleSprite(ctx, img, b.x, b.y, b.w, b.h, false);
      });
    }
    strokePieceShape(ctx, def.shape, cells, gx, gy, cell, false);
    ctx.restore();
  }
  strokePieceShape(ctx, def.shape, cells, gx, gy, cell, remain < 0.99);
  return bounds;
}

function pieceTime() {
  return run?.clock || 0;
}

function movePiece(uid, ox, oy, rot = null) {
  const piece = run.pieces[uid];
  if (!piece) return false;
  const newRot = rot == null ? piece.rot : rot;
  if (piece.typeId === 'chimera') {
    if (newRot !== piece.rot) return false;
    return moveChimeraGroup(piece, ox, oy);
  }
  if (!canPlaceType(piece.typeId, ox, oy, newRot, uid)) return false;
  clearPieceFromGrid(uid);
  piece.ox = ox;
  piece.oy = oy;
  piece.rot = newRot;
  stampPieceOnGrid(uid);
  return true;
}

function tutorialFinished() {
  try { return localStorage.getItem(TUTORIAL_KEY) === '1'; } catch { return false; }
}

function hideTutorial() {
  document.getElementById('tutorial')?.classList.add('hidden');
}

function stopTutorial(markDone) {
  tutorial = null;
  hideTutorial();
  if (markDone) {
    try { localStorage.setItem(TUTORIAL_KEY, '1'); } catch { /* ignore */ }
  }
}

function startTutorial() {
  if (tutorialFinished()) return;
  tutorial = { step: 1, aim0: null };
  renderTutorial();
}

function setTutorialStep(step) {
  if (!tutorial || tutorial.step === step) return;
  tutorial.step = step;
  if (step === 2 && run) tutorial.aim0 = run.aimAngle;
  renderTutorial();
}

function phoneRectOf(node) {
  if (!node || node.classList?.contains('hidden')) return null;
  const phone = document.querySelector('.phone')?.getBoundingClientRect();
  const rect = node.getBoundingClientRect();
  if (!phone || rect.width < 2 || rect.height < 2) return null;
  return {
    left: rect.left - phone.left,
    top: rect.top - phone.top,
    width: rect.width,
    height: rect.height,
  };
}

function unionPhoneRects(a, b) {
  if (!a) return b;
  if (!b) return a;
  const left = Math.min(a.left, b.left);
  const top = Math.min(a.top, b.top);
  const right = Math.max(a.left + a.width, b.left + b.width);
  const bottom = Math.max(a.top + a.height, b.top + b.height);
  return { left, top, width: right - left, height: bottom - top };
}

function tutorialTargetRect(step) {
  if (step === 6) {
    return unionPhoneRects(
      phoneRectOf(document.getElementById('game')),
      phoneRectOf(document.getElementById('popup-place')?.querySelector('.popup-card')),
    );
  }
  return phoneRectOf(TUTORIAL_STEPS[step]?.target?.());
}

function renderTutorial() {
  const root = document.getElementById('tutorial');
  const hole = document.getElementById('tutorial-hole');
  const arrow = document.getElementById('tutorial-arrow');
  const stepEl = document.getElementById('tutorial-step');
  const textEl = document.getElementById('tutorial-text');
  if (!root || !hole || !arrow || !stepEl || !textEl) return;
  if (!tutorial || state === 'title' || state === 'result') {
    root.classList.add('hidden');
    return;
  }
  const waiting = state === 'flying' || state === 'clash' || state === 'strategy';
  if (waiting) {
    root.classList.add('hidden');
    return;
  }
  const spec = TUTORIAL_STEPS[tutorial.step];
  const rect = tutorialTargetRect(tutorial.step);
  if (!spec || !rect) {
    root.classList.add('hidden');
    return;
  }
  root.classList.remove('hidden');
  stepEl.textContent = `${tutorial.step}/8`;
  textEl.textContent = spec.text;
  const pad = tutorial.step === 2 || tutorial.step >= 7 ? 4 : 6;
  hole.style.left = `${rect.left - pad}px`;
  hole.style.top = `${rect.top - pad}px`;
  hole.style.width = `${rect.width + pad * 2}px`;
  hole.style.height = `${rect.height + pad * 2}px`;
  const phoneH = document.querySelector('.phone')?.getBoundingClientRect().height || 640;
  const holeMid = rect.top + rect.height / 2;
  const card = root.querySelector('.tutorial-card');
  if (holeMid > phoneH * 0.48) {
    card.style.top = '12px';
    card.style.bottom = 'auto';
    arrow.style.top = `${Math.max(8, rect.top - 22)}px`;
    arrow.style.transform = 'none';
  } else {
    card.style.top = 'auto';
    card.style.bottom = '16px';
    arrow.style.top = `${rect.top + rect.height + 6}px`;
    arrow.style.transform = 'rotate(180deg)';
  }
  arrow.style.left = `${rect.left + rect.width / 2 - 10}px`;
}

function syncTutorial() {
  if (!tutorial) return;
  if (run && run.factionId && run.factionId !== 'human') {
    stopTutorial(false);
    return;
  }
  if (tutorial.step === 1 && state === 'rest' && run?.factionId === 'human') setTutorialStep(2);
  if (tutorial.step === 2 && run && tutorial.aim0 != null && Math.abs((run.aimAngle || 0) - tutorial.aim0) > 0.12) {
    setTutorialStep(3);
  }
  if (tutorial.step === 3 && (state === 'flying' || state === 'muster' || state === 'clash')) {
    if (state === 'muster') setTutorialStep(4);
  }
  if (tutorial.step <= 3 && state === 'muster') setTutorialStep(4);
  if (tutorial.step <= 4 && state === 'rogue') setTutorialStep(5);
  if (tutorial.step === 5 && state === 'place') setTutorialStep(6);
  if (tutorial.step === 6 && state === 'rogue') setTutorialStep(5);
  if (tutorial.step <= 6 && state === 'rest' && (run?.wave || 0) >= 2) setTutorialStep(7);
  renderTutorial();
}

function showScreen(name) {
  el.screenTitle.classList.toggle('hidden', name !== 'title');
  el.screenFaction.classList.toggle('hidden', name !== 'faction');
  el.screenBattle.classList.toggle('hidden', name !== 'battle' && name !== 'rogue' && name !== 'place' && name !== 'muster' && name !== 'strategy');
  el.screenResult.classList.toggle('hidden', name !== 'result');
  el.popupRogue.classList.toggle('hidden', name !== 'rogue');
  el.popupPlace.classList.toggle('hidden', name !== 'place');
  el.popupMuster?.classList.toggle('hidden', name !== 'muster');
  if (
    name === 'rogue' || name === 'place' || name === 'muster' || name === 'strategy'
    || name === 'battle' || name === 'rest' || name === 'flying' || name === 'clash'
  ) {
    el.screenBattle.classList.remove('hidden');
    el.screenTitle.classList.add('hidden');
    el.screenFaction.classList.add('hidden');
    el.screenResult.classList.add('hidden');
  }
}

function setHint(text) {
  el.hint.textContent = text;
}

const STRATEGY_CARDS = {
  immortal_spring: {
    id: 'immortal_spring',
    name: '不朽之泉',
    desc: '每波结束后基地生命上限 +2，并恢复 2 点生命。不能超过新的生命上限。',
  },
  lone_hero: {
    id: 'lone_hero',
    name: '孤胆英雄',
    desc: '场上只有一名存活单位且该单位是英雄时，本波攻击力 +5、生命值 +30。召唤或上场其他单位后失效。',
  },
  skill_echo: {
    id: 'skill_echo',
    name: '技能回响',
    desc: '同波次内，任意单位释放技能后，下一次技能范围 +20%。最多储存 3 层，波次结束清空。',
  },
  mana_haste: {
    id: 'mana_haste',
    name: '魔能加速',
    desc: '本波无法释放技能。每触发一次对应技能挡板，攻速 +50%。最多 3 层，波次结束清空。',
  },
};
const STRATEGY_OFFER_WAVES = [3, 8, 15];
const HERO_UNIT_IDS = new Set(['blademaster', 'lich', 'mage', 'chimera']);
const BLOCKED_HERO_SKILLS = {
  whirlwind: 0,
  whirlwindQueue: [],
  leap: 0,
  leapMul: 1.2,
  leapCharges: [],
  stormBoost: 0,
  echoRangeMul: 1,
};

function selfHpMax() {
  return Math.max(1, run?.selfHpMax || SELF_HP_MAX);
}

function ensureStrategyState() {
  if (!run) return;
  if (!Array.isArray(run.strategyCards)) run.strategyCards = [];
  if (!Array.isArray(run.strategyActive)) run.strategyActive = [];
  if (!run.strategyFx) run.strategyFx = { echoStacks: 0, hasteStacks: 0 };
  if (run.selfHpMax == null) run.selfHpMax = SELF_HP_MAX;
}

function hasActiveStrategy(id) {
  ensureStrategyState();
  return !!(run && run.strategyActive.includes(id));
}

function activateStrategyCards() {
  ensureStrategyState();
  run.strategyActive = run.strategyCards.slice();
}

function clearStrategyWaveFx() {
  ensureStrategyState();
  run.strategyFx.echoStacks = 0;
  run.strategyFx.hasteStacks = 0;
}

function echoRangeMul() {
  if (!hasActiveStrategy('skill_echo')) return 1;
  const stacks = Math.max(0, Math.min(3, run.strategyFx.echoStacks || 0));
  return 1 + 0.2 * stacks;
}

function noteSkillReleased(u) {
  if (!hasActiveStrategy('skill_echo')) return;
  run.strategyFx.echoStacks = Math.min(3, (run.strategyFx.echoStacks || 0) + 1);
  if (u) pushFloat(u.x, u.y - 28, `技能回响×${run.strategyFx.echoStacks}`, '#f0d060');
}

function manaHasteBlocksSkills() {
  return hasActiveStrategy('mana_haste');
}

function manaHasteSpeed() {
  if (!hasActiveStrategy('mana_haste')) return 1;
  const stacks = Math.max(0, Math.min(3, run.strategyFx.hasteStacks || 0));
  return 1 + 0.5 * stacks;
}

function noteManaHasteTrigger(fx, fy) {
  if (!hasActiveStrategy('mana_haste')) return;
  run.strategyFx.hasteStacks = Math.min(3, (run.strategyFx.hasteStacks || 0) + 1);
  pushFloat(fx, fy, `魔能加速×${run.strategyFx.hasteStacks}`, '#c9b6ff');
}

function refreshUnitHaste(u) {
  if (!u || u.side !== 'ally') return;
  if (u._strategyBaseInterval == null) {
    u._strategyBaseInterval = u._baseInterval != null && !u.status?.slow
      ? u._baseInterval
      : u.atkInterval;
  }
  const hasted = u._strategyBaseInterval / manaHasteSpeed();
  if (u.status?.slow) {
    u._baseInterval = hasted;
    u.atkInterval = hasted / 0.7;
  } else {
    u.atkInterval = hasted;
  }
}

function refreshAllAllyHaste() {
  if (!run?.units) return;
  for (const u of run.units) refreshUnitHaste(u);
}

function livingAllies() {
  return (run?.units || []).filter((u) => u.side === 'ally' && u.hp > 0 && !u.dying);
}

function dropLoneHeroBuff(u) {
  if (!u?._loneHero) return;
  u.atk = Math.max(0, (u.atk || 0) - 5);
  u.maxHp = Math.max(1, (u.maxHp || 1) - 30);
  u.hp = Math.min(u.hp, u.maxHp);
  u.hpGhost = Math.min(u.hpGhost || u.hp, u.maxHp);
  u._loneHero = false;
}

function refreshLoneHero() {
  if (!run) return;
  const allies = livingAllies();
  const keep = hasActiveStrategy('lone_hero')
    && allies.length === 1
    && HERO_UNIT_IDS.has(allies[0].id)
    && allies[0]._loneHero;
  for (const u of run.units || []) {
    if (u._loneHero && (!keep || u !== allies[0])) dropLoneHeroBuff(u);
  }
}

function applyLoneHeroIfDue() {
  if (!hasActiveStrategy('lone_hero')) return;
  const allies = livingAllies();
  if (allies.length !== 1 || !HERO_UNIT_IDS.has(allies[0].id)) return;
  const u = allies[0];
  if (u._loneHero) return;
  u.atk = (u.atk || 0) + 5;
  u.hp = (u.hp || 0) + 30;
  u.maxHp = (u.maxHp || 0) + 30;
  u.hpGhost = u.hp;
  u._loneHero = true;
  pushFloat(u.x, u.y - 22, '孤胆英雄', '#ffe08a');
}

function applyImmortalSpring() {
  if (!hasActiveStrategy('immortal_spring')) return;
  run.selfHpMax = selfHpMax() + 2;
  run.selfHp = Math.min(run.selfHpMax, (run.selfHp || 0) + 2);
  pushFloat(ARENA.x + ARENA.w / 2, ARENA.y + 24, `不朽之泉 ${run.selfHp}/${run.selfHpMax}`, '#7dffc4');
}

function grantStrategyCard(id, activateNow = false) {
  ensureStrategyState();
  const card = STRATEGY_CARDS[id];
  if (!card) return false;
  if (run.strategyCards.includes(id)) return false;
  if (run.strategyCards.length >= 3) return false;
  run.strategyCards.push(id);
  if (activateNow) activateStrategyCards();
  return true;
}

function remainingStrategyIds() {
  ensureStrategyState();
  return Object.keys(STRATEGY_CARDS).filter((id) => !run.strategyCards.includes(id));
}

function offerStrategyIfDue(clearedWave) {
  if (!STRATEGY_OFFER_WAVES.includes(clearedWave)) return false;
  if ((run.strategyCards || []).length >= 3) return false;
  if (!remainingStrategyIds().length) return false;
  openStrategyPick();
  showScreen('battle');
  return true;
}

function finishWaveReward() {
  const cleared = run.wave;
  run.wave += 1;
  if (offerStrategyIfDue(cleared)) return;
  enterRest();
}

function openStrategyPick() {
  state = 'strategy';
  el.popupRogue?.classList.add('hidden');
  el.popupPlace?.classList.add('hidden');
  if (el.strategyPickList) {
    el.strategyPickList.innerHTML = '';
    for (const id of remainingStrategyIds()) {
      const card = STRATEGY_CARDS[id];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'strategy-pick-card';
      btn.innerHTML = `<strong>${card.name}</strong><span>${card.desc}</span>`;
      btn.addEventListener('click', () => pickStrategyCard(id));
      el.strategyPickList.appendChild(btn);
    }
  }
  el.popupStrategyPick?.classList.remove('hidden');
  setHint('选择一张策略卡，下一波生效');
  refreshHud();
}

function pickStrategyCard(id) {
  if (state !== 'strategy') return;
  if (!grantStrategyCard(id, false)) return;
  el.popupStrategyPick?.classList.add('hidden');
  setHint(`获得策略卡：${STRATEGY_CARDS[id].name}，下一波生效`);
  enterRest();
}

function skipStrategyPick() {
  if (state !== 'strategy') return;
  el.popupStrategyPick?.classList.add('hidden');
  setHint('已跳过策略卡');
  enterRest();
}

function refreshHud() {
  el.btnBag.disabled=state!=='rest';
  if (el.btnStrategy) el.btnStrategy.disabled = state !== 'rest';
  if (el.btnShop) el.btnShop.disabled = state !== 'rest';
  if (!run) return;
  const bossMeta = waveBossMeta(run.wave);
  el.waveLabel.textContent = bossMeta
    ? `第${run.wave}/${TOTAL_WAVES}波·${bossMeta.name}`
    : `第${run.wave}/${TOTAL_WAVES}波`;
  const hpMax = selfHpMax();
  if (el.selfHpText) el.selfHpText.textContent = `己 ${run.selfHp}/${hpMax}`;
  const enemyShown = shownEnemyHp();
  if (el.enemyHpText) el.enemyHpText.textContent = `敌 ${enemyShown}`;
  if (el.enemyHp) el.enemyHp.title = '仍能扣除我方基地生命的威胁';
  if (el.selfHpFill) el.selfHpFill.style.width = `${Math.max(0, Math.min(100, (run.selfHp / hpMax) * 100))}%`;
  const enemyMax = Math.max(1, run.enemyHpMax || run.enemyHp || 1);
  if (el.enemyHpFill) el.enemyHpFill.style.width = `${Math.max(0, Math.min(100, (enemyShown / enemyMax) * 100))}%`;
  if (el.btnSpeed) {
    el.btnSpeed.classList.toggle('speed-2', run.battleSpeed === 2);
    el.btnSpeed.setAttribute('aria-label', run.battleSpeed === 2 ? '2倍速' : '1倍速');
  }
  if (el.btnPause) el.btnPause.classList.toggle('active', !!run.paused);
  if (isBeastBoard()) {
    const dropping = state === 'flying';
    const nRail = run.rail?.balls?.length || 0;
    const nFall = (run.fallBalls || []).filter((b) => b.alive).length;
    const can = dropping ? nRail > 0 : (state === 'rest' && !run.fired);
    el.btnFire.disabled = !can;
    el.btnFire.classList.toggle('disabled', !can);
    el.btnFire.textContent = '';
    el.btnFire.setAttribute('aria-label', dropping ? '释放' : '上轨');
    const show = dropping && (nRail > 0 || nFall > 0);
    el.flightWrap.classList.toggle('hidden', !show);
    if (show) {
      el.flightFill.style.width = '100%';
      el.flightText.textContent = `轨道 ${nRail} · 下落 ${nFall}`;
    }
    return;
  }
  el.btnFire.textContent = '';
  el.btnFire.setAttribute('aria-label', '发射');
  const canFire = state === 'rest' && !run.fired && aimCanLaunch();
  el.btnFire.disabled = !canFire;
  el.btnFire.classList.toggle('disabled', !canFire);

  const liveCopies = (run.ballCopies || []).filter((c) => c.alive);
  const mainAlive = !!(run.ball && run.ball.alive);
  const flying = state === 'flying' && (mainAlive || liveCopies.length > 0);
  el.flightWrap.classList.toggle('hidden', !flying);
  if (flying) {
    const lead = mainAlive ? run.ball : liveCopies[0];
    const maxLife = Math.max(0.2, lead.lifeMax || RT.ballFlightTime);
    const ratio = Math.max(0, Math.min(1, lead.life / maxLife));
    el.flightFill.style.width = `${isUndeadBoard() && mainAlive ? 100 : ratio * 100}%`;
    el.flightText.textContent = isUndeadBoard() && mainAlive
      ? '碰到结束线结束'
      : (mainAlive
        ? `弹射 ${lead.life.toFixed(1)}s`
        : `分裂 ${lead.life.toFixed(1)}s`);
  }
}

function arenaGroundBand() {
  const top = ARENA.y + ARENA.h * ARENA_GROUND.topRatio;
  const bottom = ARENA.y + ARENA.h - ARENA_GROUND.bottomPad;
  return { top, bottom, mid: (top + bottom) / 2 };
}

/** 透视走廊：底边贴框，灭点在框外；左右为同一平面 */
function arenaPerspective() {
  const a = ARENA;
  const g = arenaGroundBand();
  const frameBot = a.y + a.h;
  const frameTop = a.y;
  const vpX = a.x + a.w * 0.5;
  const vpY = a.y - a.h * ARENA_PERSP.vpAbove;
  const botHalf = a.w * ARENA_PERSP.botHalfRatio;
  const botL = vpX - botHalf;
  const botR = vpX + botHalf;
  /** 过 (bot, 框底) → 灭点 的射线 */
  function edgeX(side, y) {
    const bot = side === 'l' ? botL : botR;
    const den = vpY - frameBot;
    const t = Math.abs(den) < 1e-6 ? 0 : (y - frameBot) / den;
    return bot + (vpX - bot) * t;
  }
  return {
    vpX,
    vpY,
    ground: g,
    frameBot,
    frameTop,
    botL,
    botR,
    edgeX,
  };
}

/** 敌怪右下出生框（与地面带求交，避免站进天空） */
function enemySpawnRect() {
  const a = ARENA;
  const g = arenaGroundBand();
  const pad = Math.min(ARENA_GROUND.sidePad, 8);
  const x2 = a.x + a.w - pad;
  const x1 = x2 - ENEMY_SPAWN_BOX.w;
  const y2 = Math.min(g.bottom, a.y + a.h - pad);
  const y1 = Math.max(g.top, y2 - ENEMY_SPAWN_BOX.h);
  return { x1, y1, x2, y2 };
}

/** 在右下框内随机取 n 点，尽量保持间距 */
function pickEnemySpawnPositions(n) {
  const r = enemySpawnRect();
  const bw = Math.max(1, r.x2 - r.x1);
  const bh = Math.max(1, r.y2 - r.y1);
  const area = bw * bh;
  let minD = Math.min(40, Math.max(16, Math.sqrt(area / Math.max(1, n)) * 0.75));
  const pts = [];

  function farEnough(x, y, dist) {
    const d2 = dist * dist;
    for (let i = 0; i < pts.length; i++) {
      const dx = pts[i].x - x;
      const dy = pts[i].y - y;
      if (dx * dx + dy * dy < d2) return false;
    }
    return true;
  }

  for (let i = 0; i < n; i++) {
    let placed = null;
    const tries = 48;
    for (let t = 0; t < tries; t++) {
      const x = r.x1 + Math.random() * bw;
      const y = r.y1 + Math.random() * bh;
      if (farEnough(x, y, minD)) {
        placed = { x, y };
        break;
      }
    }
    if (!placed) {
      // 放宽间距再试一轮
      const relax = minD * 0.55;
      for (let t = 0; t < tries; t++) {
        const x = r.x1 + Math.random() * bw;
        const y = r.y1 + Math.random() * bh;
        if (farEnough(x, y, relax)) {
          placed = { x, y };
          break;
        }
      }
    }
    if (!placed) {
      // 最后：网格抖动兜底，保证仍在框内
      const cols = Math.max(1, Math.ceil(Math.sqrt(n)));
      const rows = Math.max(1, Math.ceil(n / cols));
      const cx = i % cols;
      const cy = Math.floor(i / cols);
      placed = {
        x: r.x1 + ((cx + 0.3 + Math.random() * 0.4) / cols) * bw,
        y: r.y1 + ((cy + 0.3 + Math.random() * 0.4) / rows) * bh,
      };
    }
    pts.push(placed);
  }
  return pts;
}

/** 己方出生：左侧地面带，按 slot 错落（非随机） */
function arenaSpawnPos(side, slot, totalHint = 8) {
  const persp = arenaPerspective();
  const g = persp.ground;
  const n = Math.max(1, totalHint | 0);
  const pad = ARENA_GROUND.sidePad;
  const u = n <= 1 ? 0.5 : slot / (n - 1);
  const y = g.top + (g.bottom - g.top) * (0.2 + u * 0.65);
  const yRef = g.mid;
  if (side === 'enemy') {
    // 兼容旧调用：单点时仍走随机框中心附近
    const pts = pickEnemySpawnPositions(1);
    return pts[0];
  }
  const flatL = ARENA.x + pad + 4;
  const flatR = persp.edgeX('l', yRef) - 8;
  const flatW = Math.max(36, flatR - flatL);
  const x = flatR - 10 - u * (flatW - 20) - (u - 0.5) * 6;
  return {
    x: Math.max(flatL + 8, Math.min(flatR - 8, x)),
    y,
  };
}

function enemyForceOf(units) {
  return (units || []).reduce((sum, u) => {
    if (!u || u.side !== 'enemy' || u.dying || u.hp <= 0) return sum;
    return sum + Math.max(1, u.maxHp || u.hp || 1);
  }, 0);
}

/** 把本波可扣除我方生命的数值，按怪物生命上限分到每只怪身上。 */
function assignEnemyThreatShares(units, pool) {
  const enemies = (units || []).filter((u) => u && u.side === 'enemy');
  const total = enemies.reduce((sum, u) => sum + Math.max(1, u.maxHp || u.hp || 1), 0) || 1;
  let used = 0;
  enemies.forEach((u, i) => {
    const weight = Math.max(1, u.maxHp || u.hp || 1);
    const share = i === enemies.length - 1
      ? Math.max(0, pool - used)
      : Math.max(0, Math.round(pool * weight / total));
    u.threatShare = share;
    used += share;
  });
}

/** 敌方数字是仍能扣除我方生命的剩余威胁；怪物受伤或被击杀都会往下扣。 */
function shownEnemyHp() {
  if (!run) return 0;
  const enemies = (run.units || []).filter((u) => u && u.side === 'enemy');
  if (!enemies.length || enemies.every((u) => u.threatShare == null)) {
    return Math.max(0, run.enemyHp || 0);
  }
  let left = 0;
  for (const u of enemies) {
    if (u.dying || u.hp <= 0) continue;
    const share = Math.max(0, u.threatShare || 0);
    const maxHp = Math.max(1, u.maxHp || 1);
    left += share * Math.max(0, u.hp) / maxHp;
  }
  return Math.max(0, Math.round(left));
}

function spawnWaveEnemies() {
  const row = WAVE_TABLE[run.wave - 1];
  run.enemyHp = row.enemyHp;
  run.enemyHpMax = row.enemyHp;
  // �������������������������������������������
  run.baseBreachDamage = 0;
  const waveT = Math.max(0, Math.min(1, (run.wave - 1) / Math.max(1, TOTAL_WAVES - 1)));
  run.baseBreachCap = Math.max(1, Math.round(SELF_HP_MAX * (0.35 + waveT * 0.25)));
  const spawned = [];
  const total = row.enemies.reduce((n, e) => n + (e.count || 0), 0);
  const spots = pickEnemySpawnPositions(total);
  let slot = 0;
  for (const e of row.enemies) {
    const base = ENEMY_UNITS[e.id];
    if (!base) {
      console.warn(`[spawnWaveEnemies] 缺少敌人配表: ${e.id}`);
      continue;
    }
    const sc = e.scale || 1;
    // 角色成长以中速叠加，敌人表中的 3.3x～3.8x 会造成后期属性断层。
    // 保留波次和敌人数量，只将单位自身属性成长压缩到 72%。
    const matchedSc = 1 + Math.max(0, sc - 1) * 0.72;
    for (let i = 0; i < e.count; i++) {
      const pos = spots[slot] || pickEnemySpawnPositions(1)[0];
      spawned.push(makeUnit(base, 'enemy', {
        atk: Math.max(1, Math.round(base.atk * matchedSc)),
        def: Math.max(0, Math.round(base.def * matchedSc)),
        hp: Math.max(1, Math.round(base.hp * matchedSc)),
        moveSpeed: base.moveSpeed + (matchedSc - 1) * 4,
        atkInterval: Math.max(0.3, base.atkInterval - (matchedSc - 1) * 0.02),
        atkRange: base.atkRange,
        atkMul: base.atkMul,
        aoe: base.aoe,
        aoeMul: base.aoeMul,
        hitbox: { ...base.hitbox },
      }, pos.x, pos.y));
      slot++;
    }
  }
  run.units = spawned;
  run.enemyForceMax = enemyForceOf(spawned) || 1;
  assignEnemyThreatShares(spawned, Math.max(0, run.enemyHp || 0));
}

function pushFloat(x, y, text, color) {
  run.floats.push({ x, y, text, color, life: 0.9 });
}

const BEAST_GRID_DY = 36;

function gridOrigin() {
  const y = GRID.y + (isBeastBoard() ? BEAST_GRID_DY : 0);
  return { x: GRID.x, y, cell: GRID.cell };
}

function cellAt(px, py) {
  const g = gridOrigin();
  const cx = Math.floor((px - g.x) / g.cell);
  const cy = Math.floor((py - g.y) / g.cell);
  if (cx < 0 || cy < 0 || cx >= GRID_W || cy >= GRID_H) return null;
  return { x: cx, y: cy };
}

/** 发射点：棋盘底边外侧正中（不占格） */
function ballHome() {
  const g = gridOrigin();
  return {
    x: g.x + (GRID_W * g.cell) / 2,
    y: g.y + GRID_H * g.cell + BALL_R + 8,
  };
}

function speedLen(vx, vy) {
  return Math.hypot(vx, vy);
}

function keepSpeed(b) {
  let slow = 1;
  if (b.slowUntil && pieceTime() < b.slowUntil) slow = b.slowMul || 0.7;
  else {
    b.slowUntil = 0;
    b.slowMul = 1;
  }
  const target = RT.ballSpeed * (b.speedMul || 1) * slow;
  const sp = speedLen(b.vx, b.vy);
  if (sp < 1) {
    b.vx = Math.cos(run.aimAngle) * target;
    b.vy = Math.sin(run.aimAngle) * target;
    return;
  }
  b.vx = (b.vx / sp) * target;
  b.vy = (b.vy / sp) * target;
}

function boardRect(g) {
  return {
    left: g.x,
    right: g.x + GRID_W * g.cell,
    top: g.y,
    bottom: g.y + GRID_H * g.cell,
  };
}

function isUndeadBoard() {
  return run?.factionId === 'undead';
}

function isBeastBoard() {
  return run?.factionId === 'beast';
}

/** 九宫 1–9 从左到右、从上到下。十六宫按 4×4 同样编号。嵌合点随脚印一起旋转、归零。 */
const GRAFTS = {
  graft_bird: { kind: 'bird', points: [[1, 1]] },
  graft_mantis: { kind: 'mantis', points: [[0, 1]] },
  graft_wolf: { kind: 'wolf', points: [[1, 0]] },
  graft_bear: { kind: 'bear', points: [[1, 0], [2, 0]] },
  graft_hog: { kind: 'hog', points: [[0, 1]] },
};

const BEAST_RAIL_SPEED = 90;
const BEAST_GRAV = 520;
const BEAST_VY_MAX = 280;
const REBOUND = {
  rebound_weak: { mark: 'weak', speed: 170, label: '弱弹' },
  rebound_mid: { mark: 'mid', speed: 280, label: '中弹' },
  rebound_strong: { mark: 'strong', speed: 420, label: '强弹' },
};

function chimeraPiece() {
  if (!run?.pieces) return null;
  for (const piece of Object.values(run.pieces)) {
    if (piece.typeId === 'chimera') return piece;
  }
  return null;
}

function graftPointWorld(typeId, ox, oy, rot) {
  const spec = GRAFTS[typeId];
  const foot = BAFFLES[typeId]?.footprint;
  if (!spec || !foot) return [];
  const raw = foot.map(([x, y]) => rotateOffset(x, y, rot || 0));
  let minX = Infinity;
  let minY = Infinity;
  for (const p of raw) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
  }
  return spec.points.map(([x, y]) => {
    const p = rotateOffset(x, y, rot || 0);
    return { x: ox + p.x - minX, y: oy + p.y - minY };
  });
}

function graftPointKeys(ignoreUid = null) {
  const taken = new Set();
  if (!run?.pieces) return taken;
  for (const piece of Object.values(run.pieces)) {
    if (!GRAFTS[piece.typeId] || piece.uid === ignoreUid) continue;
    for (const p of graftPointWorld(piece.typeId, piece.ox, piece.oy, piece.rot)) {
      taken.add(`${p.x},${p.y}`);
    }
  }
  return taken;
}

function attachedGrafts(host) {
  if (!host) return [];
  const hostSet = new Set(pieceCells(host).map((c) => `${c.x},${c.y}`));
  const out = [];
  for (const piece of Object.values(run.pieces)) {
    if (!GRAFTS[piece.typeId]) continue;
    const pts = graftPointWorld(piece.typeId, piece.ox, piece.oy, piece.rot);
    if (pts.length && pts.every((c) => hostSet.has(`${c.x},${c.y}`))) out.push(piece);
  }
  return out;
}

function chimeraGroupFits(piece, ox, oy) {
  const dx = ox - piece.ox;
  const dy = oy - piece.oy;
  const grafts = attachedGrafts(piece);
  const ignore = new Set([piece.uid, ...grafts.map((g) => g.uid)]);
  const hostCells = worldCells(ox, oy, chimeraFootprint(), piece.rot);
  if (!cellsInBounds(hostCells, GRID_W, GRID_H)) return false;
  const hostSet = new Set(hostCells.map((c) => `${c.x},${c.y}`));
  const used = new Set(hostSet);
  for (const c of hostCells) {
    const occ = run.grid[c.y][c.x];
    if (occ != null && !ignore.has(occ)) return false;
  }
  const pointUsed = new Set();
  for (const g of grafts) {
    const cells = worldCells(g.ox + dx, g.oy + dy, BAFFLES[g.typeId].footprint, g.rot);
    if (!cellsInBounds(cells, GRID_W, GRID_H)) return false;
    const pts = graftPointWorld(g.typeId, g.ox + dx, g.oy + dy, g.rot);
    const ptSet = new Set(pts.map((c) => `${c.x},${c.y}`));
    if (!pts.length || pts.some((c) => !hostSet.has(`${c.x},${c.y}`))) return false;
    for (const p of pts) {
      const key = `${p.x},${p.y}`;
      if (pointUsed.has(key)) return false;
      pointUsed.add(key);
    }
    for (const c of cells) {
      const key = `${c.x},${c.y}`;
      if (ptSet.has(key)) continue;
      if (used.has(key)) return false;
      const occ = run.grid[c.y][c.x];
      if (occ != null && !ignore.has(occ)) return false;
      used.add(key);
    }
  }
  return true;
}

function moveChimeraGroup(piece, ox, oy) {
  if (ox === piece.ox && oy === piece.oy) return true;
  if (!chimeraGroupFits(piece, ox, oy)) return false;
  const dx = ox - piece.ox;
  const dy = oy - piece.oy;
  const grafts = attachedGrafts(piece);
  clearPieceFromGrid(piece.uid);
  for (const g of grafts) clearPieceFromGrid(g.uid);
  piece.ox = ox;
  piece.oy = oy;
  for (const g of grafts) {
    g.ox += dx;
    g.oy += dy;
  }
  stampPieceOnGrid(piece.uid);
  for (const g of grafts) stampPieceOnGrid(g.uid);
  return true;
}

/** 一份嵌合成长。act/step 为 1 是原本；倍化另加一份 act=3、step=3，不改原本那份。 */
function addGraftGrowth(kind, n, act, step, into) {
  if (kind === 'bird') {
    if (n < act) return;
    const layers = Math.floor((n - act) / step);
    into.cut += Math.min(0.2, 0.1 + 0.025 * layers);
  } else if (kind === 'mantis') {
    if (n < act) return;
    into.rangeAdd += 0.25;
  } else if (kind === 'wolf') {
    if (n < act) return;
    into.atk += 1 + Math.floor((n - act) / (3 * step));
  } else if (kind === 'bear') {
    if (n < act) return;
    into.hp += 5 + 3 * Math.floor((n - act) / step);
  } else if (kind === 'hog') {
    if (n < 5 * act) return;
    into.thorns += 0.1;
  }
}

function chimeraStats() {
  const host = chimeraPiece();
  const def = UNITS.chimera;
  const n = host ? (host.devour || 0) : 0;
  const doubled = (run?.enhances?.chimera_double || 0) > 0;
  let atk = def?.atk || 0;
  let hp = def?.hp || 0;
  let range = def?.atkRange || 0;
  const bonus = { cut: 0, rangeAdd: 0, atk: 0, hp: 0, thorns: 0 };
  const parts = [];
  if (host) {
    const seenKind = new Set();
    for (const g of attachedGrafts(host)) {
      const kind = GRAFTS[g.typeId].kind;
      if (seenKind.has(kind)) continue;
      seenKind.add(kind);
      parts.push(kind);
      addGraftGrowth(kind, n, 1, 1, bonus);
      if (doubled) addGraftGrowth(kind, n, 3, 3, bonus);
    }
  }
  return {
    atk: atk + bonus.atk,
    def: def?.def || 0,
    hp: hp + bonus.hp,
    atkRange: range * (1 + bonus.rangeAdd),
    meleeCut: bonus.cut,
    thorns: bonus.thorns,
    parts,
    devour: n,
  };
}

function findGraftSpot(typeId) {
  for (const rot of [0]) {
    for (let y = 0; y < GRID_H; y++) {
      for (let x = 0; x < GRID_W; x++) {
        if (canPlaceType(typeId, x, y, rot)) return { x, y, rot };
      }
    }
  }
  return null;
}

function rogueTitleEl() {
  return el.popupRogue?.querySelector('h2') || null;
}

function rogueCardChrome() {
  return `<span class="rc-shadow" aria-hidden="true"></span>
    <span class="rc-bg" aria-hidden="true"></span>
    <span class="rc-frame" aria-hidden="true"></span>
    <span class="rc-action" aria-hidden="true"></span>
    <span class="rc-div" aria-hidden="true"></span>
    <span class="rc-hi rc-hi-tl" aria-hidden="true"></span>
    <span class="rc-hi rc-hi-tr" aria-hidden="true"></span>
    <span class="rc-hi rc-hi-bl" aria-hidden="true"></span>
    <span class="rc-hi rc-hi-br" aria-hidden="true"></span>
    <span class="rc-select" aria-hidden="true"></span>`;
}

function openGraftPick() {
  const ids = ['graft_bird', 'graft_mantis', 'graft_wolf', 'graft_bear', 'graft_hog'];
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = ids[i];
    ids[i] = ids[j];
    ids[j] = tmp;
  }
  showScreen('rogue');
  state = 'graft';
  el.rogueRefresh.hidden=true;
  const title = rogueTitleEl();
  if (title) title.textContent = '选择嵌合';
  el.rogueSkip?.classList.add('hidden');
  el.rogueOptions.innerHTML = '';
  for (const id of ids.slice(0, 3)) {
    const b = BAFFLES[id];
    const btn = document.createElement('div');
    btn.className = `option-card rogue-card build-${b.buildTag || 'none'}`;
    btn.innerHTML = `${rogueCardChrome()}<span class="rc-slot"><span class="swatch" style="background:${b.color}"></span></span><strong>${b.name}</strong><small>${b.desc}</small>`;
    btn.addEventListener('click', () => chooseGraft(id));
    el.rogueOptions.appendChild(btn);
  }
  setHint('选一个嵌合。嵌合点叠在奇美拉上，之后可以拖这块嵌合改位置');
  refreshHud();
}

function chooseGraft(id) {
  if (state !== 'graft') return;
  const spot = findGraftSpot(id);
  if (!spot) {
    setHint('这块嵌合放不下');
    return;
  }
  placePiece(id, spot.x, spot.y, spot.rot);
  el.rogueSkip?.classList.remove('hidden');
  const title = rogueTitleEl();
  if (title) title.textContent = '选一个挡板';
  enterRest();
}

function beastRailY(g) {
  return g.y - 16;
}

function beastKillY(g) {
  return g.y + GRID_H * g.cell;
}

function ballHitsCell(ball, cx, cy, g) {
  const x = g.x + cx * g.cell;
  const y = g.y + cy * g.cell;
  const nx = Math.max(x, Math.min(ball.x, x + g.cell));
  const ny = Math.max(y, Math.min(ball.y, y + g.cell));
  const dx = ball.x - nx;
  const dy = ball.y - ny;
  return dx * dx + dy * dy <= ball.r * ball.r;
}

function isDevourPiece(piece) {
  if (!piece) return false;
  if (piece.typeId === 'chimera') return true;
  if (!GRAFTS[piece.typeId]) return false;
  const host = chimeraPiece();
  return !!host && attachedGrafts(host).some((g) => g.uid === piece.uid);
}

function beastPickPiece(cx, cy) {
  let graft = null;
  for (const piece of Object.values(run.pieces)) {
    if (!GRAFTS[piece.typeId]) continue;
    const pts = graftPointWorld(piece.typeId, piece.ox, piece.oy, piece.rot);
    if (pts.some((p) => p.x === cx && p.y === cy)) graft = piece;
  }
  if (graft) return graft;
  const uid = run.grid[cy]?.[cx];
  return uid != null ? run.pieces[uid] : null;
}

function devourMarble(ball) {
  const host = chimeraPiece();
  if (!host) return;
  host.devour = (host.devour || 0) + 1;
  pushFloat(ball.x, ball.y - 14, `吞噬 ${host.devour}`, '#f0d2a0');
}

function spawnBlankAtPiece(piece, g, source) {
  const bounds = pixelBounds(pieceCells(piece), g.x, g.y, g.cell);
  run.bornBalls = run.bornBalls || [];
  run.bornBalls.push({
    x: bounds.x + bounds.w / 2,
    y: bounds.y + bounds.h / 2,
    vx: 0,
    vy: Math.max(40, source?.vy || 40),
    r: BALL_R,
    alive: true,
    blank: true,
    reboundMarks: {
      weak: !!source?.reboundMarks?.weak,
      mid: !!source?.reboundMarks?.mid,
      strong: !!source?.reboundMarks?.strong,
    },
    passTouch: new Set([piece.uid]),
  });
}

function beastTouchBall(ball, g) {
  const uids = resolveNearbyUids(ball, run.grid, g.x, g.y, g.cell, GRID_W, GRID_H);
  let eat = false;
  const passes = [];
  const reboundHits = [];
  for (const uid of uids) {
    const piece = run.pieces[uid];
    if (!piece) continue;
    if (piece.typeId === 'plus_one' && isPieceGhost(piece)) continue;
    let hit = false;
    for (const c of pieceCells(piece)) {
      if (ballHitsCell(ball, c.x, c.y, g)) {
        hit = true;
        break;
      }
    }
    if (!hit) continue;
    if (isDevourPiece(piece)) eat = true;
    else if (piece.typeId === 'plus_one' || piece.typeId === 'pair') passes.push(piece);
    else if (REBOUND[piece.typeId]) reboundHits.push(piece);
  }
  if (eat) {
    devourMarble(ball);
    return true;
  }
  if (!ball.reboundMarks) ball.reboundMarks = {};
  if (!ball.reboundTouch) ball.reboundTouch = new Set();
  const touching = new Set(reboundHits.map((p) => p.uid));
  for (const uid of [...ball.reboundTouch]) {
    if (!touching.has(uid)) ball.reboundTouch.delete(uid);
  }
  let bounce = null;
  for (const piece of reboundHits) {
    if (ball.reboundTouch.has(piece.uid)) continue;
    const spec = REBOUND[piece.typeId];
    if (ball.reboundMarks[spec.mark]) continue;
    if (!bounce || spec.speed > REBOUND[bounce.typeId].speed) bounce = piece;
  }
  for (const piece of reboundHits) ball.reboundTouch.add(piece.uid);
  const falling = (ball.vy || 0) > 0;
  if (bounce) {
    const spec = REBOUND[bounce.typeId];
    ball.reboundMarks[spec.mark] = true;
    const ang = -Math.PI * (0.22 + Math.random() * 0.56);
    ball.vx = Math.cos(ang) * spec.speed;
    ball.vy = Math.sin(ang) * spec.speed;
    spawnBallFx('ring', ball.x, ball.y);
    pushFloat(ball.x, ball.y - 12, spec.label, '#f0c8a0');
  }
  if (!ball.passTouch) ball.passTouch = new Set();
  const passTouching = new Set(passes.map((p) => p.uid));
  for (const uid of [...ball.passTouch]) {
    if (!passTouching.has(uid)) ball.passTouch.delete(uid);
  }
  for (const piece of passes) {
    if (ball.passTouch.has(piece.uid)) continue;
    ball.passTouch.add(piece.uid);
    if (!falling) continue;
    spawnBlankAtPiece(piece, g, ball);
    if (piece.typeId === 'plus_one') {
      if (!isPieceGhost(piece) && (piece.passUses || 0) >= PLUS_ONE_USE_LIMIT) piece.passUses = 0;
      piece.passUses = (piece.passUses || 0) + 1;
      if (piece.passUses >= PLUS_ONE_USE_LIMIT) beginPieceGhost(piece, PLUS_ONE_GHOST_SEC, 'plus_oneUses');
    }
    pushFloat(ball.x, ball.y - 12, piece.typeId === 'pair' ? '成双' : '加一', '#f4efe4');
  }
  return false;
}

function startBeastDrop() {
  drag = null;
  setBagOpen(false);
  run.pendingSwarm = {};
  run.pendingScale = {};
  run.pendingCustom = [];
  run.hitCd = {};
  refreshPieceWaveState();
  run.ball = null;
  run.ballCopies = [];
  run.waveFx = emptyWaveFx();
  run.echoCharges = 0;
  run.heroSkills = { whirlwind: 0, whirlwindQueue: [], leap: 0, leapMul: 1.2, leapCharges: [], stormBoost: 0 };
  run.pendingLavaDamage = 0;
  const g = gridOrigin();
  run.rail = {
    x: g.x + (GRID_W * g.cell) / 2,
    dir: 1,
    balls: [{ blank: false }],
  };
  run.fallBalls = [];
  run.fired = true;
  state = 'flying';
  setHint('点击释放，弹珠从轨道当前位置下落');
  refreshHud();
}

function releaseBeastBall() {
  const rail = run.rail;
  if (!rail?.balls?.length) return;
  const spec = rail.balls.shift();
  const g = gridOrigin();
  run.fallBalls = run.fallBalls || [];
  run.fallBalls.push({
    x: rail.x,
    y: beastRailY(g),
    vx: 0,
    vy: 40,
    r: BALL_R,
    alive: true,
    blank: !!spec.blank,
    passTouch: new Set(),
  });
  refreshHud();
}

function beastFire() {
  if (!run || run.paused || state === 'graft') return;
  if (state === 'rest' && !run.fired) startBeastDrop();
  else if (state === 'flying') releaseBeastBall();
}

function updateBeastDrop(dt) {
  const g = gridOrigin();
  const rail = run.rail;
  if (rail?.balls?.length) {
    const left = g.x + BALL_R;
    const right = g.x + GRID_W * g.cell - BALL_R;
    rail.x += rail.dir * BEAST_RAIL_SPEED * dt;
    if (rail.x <= left) {
      rail.x = left;
      rail.dir = 1;
    }
    if (rail.x >= right) {
      rail.x = right;
      rail.dir = -1;
    }
  }
  const kill = beastKillY(g) + 4;
  const next = [];
  run.bornBalls = [];
  for (const ball of run.fallBalls || []) {
    if (!ball.alive) continue;
    ball.vy = Math.min(BEAST_VY_MAX, (ball.vy || 0) + BEAST_GRAV * dt);
    ball.x += (ball.vx || 0) * dt;
    ball.y += ball.vy * dt;
    const left = g.x + ball.r;
    const right = g.x + GRID_W * g.cell - ball.r;
    if (ball.x < left) {
      ball.x = left;
      ball.vx = Math.abs(ball.vx || 0);
    } else if (ball.x > right) {
      ball.x = right;
      ball.vx = -Math.abs(ball.vx || 0);
    }
    if (beastTouchBall(ball, g)) continue;
    if (ball.y - ball.r > kill) continue;
    next.push(ball);
  }
  if (run.bornBalls.length) next.push(...run.bornBalls);
  run.bornBalls = [];
  run.fallBalls = next;
  const railLeft = run.rail?.balls?.length || 0;
  if (!railLeft && !run.fallBalls.length) settleFlightAndClash();
}

function drawBeastRails() {
  if (!isBeastBoard() || state === 'clash' || state === 'muster') return;
  const g = gridOrigin();
  const y = beastRailY(g);
  const x0 = g.x;
  const x1 = g.x + GRID_W * g.cell;
  ctx.save();
  ctx.strokeStyle = '#e7b7b7';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x0, y);
  ctx.lineTo(x1, y);
  ctx.stroke();
  ctx.strokeStyle = '#3d6cff';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x0, beastKillY(g));
  ctx.lineTo(x1, beastKillY(g));
  ctx.stroke();
  ctx.restore();
  if (state === 'flying' && run.rail?.balls?.length) {
    const head = run.rail.balls[0];
    drawOneBall({
      x: run.rail.x,
      y,
      r: BALL_R,
      alive: true,
      blank: !!head.blank,
    });
    if (run.rail.balls.length > 1) {
      ctx.save();
      ctx.font = '11px sans-serif';
      ctx.fillStyle = '#f7fbff';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(`×${run.rail.balls.length}`, run.rail.x + 12, y - 8);
      ctx.restore();
    }
  }
}

function drawChimeraFigure(x, y, h, kinds) {
  const set = new Set(kinds || []);
  const s = (h || 46) / 46;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineWidth = 1.4;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#2a241c';
  ctx.fillStyle = set.has('bear') ? '#c4895a' : '#d7c4a8';
  ctx.beginPath();
  ctx.moveTo(-5, -8);
  ctx.lineTo(-7, 0);
  ctx.moveTo(5, -8);
  ctx.lineTo(7, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, -16, set.has('bear') ? 11 : 8, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -30, set.has('bear') ? 7 : 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (set.has('wolf')) {
    ctx.beginPath();
    ctx.moveTo(-5, -34);
    ctx.lineTo(-8, -40);
    ctx.lineTo(-2, -34);
    ctx.moveTo(5, -34);
    ctx.lineTo(8, -40);
    ctx.lineTo(2, -34);
    ctx.moveTo(4, -30);
    ctx.lineTo(10, -28);
    ctx.stroke();
  }
  if (set.has('bird')) {
    ctx.fillStyle = '#7ec8e3';
    ctx.beginPath();
    ctx.moveTo(-6, -18);
    ctx.lineTo(-20, -24);
    ctx.lineTo(-8, -12);
    ctx.closePath();
    ctx.moveTo(6, -18);
    ctx.lineTo(20, -24);
    ctx.lineTo(8, -12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  if (set.has('mantis')) {
    ctx.strokeStyle = '#6fbf4a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, -20);
    ctx.lineTo(-16, -8);
    ctx.moveTo(6, -20);
    ctx.lineTo(16, -8);
    ctx.stroke();
  }
  if (set.has('hog')) {
    ctx.strokeStyle = '#6e6254';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-8, -22);
    ctx.lineTo(-14, -28);
    ctx.moveTo(0, -24);
    ctx.lineTo(0, -32);
    ctx.moveTo(8, -22);
    ctx.lineTo(14, -28);
    ctx.moveTo(-10, -12);
    ctx.lineTo(-16, -14);
    ctx.moveTo(10, -12);
    ctx.lineTo(16, -14);
    ctx.stroke();
  }
  ctx.restore();
}

/** 待机第 0 帧头顶到脚底注册点的像素高，用来把身体缩到和其他兵一样高 */
let chimeraFootSpan = 0;

function measureChimeraFootSpan(img) {
  if (chimeraFootSpan > 0) return chimeraFootSpan;
  const cell = CHIMERA_SHEET.cell;
  const footY = CHIMERA_SHEET.footY;
  const c = document.createElement('canvas');
  c.width = cell;
  c.height = cell;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0, cell, cell, 0, 0, cell, cell);
  const d = g.getImageData(0, 0, cell, cell).data;
  let top = footY;
  for (let y = 0; y < footY; y++) {
    let hit = false;
    for (let x = 0; x < cell; x++) {
      if (d[(y * cell + x) * 4 + 3] > 12) { hit = true; break; }
    }
    if (hit) { top = y; break; }
  }
  chimeraFootSpan = Math.max(1, footY - top);
  return chimeraFootSpan;
}

/**
 * 奇美拉对战帧。脚底注册点落到 (footX, footY)。
 * 无嵌合用本体表；有嵌合从后往前：鸟翼、背刺、身体、熊胸、头、出招前臂。
 * 狼首换掉默认头，镰臂换掉默认前臂。
 */
function drawChimeraBattle(footX, footY, bodyH, kinds, action, frame, flip) {
  const base = getImage(images, CHIMERA_SHEET.path);
  if (!base) return false;
  const cell = CHIMERA_SHEET.cell;
  const set = new Set(kinds || []);
  const layered = set.has('bird') || set.has('hog') || set.has('bear') || set.has('wolf') || set.has('mantis');
  const actionRow = {
    walk: CHIMERA_SHEET.walk,
    attack: CHIMERA_SHEET.attack,
    hit: CHIMERA_SHEET.hit,
    down: CHIMERA_SHEET.down,
  }[action] ?? CHIMERA_SHEET.idle;
  const s = bodyH / measureChimeraFootSpan(base);
  const dw = cell * s;
  const dh = cell * s;
  const dx0 = footX - CHIMERA_SHEET.footX * s;
  const dy0 = footY - CHIMERA_SHEET.footY * s;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (flip) {
    ctx.translate(footX, footY);
    ctx.scale(-1, 1);
    ctx.translate(-footX, -footY);
  }
  const blit = (img, col, row) => {
    ctx.drawImage(img, col * cell, row * cell, cell, cell, dx0, dy0, dw, dh);
  };
  if (!layered) {
    blit(base, frame, actionRow);
    ctx.restore();
    return true;
  }
  const parts = getImage(images, CHIMERA_PARTS.path);
  if (!parts) {
    blit(base, frame, actionRow);
    ctx.restore();
    return true;
  }
  const layer = (blockCol, blockRow) => blit(parts, blockCol + frame, blockRow + actionRow);
  if (set.has('bird')) layer(8, 5);
  if (set.has('hog')) layer(8, 15);
  layer(0, 0);
  if (set.has('bear')) layer(0, 15);
  if (set.has('wolf')) layer(8, 10);
  else layer(8, 0);
  if (set.has('mantis')) layer(0, 10);
  else layer(0, 5);
  ctx.restore();
  return true;
}

function chimeraHurting(u) {
  return u?.hurtAge != null && u.hurtAge < CHIMERA_SHEET.hitFrames * CHIMERA_HURT_FRAME;
}

function chimeraFrameAt(times, elapsedMs) {
  let acc = 0;
  for (let i = 0; i < times.length; i++) {
    acc += times[i];
    if (elapsedMs < acc) return i;
  }
  return times.length - 1;
}

/** 前四帧摊在前摇上，第 5 帧从后摇起点开始，正好是伤害落下的那一帧 */
function chimeraAttackCol(pose) {
  const pre = CHIMERA_ATTACK_MS.slice(0, CHIMERA_SHEET.hitFrame);
  const post = CHIMERA_ATTACK_MS.slice(CHIMERA_SHEET.hitFrame);
  if (pose.phase === 'windup') {
    const sum = pre.reduce((a, b) => a + b, 0);
    return chimeraFrameAt(pre, Math.min(0.999, pose.progress || 0) * sum);
  }
  if (pose.phase === 'recover') {
    const sum = post.reduce((a, b) => a + b, 0);
    return CHIMERA_SHEET.hitFrame + chimeraFrameAt(post, Math.min(0.999, pose.progress || 0) * sum);
  }
  return 0;
}

function chimeraIdleCol() {
  return Math.floor(performance.now() / 110) % CHIMERA_SHEET.idleFrames;
}

function chimeraWalkCol() {
  return Math.floor(performance.now() / CHIMERA_WALK_MS) % CHIMERA_SHEET.walkFrames;
}

function chimeraDownCol(ageSec) {
  return chimeraFrameAt(CHIMERA_DOWN_MS, (ageSec || 0) * 1000);
}

function chimeraDownMs() {
  return CHIMERA_DOWN_MS.reduce((a, b) => a + b, 0);
}

const UNDEAD_GHOST_SEC = 10;
const DEATH_MOD_SKELETON_GHOST_SEC = 120;
const BONE_GHOST_SEC = 999;
const BONE_CALL_IDS = ['bone_call', 'bone_call_l', 'bone_call_4', 'bone_call_5'];
const BONE_DRAGON_FORMS = [
  { unitId: 'bonedragon', atk: 3, def: 0, hp: 20, splash: 0, drawScale: 1 },
  { unitId: 'bonedragon2', atk: 4, def: 0, hp: 30, splash: 0, drawScale: 1.15 },
  { unitId: 'bonedragon3', atk: 5, def: 0, hp: 50, splash: 0.2, drawScale: 1.35 },
  { unitId: 'bonedragon4', atk: 6, def: 0, hp: 80, splash: 0.5, drawScale: 1.55 },
];
const BONE_DRAGON_GRID = { cols: 8, rows: 3, crop: 'row' };

function boneDragonMeta(id) {
  const list = ASSET_PATHS.boneDragonSheets || [];
  for (const sheet of list) {
    if (sheet.unitId === id) return sheet;
  }
  return null;
}

const BONE_TIER_NEED = [0, 10, 40, 100];

function boneTier(elim) {
  const n = elim || 0;
  if (n >= 100) return 3;
  if (n >= 40) return 2;
  if (n >= 10) return 1;
  return 0;
}

function boneShapeTier(typeId) {
  const i = BONE_CALL_IDS.indexOf(typeId);
  return i < 0 ? 0 : i;
}

/** 直接摆上的高阶骨龙，计数至少到达这一阶的门槛 */
function boneElimFloor(typeId) {
  return BONE_TIER_NEED[boneShapeTier(typeId)] || 0;
}

function isBoneCallId(id) {
  return BONE_CALL_IDS.includes(id);
}
const UNDEAD_FLIGHT_CAP = 30;

/**
 * 棋盘墙：左右/顶常反弹；底边进盘后也反弹。
 * 仅「第一次从盘外射入」穿过底边时不弹，避免把球挡在外面。
 */
function bounceWalls(b, g) {
  const bb = boardRect(g);
  const left = bb.left + BALL_R;
  const right = bb.right - BALL_R;
  const top = bb.top + BALL_R;
  const bottom = bb.bottom - BALL_R;

  // 完全在盘外下方、尚未进盘：无墙，允许射入
  if (!b.enteredBoard && b.y > bb.bottom) return;

  // 第一次完整越过底边内侧后，才算进盘（之后底边可反弹）
  if (!b.enteredBoard && b.y < bottom) b.enteredBoard = true;

  let bounced = false;
  if (b.x < left) { b.x = left; b.vx = Math.abs(b.vx); bounced = true; }
  if (b.x > right) { b.x = right; b.vx = -Math.abs(b.vx); bounced = true; }
  if (b.y < top) { b.y = top; b.vy = Math.abs(b.vy); bounced = true; }
  if (b.enteredBoard && b.y > bottom) {
    if (isUndeadBoard()) {
      b.y = bottom;
      b.alive = false;
      b.endedOnLine = true;
      return 'end';
    }
    b.y = bottom;
    b.vy = -Math.abs(b.vy);
    bounced = true;
  }
  if (bounced && state === 'flying' && b.alive) spawnBallFx('ring', b.x, b.y);
  return '';
}

function applyShapeHits(ball, registerHit) {
  const g = gridOrigin();
  const uids = resolveNearbyUids(ball, run.grid, g.x, g.y, g.cell, GRID_W, GRID_H);
  const touchPass = new Set();
  for (const uid of uids) {
    const piece = run.pieces[uid];
    if (!piece) continue;
    if (isPieceGhost(piece)) continue;
    const baffle = BAFFLES[piece.typeId];
    if (!baffle) continue;
    const cells = pieceCells(piece);
    const hit = collideBallWithPiece(ball, baffle.shape, cells, g.x, g.y, g.cell);
    if (!hit) continue;

    // 亡灵：碰上就虚化 10 秒，并记一次碰撞，弹珠不反弹
    if (isUndeadBoard()) {
      touchPass.add(Number(uid));
      if (!piece.passInside) {
        piece.passInside = true;
        if (registerHit) {
          const wasPetrified = !!piece.petrified;
          onBallHitPiece(uid, ball);
          const touched = run.pieces[uid];
          if (touched && !wasPetrified) {
            beginPieceGhost(touched, UNDEAD_GHOST_SEC, 'touch');
          }
        }
      }
      continue;
    }

    // 穿行地块：不反弹，进入时触发一次
    if (baffle.hitMode === 'pass') {
      touchPass.add(Number(uid));
      if (!piece.passInside) {
        piece.passInside = true;
        if (registerHit) onBallHitPiece(uid, ball);
      }
      continue;
    }

    if (registerHit) onBallHitPiece(uid, ball);
    ball.vx = hit.vx;
    ball.vy = hit.vy;
    ball.x += hit.nx * hit.push;
    ball.y += hit.ny * hit.push;
    // 离开穿行标记在本帧末清理
    for (const id of Object.keys(run.pieces)) {
      const p = run.pieces[id];
      if (p && p.passInside && !touchPass.has(Number(id))) p.passInside = false;
    }
    return true;
  }
  for (const id of Object.keys(run.pieces)) {
    const p = run.pieces[id];
    if (p && p.passInside && !touchPass.has(Number(id))) p.passInside = false;
  }
  return false;
}

/** 预判线约 10 格路程；盘内至少走这么多才算可发射 */
const AIM_PREVIEW_CELLS = 10;
const AIM_MIN_INSIDE_CELLS = 0.6;

function predictPath(angle) {
  const home = ballHome();
  const ball = {
    x: home.x,
    y: home.y,
    vx: Math.cos(angle) * RT.ballSpeed,
    vy: Math.sin(angle) * RT.ballSpeed,
    r: BALL_R,
    enteredBoard: false,
  };
  const pts = [{ x: ball.x, y: ball.y }];
  const g = gridOrigin();
  const hitSet = new Set();
  const maxDist = g.cell * (isUndeadBoard() ? 80 : AIM_PREVIEW_CELLS);
  const minInside = g.cell * AIM_MIN_INSIDE_CELLS;
  let traveled = 0;
  let insideDist = 0;
  let blockedOut = false;
  const dt = 1 / 120;
  const step = RT.ballSpeed * dt;
  while (traveled < maxDist) {
    const ovx = ball.vx;
    const ovy = ball.vy;
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    traveled += step;
    const wall = bounceWalls(ball, g);
    if (wall === 'end') {
      pts.push({ x: ball.x, y: ball.y });
      break;
    }
    if (ball.vx !== ovx || ball.vy !== ovy) {
      pts.push({ x: ball.x, y: ball.y });
    }
    const uids = resolveNearbyUids(ball, run.grid, g.x, g.y, g.cell, GRID_W, GRID_H);
    for (const uid of uids) {
      const piece = run.pieces[uid];
      if (!piece || isPieceGhost(piece)) continue;
      const baffle = BAFFLES[piece.typeId];
      if (!baffle || baffle.hitMode === 'pass') continue; // 地块不折线
      const cells = pieceCells(piece);
      const hit = collideBallWithPiece(ball, baffle.shape, cells, g.x, g.y, g.cell);
      if (!hit) continue;
      if (isUndeadBoard()) {
        if (!hitSet.has(uid)) {
          hitSet.add(uid);
          pts.push({ x: ball.x, y: ball.y, hit: true, uid });
        }
        continue;
      }
      if (!hitSet.has(uid)) {
        hitSet.add(uid);
        pts.push({ x: ball.x, y: ball.y, hit: true, uid });
      }
      ball.vx = hit.vx;
      ball.vy = hit.vy;
      ball.x += hit.nx * hit.push;
      ball.y += hit.ny * hit.push;
      keepSpeed(ball);
      pts.push({ x: ball.x, y: ball.y });
      break;
    }
    keepSpeed(ball);

    if (ball.enteredBoard) {
      insideDist += step;
    } else if (ball.y > home.y + 1) {
      // 未完整进盘就被挡回盘外
      pts.push({ x: ball.x, y: ball.y });
      blockedOut = true;
      break;
    }
  }
  if (pts[pts.length - 1].x !== ball.x || pts[pts.length - 1].y !== ball.y) {
    pts.push({ x: ball.x, y: ball.y });
  }
  const canLaunch = ball.enteredBoard && insideDist >= minInside && !blockedOut;
  return { pts, hitSet, canLaunch };
}

function aimCanLaunch() {
  if (!run || state !== 'rest' || run.fired) return false;
  return predictPath(run.aimAngle).canLaunch;
}

/** 每波刷新：命中计数 / 虚化清零（休整时就要可见） */
function refreshPieceWaveState() {
  if (!run) return;
  for (const uid of Object.keys(run.pieces)) {
    const p = run.pieces[uid];
    p.waveHits = 0;
    p.waveSkillCasts = 0;
    p.passUses = 0;
    p.ghostUntil = 0;
    p.ghostStart = 0;
    p.ghostDur = 0;
    p.shatterFx = null;
    p.leapArmed = false;
    p.leapUpgraded = false;
    p.ghostedThisWave = false;
    p.corpseBlast = false;
    p.spawnFlat = null;
    if (p.typeId === 'chimera') p.devour = 0;
  }
}

function fire() {
  if (isBeastBoard()) return beastFire();
  if (!run || run.paused || run.fired || state !== 'rest') return;
  if (!aimCanLaunch()) {
    setHint('弹道被挡住，无法射入棋盘');
    refreshHud();
    return;
  }
  drag = null;
  setBagOpen(false);
  const home = ballHome();
  run.pendingSwarm = {};
  run.pendingScale = {};
  run.pendingCustom = [];
  run.hitCd = {};
  refreshPieceWaveState();
  run.ballCopies = [];
  run.ball = {
    x: home.x,
    y: home.y,
    vx: Math.cos(run.aimAngle) * RT.ballSpeed,
    vy: Math.sin(run.aimAngle) * RT.ballSpeed,
    r: BALL_R,
    alive: true,
    life: isUndeadBoard() ? UNDEAD_FLIGHT_CAP : RT.ballFlightTime,
    lifeMax: isUndeadBoard() ? UNDEAD_FLIGHT_CAP : RT.ballFlightTime,
    speedMul: 1,
    hasteUntil: 0,
    enteredBoard: false,
    slowMul: 1,
    slowUntil: 0,
    inLava: false,
  };
  run.waveFx = emptyWaveFx();
  run.echoCharges = 0;
  run.heroSkills = { whirlwind: 0, whirlwindQueue: [], leap: 0, leapMul: 1.2, leapCharges: [], stormBoost: 0 };
  run.pendingLavaDamage = 0;
  run.fired = true;
  state = 'flying';
  setHint(run.bossId
    ? `Boss弹射中 — ${BOSS_META[run.bossId]?.name || ''}`
    : (isUndeadBoard() ? '亡灵弹射 — 落回结束线即停' : '弹射中 — 结束后清点编队'));
  refreshHud();
}

function onBallHitPiece(uid, actor = null) {
  if ((run.hitCd[uid] || 0) > 0) return;
  const piece = run.pieces[uid];
  if (!piece || isPieceGhost(piece)) return;
  const baffle = BAFFLES[piece.typeId];
  if (!baffle) return;
  run.hitCd[uid] = RT.hitCooldown;

  // 美杜莎石化：首次触碰只解咒，不触发挡板效果（仍反弹）
  if (piece.petrified) {
    piece.petrified = false;
    const cells = pieceCells(piece);
    const g = gridOrigin();
    const bounds = pixelBounds(cells, g.x, g.y, g.cell);
    pushFloat(bounds.x + bounds.w / 2, bounds.y + bounds.h / 2, '解石化', '#c8e8d0');
    return;
  }

  const hitBall = actor || run.ball;
  if (hitBall) spawnBallFx('burst', hitBall.x, hitBall.y);
  piece.waveHits = (piece.waveHits || 0) + 1;
  const weight = hitRewardWeight(baffle, piece.waveHits);
  const bal = hitBalanceOf(baffle);

  const cells = pieceCells(piece);
  const g = gridOrigin();
  const bounds = pixelBounds(cells, g.x, g.y, g.cell);
  const fx = bounds.x + bounds.w / 2;
  const fy = bounds.y + bounds.h / 2;
  const id = piece.typeId;

  let echoMul = 1;
  if (baffle.category === 'unit' && (run.echoCharges || 0) > 0) {
    echoMul = 2;
    run.echoCharges -= 1;
    run.waveFx.echoSpend += 1;
    pushFloat(fx, fy - 18, '回响×2', '#f0d060');
  }

  if (baffle.hitMode === 'toy' || baffle.hitMode === 'pass') {
    applyToyEffect(baffle, fx, fy, actor);
  } else if (baffle.hitMode === 'skill') {
    if (manaHasteBlocksSkills()) noteManaHasteTrigger(fx, fy);
    else applySkillCharge(baffle, fx, fy, piece);
  } else if (baffle.hitMode === 'swarm' || baffle.hitMode === 'scale') {
    const reward = addCollisionReward(id, baffle, weight, echoMul);
    creditPieceSpawn(piece, id, reward.flatAdd);
    if (reward.shown > 0) {
      pushFloat(
        fx,
        fy,
        baffle.hitMode === 'swarm'
          ? `${baffle.name}×${reward.shown}`
          : (reward.shown <= 1 ? `召${baffle.name}` : `${baffle.name} Lv${reward.shown}`),
        baffle.hitMode === 'swarm' ? '#ffe08a' : '#c9b6ff',
      );
    } else {
      pushFloat(fx, fy, `${baffle.name} ${reward.flat.toFixed(2)}`, '#9bb0c0');
    }
    if (reward.pct > 0) {
      pushFloat(fx, fy + 12, `+${Math.round(reward.pct * 100)}%`, '#a8e6ff');
    }
    if (id === 'blademaster') {
      run.bladeBaffleHitsWave = (run.bladeBaffleHitsWave || 0) + 1;
      run.bladeBaffleHitsRun = (run.bladeBaffleHitsRun || 0) + 1;
      const tip = bladeEnhanceHitTip();
      if (tip) pushFloat(fx, fy + 36, tip, '#e8d080');
      const boosted = actor || run.ball;
      if (boosted) {
        boosted.speedMul = Math.min(2.2, (boosted.speedMul || 1) * 1.08);
        keepSpeed(boosted);
        pushFloat(fx, fy + 24, '回弹加速', '#e8d080');
      }
    }
    if (id === 'mage') chargeTouchingMageSkills(piece);
  } else if (baffle.hitMode === 'token') {
    const need = bal.ghostAfterHits || 0;
    const showCount = !isUndeadBoard() && need > 0;
    pushFloat(
      fx,
      fy,
      showCount ? `${baffle.name} ${piece.waveHits}/${need}` : baffle.name,
      baffle.color || '#d5dde6',
    );
  }

  // 命中次数是挡板自己的虚化线，给不会「碰上就虚化」的棋盘用
  const meta = skillMetaOf(piece);
  const v03Need = meta ? meta.thresholds[Math.max(0, Math.min(2, (piece.star || 1) - 1))] : (bal.ghostAfterHits || 0);
  const v03Duration = piece.typeId === 'whirlwind' ? 5 : (piece.typeId === 'leapstrike' ? 30 : bal.ghostDuration);
  if (!isUndeadBoard() && v03Need > 0 && v03Duration > 0 && piece.waveHits >= v03Need) {
    beginPieceGhost(piece, v03Duration, 'hits');
  }
}

/** 虚化开始。已经在虚化中则不重复结算。 */
function beginPieceGhost(piece, dur, reason) {
  if (!piece || dur <= 0 || isPieceGhost(piece)) return false;
  const now = pieceTime();
  piece.ghostStart = now;
  piece.ghostDur = dur;
  piece.ghostUntil = now + dur;
  if (piece.typeId === 'whirlwind') piece.ghostedThisWave = true;
  if (BAFFLES[piece.typeId]?.ghostCycle) piece.waveHits = 0;
  spawnMirrorShatter(piece);
  onPieceGhostStart(piece, reason);
  return true;
}

function pieceCenter(piece) {
  const g = gridOrigin();
  const bounds = pixelBounds(pieceCells(piece), g.x, g.y, g.cell);
  return { x: bounds.x + bounds.w / 2, y: bounds.y + bounds.h / 2 };
}

function onPieceGhostStart(piece, reason) {
  const id = piece.typeId;
  const at = pieceCenter(piece);
  if (id === 'lich') {
    const n = spawnSkeletonBaffles(1, false);
    pushFloat(at.x, at.y, n > 0 ? '骷髅挡板' : '没空位', '#d5dde6');
  } else if (id === 'skeleton_baffle' && reason !== 'death_mod' && reason !== 'bone_call') {
    addSkeletonSoldier(1, piece);
    pushFloat(at.x, at.y, '骷髅兵', '#e4dcc8');
  } else if (id === 'undead_summon') {
    const n = spawnSkeletonBaffles(3, true);
    pushFloat(at.x, at.y, n > 0 ? `骷髅挡板×${n}` : '没空位', '#6a8cff');
  } else if (id === 'death_mod') {
    const n = ghostNearbySkeletonBaffles(piece);
    if (n > 0) {
      const spec = addBigSkeleton(n, piece);
      pushFloat(at.x, at.y - 10, `大骷髅 攻${spec.atk} 血${spec.hp}`, '#d8c0ff');
    } else {
      pushFloat(at.x, at.y, '周围没有骷髅', '#8aa0b4');
    }
  } else if (isBoneCallId(id)) {
    onBoneCallGhost(piece);
  } else if (id === 'corpse_blast') {
    onCorpseBlastGhost(piece);
  }
  if (id !== 'lich') shortenLichGhost(1);
}

function shortenLichGhost(sec) {
  const now = pieceTime();
  for (const p of Object.values(run.pieces)) {
    if (!p || p.typeId !== 'lich') continue;
    if ((p.ghostUntil || 0) <= now) continue;
    p.ghostUntil -= sec;
    if (p.ghostUntil < now) p.ghostUntil = now;
    const start = p.ghostStart != null ? p.ghostStart : now;
    p.ghostDur = Math.max(0.05, p.ghostUntil - start);
    const at = pieceCenter(p);
    pushFloat(at.x, at.y - 14, '虚化-1秒', '#9fd7ff');
  }
}

function emptyBoardCells() {
  const spots = [];
  for (let y = 0; y < GRID_H; y++) {
    for (let x = 0; x < GRID_W; x++) {
      if (run.grid[y][x] == null) spots.push({ x, y });
    }
  }
  shuffle(spots);
  return spots;
}

function spawnSkeletonBaffles(count, oneRound) {
  const spots = emptyBoardCells();
  let placed = 0;
  for (const s of spots) {
    if (placed >= count) break;
    const uid = placePiece('skeleton_baffle', s.x, s.y, 0, {
      oneRound: !!oneRound,
      bornWave: run.wave,
    });
    if (uid) placed += 1;
  }
  return placed;
}

function addSkeletonSoldier(n, piece) {
  const add = Math.max(0, n);
  if (add <= 0) return;
  ensureHitBank();
  run.hitBank.flat.skeleton = (run.hitBank.flat.skeleton || 0) + add;
  run.pendingSwarm.skeleton = Math.floor(run.hitBank.flat.skeleton + 1e-9);
  creditPieceSpawn(piece, 'skeleton', add);
}

/** 每虚化一块骷髅挡板：血量加一只骷髅兵的血，攻击加其攻击的 1/3 并向上取整 */
function addBigSkeleton(count, piece) {
  const n = Math.max(0, count);
  const soldier = UNITS.skeleton;
  const atkEach = Math.ceil((soldier?.atk || 1) / 3);
  const hpEach = soldier?.hp || 10;
  const spec = {
    id: 'bigskeleton',
    name: '大骷髅',
    atk: atkEach * n,
    def: soldier?.def || 0,
    hp: hpEach * n,
    drawScale: 1.5,
    sourceUid: piece?.uid,
  };
  run.pendingCustom = run.pendingCustom || [];
  run.pendingCustom.push(spec);
  return spec;
}

function ghostNearbySkeletonBaffles(piece) {
  const own = new Set(pieceCells(piece).map((c) => `${c.x},${c.y}`));
  const near = new Set();
  for (const c of pieceCells(piece)) {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const key = `${c.x + dx},${c.y + dy}`;
        if (!own.has(key)) near.add(key);
      }
    }
  }
  const seen = new Set();
  let n = 0;
  for (const key of near) {
    const [x, y] = key.split(',').map(Number);
    const uid = run.grid[y]?.[x];
    if (uid == null || seen.has(uid)) continue;
    seen.add(uid);
    const other = run.pieces[uid];
    if (!other || other.typeId !== 'skeleton_baffle') continue;
    if (isPieceGhost(other)) {
      const now = pieceTime();
      other.ghostStart = now;
      other.ghostDur = DEATH_MOD_SKELETON_GHOST_SEC;
      other.ghostUntil = now + DEATH_MOD_SKELETON_GHOST_SEC;
      continue;
    }
    if (beginPieceGhost(other, DEATH_MOD_SKELETON_GHOST_SEC, 'death_mod')) n += 1;
  }
  return n;
}

function addBoneDragon(form, piece) {
  const spec = {
    id: form.unitId || 'bonedragon',
    name: '骨龙',
    atk: form.atk,
    def: form.def,
    hp: form.hp,
    splash: form.splash || 0,
    drawScale: form.drawScale || 1,
    sourceUid: piece?.uid,
  };
  run.pendingCustom = run.pendingCustom || [];
  run.pendingCustom.push(spec);
  return spec;
}

/** 按当前挡板阶召唤；消除数加上之后，挡板再尝试变大 */
function onBoneCallGhost(piece) {
  const before = Math.max(boneShapeTier(piece.typeId), boneTier(piece.boneElim || 0));
  const n = consumeSkeletonsForBone(piece);
  piece.boneElim = (piece.boneElim || 0) + n;
  const form = BONE_DRAGON_FORMS[before];
  const spec = addBoneDragon(form, piece);
  const after = boneTier(piece.boneElim);
  growBoneCall(piece);
  const at = pieceCenter(piece);
  const splashBit = form.splash > 0 ? ` 溅射${Math.round(form.splash * 100)}%` : '';
  pushFloat(at.x, at.y - 12, `骨龙 攻${spec.atk} 血${spec.hp}${splashBit}`, '#e6d7b8');
  if (n > 0) pushFloat(at.x, at.y, `消除骷髅×${n}`, '#c8beb0');
  if (after > before) pushFloat(at.x, at.y - 26, '骨龙召唤进化', '#f0e2b0');
}

/** 九宫 2、4、6，相对未旋转的 3×3 */
const CORPSE_BUFF_CELLS = [[1, 0], [0, 1], [2, 1]];
const CORPSE_HP_MUL = 0.2;

function creditPieceSpawn(piece, id, amount) {
  if (!piece || !id || !(amount > 0)) return;
  piece.spawnFlat = piece.spawnFlat || {};
  piece.spawnFlat[id] = (piece.spawnFlat[id] || 0) + amount;
}

function corpseBuffWorldCells(piece) {
  const def = BAFFLES[piece.typeId];
  const rawFoot = (def?.footprint || []).map(([x, y]) => rotateOffset(x, y, piece.rot || 0));
  let minX = Infinity;
  let minY = Infinity;
  for (const p of rawFoot) {
    minX = Math.min(minX, p.x);
    minY = Math.min(minY, p.y);
  }
  if (!Number.isFinite(minX)) {
    minX = 0;
    minY = 0;
  }
  return CORPSE_BUFF_CELLS.map(([x, y]) => {
    const p = rotateOffset(x, y, piece.rot || 0);
    return { x: piece.ox + p.x - minX, y: piece.oy + p.y - minY };
  });
}

function onCorpseBlastGhost(piece) {
  const seen = new Set();
  let n = 0;
  for (const c of corpseBuffWorldCells(piece)) {
    if (c.x < 0 || c.y < 0 || c.x >= GRID_W || c.y >= GRID_H) continue;
    const uid = run.grid[c.y]?.[c.x];
    if (uid == null || uid === piece.uid || seen.has(uid)) continue;
    seen.add(uid);
    const other = run.pieces[uid];
    if (!other || other.bossHazard) continue;
    if (BAFFLES[other.typeId]?.category === 'hazard') continue;
    other.corpseBlast = true;
    n += 1;
    const at = pieceCenter(other);
    pushFloat(at.x, at.y - 10, '尸爆', '#b6e38a');
  }
  const at = pieceCenter(piece);
  pushFloat(at.x, at.y - 16, n > 0 ? `尸爆×${n}` : '周围没有友军', '#d8f0a8');
}

function corpseMarkedUnits(id, mode) {
  let flat = 0;
  for (const p of Object.values(run?.pieces || {})) {
    if (!p?.corpseBlast) continue;
    flat += p.spawnFlat?.[id] || 0;
  }
  const whole = Math.floor(flat + 1e-9);
  if (whole <= 0) return 0;
  return mode === 'scale' ? 1 : whole;
}

function specHasCorpseBlast(spec) {
  const src = spec?.sourceUid != null ? run.pieces[spec.sourceUid] : null;
  return !!(src && src.corpseBlast);
}

function consumeSkeletonsForBone(piece) {
  const own = new Set(pieceCells(piece).map((c) => `${c.x},${c.y}`));
  const near = new Set();
  for (const c of pieceCells(piece)) {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const key = `${c.x + dx},${c.y + dy}`;
        if (!own.has(key)) near.add(key);
      }
    }
  }
  const seen = new Set();
  let n = 0;
  for (const key of near) {
    const [x, y] = key.split(',').map(Number);
    const uid = run.grid[y]?.[x];
    if (uid == null || seen.has(uid)) continue;
    seen.add(uid);
    const other = run.pieces[uid];
    if (!other || other.typeId !== 'skeleton_baffle' || other.boneVanish) continue;
    if (!isPieceGhost(other)) beginPieceGhost(other, BONE_GHOST_SEC, 'bone_call');
    const now = pieceTime();
    other.ghostStart = now;
    other.ghostDur = BONE_GHOST_SEC;
    other.ghostUntil = now + BONE_GHOST_SEC;
    other.boneVanish = true;
    other.bornWave = run.wave;
    n += 1;
  }
  return n;
}

function growBoneCall(piece) {
  if (!piece || !isBoneCallId(piece.typeId)) return;
  const have = boneShapeTier(piece.typeId);
  const want = boneTier(piece.boneElim || 0);
  if (want <= have) return;
  const nextId = BONE_CALL_IDS[want];
  if (!nextId) return;
  const elim = piece.boneElim || 0;
  const uid = piece.uid;
  const prevId = piece.typeId;
  const prevRot = piece.rot;
  clearPieceFromGrid(uid);
  piece.typeId = nextId;
  let ok = canPlaceType(nextId, piece.ox, piece.oy, piece.rot, uid);
  if (!ok) {
    for (let rot = 0; rot < 4; rot++) {
      if (!canPlaceType(nextId, piece.ox, piece.oy, rot, uid)) continue;
      piece.rot = rot;
      ok = true;
      break;
    }
  }
  if (!ok) {
    piece.typeId = prevId;
    piece.rot = prevRot;
  }
  piece.boneElim = elim;
  stampPieceOnGrid(uid);
}

function growBoneCalls() {
  if (!run?.pieces) return;
  for (const p of Object.values(run.pieces)) growBoneCall(p);
}

function purgeOneRoundPieces() {
  if (!run) return;
  for (const uid of Object.keys(run.pieces)) {
    const p = run.pieces[uid];
    if (!p) continue;
    const expired = (p.oneRound || p.boneVanish) && (p.bornWave ?? run.wave) < run.wave;
    if (!expired) continue;
    clearPieceFromGrid(Number(uid));
    delete run.pieces[uid];
  }
  growBoneCalls();
  if (run.bag) {
    run.bag.forEach((item, i) => {
      if (item?.oneRound && (item.bornWave ?? run.wave) < run.wave) run.bag[i] = null;
    });
  }
}

/** 碰撞加成：perHit 为 数值|百分比；数值累计满 1 才进面板 */
function ensureHitBank() {
  if (!run.hitBank) run.hitBank = { flat: {}, pct: {} };
  if (!run.hitBank.flat) run.hitBank.flat = {};
  if (!run.hitBank.pct) run.hitBank.pct = {};
}

function addCollisionReward(id, baffle, weight, echoMul) {
  ensureHitBank();
  const flatAdd = (baffle.perHit ?? 1) * weight * echoMul;
  const pctAdd = (baffle.perHitPct ?? 0) * weight * echoMul;
  run.hitBank.flat[id] = (run.hitBank.flat[id] || 0) + flatAdd;
  run.hitBank.pct[id] = (run.hitBank.pct[id] || 0) + pctAdd;
  const flat = run.hitBank.flat[id];
  const shown = Math.floor(flat + 1e-9);
  const pct = run.hitBank.pct[id];
  if (baffle.hitMode === 'swarm') {
    if (shown > 0) run.pendingSwarm[id] = shown;
    else delete run.pendingSwarm[id];
  } else if (baffle.hitMode === 'scale') {
    if (shown > 0) run.pendingScale[id] = shown;
    else delete run.pendingScale[id];
  }
  return { flat, shown, pct, flatAdd, pctAdd };
}

function applyPercentToStats(baseStats, pct) {
  if (!pct || pct <= 0) return baseStats;
  const m = 1 + pct;
  const out = { ...baseStats };
  for (const k of ['atk', 'def', 'hp', 'moveSpeed', 'atkRange', 'aoe']) {
    if (out[k] != null && out[k] > 0) out[k] = Math.max(1, Math.round(out[k] * m));
  }
  if (out.atkMul != null) out.atkMul = Number((out.atkMul * m).toFixed(2));
  // 体型不随百分比加成放大
  return out;
}

function syncLeapCount(hs) {
  const n = (hs.leapCharges || []).length;
  hs.leap = n;
  hs.leapMul = n > 0 ? (hs.leapCharges[0].mul || 1.2) : 1.2;
}

/**
 * @param {object} [piece] 跳斩按「每块挡板」记账：首碰充一段 120%，同板再碰提到 150%；另一块再充一段
 */
function applySkillCharge(baffle, fx, fy, piece = null) {
  if (!run.heroSkills) {
    run.heroSkills = { whirlwind: 0, whirlwindQueue: [], leap: 0, leapMul: 1.2, leapCharges: [], stormBoost: 0 };
  }
  if (!run.heroSkills.leapCharges) run.heroSkills.leapCharges = [];
  if (!run.heroSkills.whirlwindQueue) run.heroSkills.whirlwindQueue = [];
  if (run.heroSkills.stormBoost == null) run.heroSkills.stormBoost = 0;
  const eff = baffle.toyEffect;
  const star = piece?.star || 1;
  if (eff === 'whirlwind') {
    run.heroSkills.whirlwindQueue.push({
      mul: star >= 2 ? 1.2 : 1.1,
      rangeMul: piece?.branch === 'windeye' ? 1.3 : (star >= 2 ? 1.1 : 1),
      branch: piece?.branch || null,
      order: piece?.order || piece?.uid || 0,
    });
    run.heroSkills.whirlwind = run.heroSkills.whirlwindQueue.length;
    pushFloat(fx, fy, `旋风×${run.heroSkills.whirlwind}`, '#ff8a8a');
  } else   if (eff === 'bladestorm') {
    run.heroSkills.stormBoost = (run.heroSkills.stormBoost || 0) + 1;
    pushFloat(fx, fy, `剑气余波×${run.heroSkills.stormBoost}`, '#d4a0ff');
  } else if (eff === 'fireball' || eff === 'icering') {
    addMageSkillCharge(piece, 1);
  } else if (eff === 'leap') {
    const hs = run.heroSkills;
    const uid = piece?.uid;
    if (piece && !piece.leapArmed) {
      piece.leapArmed = true;
      piece.leapUpgraded = false;
      const mul = baffle.toyValue || 1.2;
      const rangeMul = 2 + star;
      hs.leapCharges.push({ uid, mul, rangeMul, branch: piece.branch || null });
      syncLeapCount(hs);
      pushFloat(fx, fy, `跳斩就绪${Math.round(mul * 100)}%×${hs.leap}`, '#7dffc4');
    } else if (piece && piece.leapArmed && !piece.leapUpgraded) {
      piece.leapUpgraded = true;
      const ch = hs.leapCharges.find((c) => c.uid === uid);
      if (ch) { ch.mul = star >= 2 ? 1.6 : 1.5; ch.rangeMul = 2 + star; ch.branch = piece.branch || null; }
      syncLeapCount(hs);
      pushFloat(fx, fy, `跳斩强化150%`, '#7dffc4');
    } else if (!piece) {
      // 无 piece 时退回旧逻辑（不应走到）
      hs.leapCharges.push({ uid: -1, mul: baffle.toyValue || 1.2 });
      syncLeapCount(hs);
      pushFloat(fx, fy, `跳斩就绪`, '#7dffc4');
    }
  } else {
    pushFloat(fx, fy, baffle.name, '#fff');
  }
}

function spawnSplitBall(src, life = 2) {
  if (!src) return;
  const ang = Math.random() * Math.PI * 2;
  const sp = Math.hypot(src.vx, src.vy) || RT.ballSpeed;
  const dur = Math.max(0.2, life || 2);
  if (!run.ballCopies) run.ballCopies = [];
  run.ballCopies.push({
    x: src.x,
    y: src.y,
    vx: Math.cos(ang) * sp,
    vy: Math.sin(ang) * sp,
    r: BALL_R,
    alive: true,
    life: dur,
    lifeMax: dur,
    speedMul: src.speedMul || 1,
    hasteUntil: 0,
    enteredBoard: true,
    slowMul: 1,
    slowUntil: 0,
    inLava: false,
    clone: true,
  });
}

function applyToyEffect(baffle, fx, fy, actor = null) {
  const b = actor || run.ball;
  const v = baffle.toyValue || 0;
  switch (baffle.toyEffect) {
    case 'speedBoost':
      if (b) {
        b.vx *= v;
        b.vy *= v;
        keepSpeed(b);
      }
      run.waveFx.speed += 1;
      pushFloat(fx, fy, '加速', '#e8a04a');
      break;
    case 'flightBoost':
      if (b) {
        b.life += v;
        b.lifeMax = Math.max(b.lifeMax || RT.ballFlightTime, b.life);
      }
      run.waveFx.flight += v;
      pushFloat(fx, fy, `+${v.toFixed(1)}s`, '#6ec6ff');
      break;
    case 'scatter':
      if (b) {
        const ang = Math.atan2(b.vy, b.vx) + (Math.random() - 0.5) * v * Math.PI;
        const sp = RT.ballSpeed;
        b.vx = Math.cos(ang) * sp;
        b.vy = Math.sin(ang) * sp;
      }
      run.waveFx.scatter += 1;
      pushFloat(fx, fy, '折光', '#b8f0ff');
      break;
    case 'echo':
      run.echoCharges = (run.echoCharges || 0) + (v || 1);
      run.waveFx.echoPick += (v || 1);
      pushFloat(fx, fy, '回响就绪', '#f0d060');
      break;
    case 'split':
      spawnSplitBall(b, v || 2);
      pushFloat(fx, fy, '分裂', '#3ec8c0');
      break;
    case 'haste': {
      if (b) {
        const dur = baffle.padDuration || 2;
        b.speedMul = Math.max(b.speedMul || 1, v || 1.5);
        b.hasteUntil = pieceTime() + dur;
        keepSpeed(b);
      }
      pushFloat(fx, fy, `急速${Math.round((v || 1.5) * 100 - 100)}%`, '#f0a060');
      break;
    }
    case 'slimeSlow': {
      if (b) {
        b.slowMul = v || 0.7;
        b.slowUntil = pieceTime() + (baffle.padDuration || 1);
        keepSpeed(b);
      }
      pushFloat(fx, fy, '粘液-30%', '#5ecf8a');
      break;
    }
    default:
      pushFloat(fx, fy, baffle.name, '#fff');
  }
}

/** 弹射结束 → 编队结算（不出兵，等玩家确认） */
function settleFlightAndClash() {
  run.ball = null;
  run.ballCopies = [];
  run.floats = [];
  openMuster();
}

function unitBaseStats(def) {
  return {
    atk: def.atk,
    def: def.def,
    hp: def.hp,
    atkMul: def.atkMul,
    moveSpeed: def.moveSpeed,
    atkInterval: def.atkInterval,
    atkRange: def.atkRange,
    aoe: def.aoe,
    hitbox: def.hitbox,
  };
}

function openMuster() {
  state = 'muster';
  run.deadline = performance.now()+3000;
  el.musterStart.textContent='开始对冲';
  showScreen('muster');
  el.popupRogue.classList.add('hidden');
  el.popupPlace.classList.add('hidden');
  el.popupMuster.classList.remove('hidden');
  if (el.musterAuto) el.musterAuto.checked = !!run.autoMuster;
  ensureHitBank();

  el.musterList.innerHTML = '';
  let totalUnits = 0;

  for (const [id, count] of Object.entries(run.pendingSwarm)) {
    const def = UNITS[id];
    const n = Math.max(0, Math.round(count));
    if (!def || n <= 0) continue;
    totalUnits += n;
    const pct = run.hitBank.pct[id] || 0;
    el.musterList.appendChild(musterRow({
      id,
      def,
      mode: 'swarm',
      count: n,
      pct,
      stats: applyPercentToStats(unitBaseStats(def), pct),
    }));
  }
  for (const [id, stacks] of Object.entries(run.pendingScale)) {
    const def = UNITS[id];
    const s = Math.max(0, stacks);
    if (!def || s <= 0) continue;
    const lv = Math.max(1, Math.round(s));
    totalUnits += 1;
    const pct = run.hitBank.pct[id] || 0;
    let st = applyPercentToStats(scaleStats(def, lv), pct);
    if (id === 'blademaster') st = applyBladeEnhanceToStats(st);
    el.musterList.appendChild(musterRow({
      id,
      def,
      mode: 'scale',
      count: lv,
      pct,
      stats: st,
    }));
  }
  for (const spec of run.pendingCustom || []) {
    const def = UNITS[spec.id];
    if (!def) continue;
    totalUnits += 1;
    el.musterList.appendChild(musterRow({
      id: spec.id,
      def: { ...def, name: spec.name || def.name },
      mode: 'swarm',
      count: 1,
      stats: {
        ...unitBaseStats(def),
        atk: spec.atk,
        def: spec.def,
        hp: spec.hp,
        splash: spec.splash || 0,
      },
    }));
  }
  if (isBeastBoard() && chimeraPiece() && UNITS.chimera) {
    const st = chimeraStats();
    totalUnits += 1;
    el.musterList.appendChild(musterRow({
      id: 'chimera',
      def: UNITS.chimera,
      mode: 'swarm',
      count: 1,
      stats: {
        ...unitBaseStats(UNITS.chimera),
        atk: st.atk,
        def: st.def,
        hp: st.hp,
        atkRange: st.atkRange,
        meleeCut: st.meleeCut,
        thorns: st.thorns,
      },
    }));
  }
  if (totalUnits === 0) {
    const li = document.createElement('li');
    li.textContent = '本轮未撞出兵种';
    li.style.justifyContent = 'center';
    li.style.color = '#8aa0b4';
    el.musterList.appendChild(li);
  }

  const fx = run.waveFx || emptyWaveFx();
  const bits = [];
  if (fx.flight > 0) bits.push(`延时 +${fx.flight.toFixed(1)}s`);
  if (fx.speed > 0) bits.push(`加速 ×${fx.speed}`);
  if (fx.scatter > 0) bits.push(`折光 ×${fx.scatter}`);
  if (fx.echoPick > 0) bits.push(`回响充能 ×${fx.echoPick}`);
  if (fx.echoSpend > 0) bits.push(`回响已用 ×${fx.echoSpend}`);
  if ((run.echoCharges || 0) > 0) bits.push(`剩余回响 ${run.echoCharges}（对冲不携带）`);
  if ((run.pendingLavaDamage || 0) > 0) {
    bits.push(`岩浆灼伤 当前血-${run.pendingLavaDamage}/人（不改上限，可吸血抬）`);
  }
  let corpseN = 0;
  for (const id of Object.keys(run.pendingSwarm || {})) corpseN += corpseMarkedUnits(id, 'swarm');
  for (const id of Object.keys(run.pendingScale || {})) corpseN += corpseMarkedUnits(id, 'scale');
  for (const spec of run.pendingCustom || []) {
    if (specHasCorpseBlast(spec)) corpseN += 1;
  }
  if (corpseN > 0) bits.push(`尸爆 ×${corpseN}（被击败时按射程爆炸，伤害为生命上限20%）`);
  const baffleHits = Object.values(run.pieces || {}).filter((p) => (p.waveHits || 0) > 0);
  if (baffleHits.length) {
    const hitTotal = baffleHits.reduce((n, p) => n + (p.waveHits || 0), 0);
    const rating = hitTotal >= 8 ? 'S' : (hitTotal >= 4 ? 'A' : 'B');
    bits.unshift(`挡板贡献 ${hitTotal}次 · 本轮评级 ${rating}`);
  }
  el.musterFx.textContent = bits.length ? `效果：${bits.join(' · ')}` : '本轮无改装/陷阱效果';

  setHint('清点本轮编队，确认后开始对冲');
  refreshHud();
}

function musterRow({ id, def, mode, count, stats, pct = 0 }) {
  const li = document.createElement('li');
  li.className = 'muster-item';

  const img = getImage(images, ASSET_PATHS.unit[id]);
  const iconUrl = img ? preparedIconUrl(img) : null;
  const icon = document.createElement('span');
  icon.className = 'm-icon';
  if (iconUrl) icon.style.backgroundImage = `url(${iconUrl})`;
  else icon.style.backgroundColor = def.color || '#6d8294';

  const badge = mode === 'swarm' ? `×${count}` : `Lv${count}`;
  let tip = mode === 'swarm' ? '数量兵 · 同属性多体' : '成长兵 · 单体重属性';
  if (pct > 0) tip += ` · 碰撞% +${Math.round(pct * 100)}%`;
  const st = stats;
  const lines = [
    `攻 ${st.atk}　防 ${st.def}　血 ${st.hp}`,
    `倍率 ×${Number(st.atkMul).toFixed(2)}　移速 ${Math.round(st.moveSpeed)}`,
    `攻间隔 ${Number(st.atkInterval).toFixed(2)}s　射程 ${Math.round(st.atkRange)}`,
  ];
  if (st.aoe > 0) lines.push(`群体半径 ${Math.round(st.aoe)}`);
  const extras = [];
  if ((st.lifeSteal || 0) > 0) extras.push(`吸血 ${Math.round(st.lifeSteal * 100)}%`);
  if ((st.dodge || 0) > 0) extras.push(`闪避 ${Math.round(st.dodge * 100)}%`);
  if ((st.crit || 0) > 0) extras.push(`暴击 ${Math.round(st.crit * 100)}%`);
  if ((st.splash || 0) > 0) extras.push(`溅射 ${Math.round(st.splash * 100)}%`);
  if ((st.meleeCut || 0) > 0) extras.push(`近战减伤 ${Math.round(st.meleeCut * 100)}%`);
  if ((st.thorns || 0) > 0) extras.push(`反甲 ${Math.round(st.thorns * 100)}%生命`);
  if (extras.length) lines.push(extras.join('　'));

  const body = document.createElement('div');
  body.className = 'm-body';
  body.innerHTML = `
    <div class="m-head"><strong>${def.name}</strong><span class="m-count">${badge}</span></div>
    <div class="m-tip">${tip}</div>
    <div class="m-stats">${lines.join('<br/>')}</div>
  `;

  li.append(icon, body);
  return li;
}

/** 进入死亡序列帧：播完再从战场移除 */
function beginDeath(u) {
  if (!u || u.dying) return;
  u.dying = true;
  u.hp = 0;
  u.deathAge = 0;
  u.atkPhase = 'idle';
  u.atkLock = null;
  u.atkProgress = 0;
  detonateCorpse(u);
}

/** 尸爆：被击败时，以攻击距离为半径打一次，伤害为生命上限的 20% */
function detonateCorpse(u) {
  if (!u?.corpseBlast || u.corpseDone || !run?.units) return;
  u.corpseDone = true;
  const dmg = Math.max(1, Math.round((u.maxHp || 0) * CORPSE_HP_MUL));
  const reach = u.atkRange || 0;
  for (const f of run.units) {
    if (f === u || f.side === u.side || f.hp <= 0 || f.dying) continue;
    if (surfaceGap(u, f) > reach) continue;
    damageUnitHp(f, dmg);
    pushFloat(f.x, f.y - 12, `尸爆-${dmg}`, '#c6e89a');
  }
  pushFloat(u.x, u.y - 18, '尸爆', '#d8f0a8');
  run.atkFx = run.atkFx || [];
  run.atkFx.push({
    kind: 'corpse',
    toX: u.x,
    toY: u.y,
    aoeR: reach + hitboxRadiusApprox(u.hitbox),
    life: CORPSE_FX.boomFrames * 0.08,
    maxLife: CORPSE_FX.boomFrames * 0.08,
    age: 0,
  });
  harvestDeaths();
}

function harvestDeaths() {
  if (!run?.units) return;
  for (const u of run.units) {
    if (u.hp <= 0 && !u.dying) beginDeath(u);
  }
}

function deathAnimDone(u) {
  if (u.id === 'chimera') return (u.deathAge || 0) * 1000 >= chimeraDownMs();
  if (u.id === 'mage' && u.side === 'ally') {
    return (u.deathAge || 0) >= MAGE_SHEET.cols * 0.1 + 0.7;
  }
  if (u.id === 'lich' && u.side === 'ally') {
    return (u.deathAge || 0) >= LICH_SHEET.cols * 0.1 + 0.7;
  }
  if (u.id === 'skeleton' && u.side === 'ally') {
    return (u.deathAge || 0) >= ALLY_SKEL_SHEET.cols * 0.1 + 0.7;
  }
  if (u.id === 'bigskeleton') {
    return (u.deathAge || 0) >= BIG_SKEL_SHEET.cols * 0.1 + 0.7;
  }
  if (boneDragonMeta(u.id)) {
    return (u.deathAge || 0) >= BONE_DRAGON_GRID.cols * 0.1 + 0.7;
  }
  return (u.deathAge || 0) >= DEATH_SHEET.cols * DEATH_FRAME_SEC + DEATH_HOLD_SEC;
}

function tickDeaths(dt) {
  for (const u of run.units) {
    if (!u.dying) continue;
    u.deathAge = (u.deathAge || 0) + dt;
  }
  run.units = run.units.filter((u) => {
    if (u.dying) return !deathAnimDone(u);
    return u.hp > 0;
  });
}

const HP_GHOST_DELAY = 0.4;

/** 扣血：当前血立刻掉，白条留在旧值；停顿后再回追 */
function damageUnitHp(u, dmg) {
  if (!u || dmg <= 0) return;
  if (u.hpGhost == null || u.hpGhost < u.hp) u.hpGhost = u.hp;
  u.hp = Math.max(0, u.hp - dmg);
  u.hpFlash = 0.12;
  u.hpGhostDelay = HP_GHOST_DELAY;
  if (u.id === 'chimera' && u.hp > 0 && !u.dying) u.hurtAge = 0;
}

/** 回血：白条一并抬到当前血，避免出现反向白条 */
function healUnitHp(u, amount) {
  if (!u || amount <= 0) return;
  u.hp = Math.min(u.maxHp, u.hp + amount);
  u.hpGhost = Math.max(u.hpGhost ?? u.hp, u.hp);
  u.hpGhostDelay = 0;
}

/** 白条先停顿再追上当前血；闪白计时 */
function tickUnitHpBars(dt) {
  if (!run?.units) return;
  for (const u of run.units) {
    if (u.hpFlash > 0) u.hpFlash = Math.max(0, u.hpFlash - dt);
    if (u.hpGhost == null) u.hpGhost = u.hp;
    if (u.hpGhost <= u.hp) {
      u.hpGhost = u.hp;
      u.hpGhostDelay = 0;
      continue;
    }
    if ((u.hpGhostDelay || 0) > 0) {
      u.hpGhostDelay = Math.max(0, u.hpGhostDelay - dt);
      continue;
    }
    const speed = Math.max(8, (u.maxHp || 1) * 1.8);
    u.hpGhost = Math.max(u.hp, u.hpGhost - speed * dt);
  }
}

/** 结算一次命中：闪避 / 扣血 / 暴击飘字 / 吸血 */
function applyStrikeHits(attacker, hits) {
  for (const h of hits) {
    if (!h.target || h.target.hp <= 0 || h.target.dying) continue;
    if (h.dodge || h.dmg <= 0) {
      pushFloat(h.target.x, h.target.y - 12, '闪避', '#8ac4e8');
      continue;
    }
    let dmg = h.dmg;
    if (dmg > 0 && (h.target.meleeCut || 0) > 0 && attacker.role === 'melee') {
      dmg = Math.max(1, Math.round(dmg * (1 - h.target.meleeCut)));
    }
    damageUnitHp(h.target, dmg);
    if (dmg > 0 && (h.target.thorns || 0) > 0 && attacker && attacker !== h.target && attacker.hp > 0 && !attacker.dying) {
      const back = Math.max(1, Math.round((h.target.maxHp || 0) * h.target.thorns));
      damageUnitHp(attacker, back);
      pushFloat(attacker.x, attacker.y - 16, `反甲-${back}`, '#e7c07a');
    }
    pushFloat(
      h.target.x,
      h.target.y - 12,
      h.splash ? `溅射-${dmg}` : (h.crit ? `暴击-${dmg}` : `-${dmg}`),
      h.splash ? '#f0e2b0' : (h.crit ? '#ffe08a' : '#ffb4b4'),
    );
    const ls = h.splash ? 0 : (attacker.lifeSteal || 0);
    if (ls > 0 && attacker.hp > 0 && !attacker.dying) {
      const heal = Math.max(1, Math.round(dmg * ls));
      healUnitHp(attacker, heal);
      pushFloat(attacker.x, attacker.y - 14, `+${heal}`, '#7dff9a');
    }
  }
  harvestDeaths();
}

/** 火龙灼烧：扣上场角色当前生命，不改 maxHp，之后可吸血/回血抬回 */
function applyLavaBurnToAllies(dmg) {
  if (dmg <= 0 || !run?.units?.length) return;
  for (const u of run.units) {
    if (u.side !== 'ally' || u.hp <= 0 || u.dying) continue;
    damageUnitHp(u, dmg);
    pushFloat(u.x, u.y - 14, `灼-${dmg}`, '#ff7040');
  }
  harvestDeaths();
}

/** 法师技能：贴边充能，满 3 进战斗放一次 */
const MAGE_SKILL_NEED = 3;
const FIREBALL_R = 48;
/** 特效表一格 256；缩放到战场后，冰环外半径与第 2 行第 4 格一致 */
const MAGE_FX_CELL = 256;
const MAGE_FX_SCALE = 0.45;
const MAGE_FIRE_CAST = 2;
const MAGE_FIRE_EMERGE = 0.16;
const MAGE_FIRE_FALL = 0.34;
const MAGE_FIRE_IMPACT = 0.32;
const MAGE_ICE_CAST = 3;
const MAGE_ICE_EXPAND = 0.9;
const MAGE_ICE_RX = 102 * MAGE_FX_SCALE;
const MAGE_ICE_RY = 42 * MAGE_FX_SCALE;

function cellsShareEdge(a, b) {
  for (const p of a) {
    for (const q of b) {
      if (Math.abs(p.x - q.x) + Math.abs(p.y - q.y) === 1) return true;
    }
  }
  return false;
}

function addMageSkillCharge(piece, n = 1) {
  if (!piece) return;
  if (manaHasteBlocksSkills()) {
    const cells = pieceCells(piece);
    const g = gridOrigin();
    const bounds = pixelBounds(cells, g.x, g.y, g.cell);
    noteManaHasteTrigger(bounds.x + bounds.w / 2, bounds.y + bounds.h / 2);
    return;
  }
  piece.skillCharge = (piece.skillCharge || 0) + n;
  const b = BAFFLES[piece.typeId];
  const cells = pieceCells(piece);
  const g = gridOrigin();
  const bounds = pixelBounds(cells, g.x, g.y, g.cell);
  pushFloat(
    bounds.x + bounds.w / 2,
    bounds.y + bounds.h / 2,
    `${b?.name || '技能'} ${piece.skillCharge}/${MAGE_SKILL_NEED}`,
    b?.color || '#fff',
  );
}

function chargeTouchingMageSkills(magePiece) {
  const mine = pieceCells(magePiece);
  for (const other of Object.values(run.pieces)) {
    if (other.uid === magePiece.uid) continue;
    const eff = BAFFLES[other.typeId]?.toyEffect;
    if (eff !== 'fireball' && eff !== 'icering') continue;
    if (isPieceGhost(other)) continue;
    if (!cellsShareEdge(mine, pieceCells(other))) continue;
    addMageSkillCharge(other, 1);
  }
}

function spellHits(mage, targets, ratio) {
  const saved = mage.atkMul;
  mage.atkMul = (saved || 1) * ratio;
  const hits = [];
  for (const e of targets) {
    if (!e || e.hp <= 0 || e.dying) continue;
    const rolled = calcDamage(mage, e);
    hits.push({
      target: e,
      dmg: rolled.dmg,
      dodge: !!rolled.dodge,
      crit: !!rolled.crit,
      burnAtk: mage.atk,
    });
  }
  mage.atkMul = saved;
  return hits;
}

/** 人最密的那一团，落点放在他们朝己方前进的前一段（约一个火球半径） */
function bestFireballCenter(enemies) {
  const seeds = enemies.map((e) => ({ x: e.x, y: e.y }));
  for (let i = 0; i < enemies.length; i++) {
    for (let j = i + 1; j < enemies.length; j++) {
      seeds.push({
        x: (enemies[i].x + enemies[j].x) / 2,
        y: (enemies[i].y + enemies[j].y) / 2,
      });
    }
  }
  const ground = arenaGroundBand();
  let best = null;
  for (const s of seeds) {
    const group = enemies.filter((e) => Math.hypot(e.x - s.x, e.y - s.y) <= FIREBALL_R);
    if (!group.length) continue;
    let front = group[0].x;
    let sy = 0;
    for (const e of group) {
      if (e.x < front) front = e.x;
      sy += e.y;
    }
    const aim = {
      x: Math.max(ARENA.x + 16, Math.min(ARENA.x + ARENA.w - 16, front - FIREBALL_R)),
      y: Math.max(ground.top, Math.min(ground.bottom, sy / group.length)),
      n: group.length,
    };
    if (!best || aim.n > best.n || (aim.n === best.n && aim.x < best.x)) best = aim;
  }
  return best;
}

function mageKindBusy(kind) {
  return (run.atkFx || []).some((fx) => fx.kind === kind && (fx.life || 0) > 0);
}

function buildMageCastQueues() {
  const ordered = Object.values(run.pieces).sort((a, b) => (a.order || a.uid) - (b.order || b.uid));
  run.mageCastQueue = { fireball: [], icering: [] };
  for (const piece of ordered) {
    if ((piece.skillCharge || 0) < MAGE_SKILL_NEED) continue;
    const eff = BAFFLES[piece.typeId]?.toyEffect;
    if (eff === 'fireball' || eff === 'icering') run.mageCastQueue[eff].push(piece.uid);
  }
}

function castOneMageSpell(piece, mage, enemies) {
  if (manaHasteBlocksSkills()) return false;
  const eff = BAFFLES[piece.typeId]?.toyEffect;
  const star = piece.star || 1;
  const chargeAtStart = piece.skillCharge || 0;
  const extraRaw = Math.max(0, chargeAtStart - MAGE_SKILL_NEED);
  piece.waveSkillCasts = (piece.waveSkillCasts || 0) + 1;
  if (eff === 'fireball') {
    const aim = bestFireballCenter(enemies);
    if (!aim) return false;
    const meteor = piece.branch === 'meteor';
    const extra = meteor || star >= 2 ? Math.min(extraRaw, meteor ? extraRaw : 8) : 0;
    piece.skillCharge = Math.max(0, chargeAtStart - MAGE_SKILL_NEED - extra);
    run.atkFx.push({
      kind: 'fireball',
      branch: piece.branch,
      fromX: mage.x,
      fromY: mage.y,
      toX: aim.x,
      toY: aim.y,
      airX: aim.x,
      airY: aim.y - 64,
      extraCharge: extra,
      dmgRatio: 1.2 * (1 + extra * 0.1),
      aoeR: FIREBALL_R * (meteor ? (1 + Math.floor(extra / 10) * 0.1) : 1) * echoRangeMul(),
      color: '#ff6a2a',
      atk: mage.atk,
      atkMul: mage.atkMul || 1,
      crit: mage.crit || 0,
      lifeSteal: mage.lifeSteal || 0,
      age: 0,
      life: MAGE_FIRE_CAST + MAGE_FIRE_EMERGE + MAGE_FIRE_FALL + MAGE_FIRE_IMPACT,
      maxLife: MAGE_FIRE_CAST + MAGE_FIRE_EMERGE + MAGE_FIRE_FALL + MAGE_FIRE_IMPACT,
      castTime: MAGE_FIRE_CAST,
      emergeTime: MAGE_FIRE_EMERGE,
      fallTime: MAGE_FIRE_FALL,
      flightTime: MAGE_FIRE_CAST + MAGE_FIRE_EMERGE + MAGE_FIRE_FALL,
      boomTime: MAGE_FIRE_IMPACT,
      boomed: false,
    });
    pushFloat(mage.x, mage.y - 18, '火球术', '#ff6a2a');
    noteSkillReleased(mage);
    return true;
  }
  if (eff === 'icering') {
    const chain = piece.branch === 'chain';
    const extra = chain || star >= 2 ? Math.min(extraRaw, chain ? extraRaw : 10) : 0;
    piece.skillCharge = Math.max(0, chargeAtStart - MAGE_SKILL_NEED - extra);
    const rings = 1 + (chain ? Math.floor(extra / 10) : 0);
    for (let i = 0; i < rings; i++) {
      pushIceRingFx(mage, enemies, {
        branch: i === 0 ? piece.branch : null,
        extraCharge: i === 0 ? extra : 0,
        starOne: i > 0,
        delay: i * 0.35,
      });
    }
    pushFloat(mage.x, mage.y - 18, rings > 1 ? `冰环术×${rings}` : '冰环术', '#7ec8ff');
    noteSkillReleased(mage);
    return true;
  }
  return false;
}

/** 同种法术按获得顺序挨个放；火球和冰环可以同时引导。本局内把已充满的挡板放完。 */
function tryAdvanceMageCasts() {
  if (manaHasteBlocksSkills()) return;
  const mage = run.units.find((u) => u.id === 'mage' && u.side === 'ally' && u.hp > 0 && !u.dying);
  if (!mage || !run.mageCastQueue) return;
  const enemies = run.units.filter((u) => u.side === 'enemy' && u.hp > 0 && !u.dying);
  if (!enemies.length) return;
  for (const kind of ['fireball', 'icering']) {
    if (mageKindBusy(kind)) continue;
    const queue = run.mageCastQueue[kind] || [];
    while (queue.length) {
      const uid = queue.shift();
      const piece = run.pieces[uid];
      if (!piece || (piece.skillCharge || 0) < MAGE_SKILL_NEED) continue;
      if (castOneMageSpell(piece, mage, enemies)) break;
    }
  }
}

function castReadyMageSpells() {
  if (manaHasteBlocksSkills()) return;
  buildMageCastQueues();
  tryAdvanceMageCasts();
}

function pushIceRingFx(mage, enemies, opt) {
  const wave = iceWaveRadii(mage.x, mage.y);
  const delay = opt.delay || 0;
  const echo = echoRangeMul();
  run.atkFx.push({
    kind: 'icering',
    branch: opt.starOne ? null : opt.branch,
    fromX: mage.x,
    fromY: mage.y,
    toX: mage.x,
    toY: mage.y,
    startRx: MAGE_ICE_RX * echo,
    startRy: MAGE_ICE_RY * echo,
    maxRx: wave.maxRx * echo,
    maxRy: wave.maxRy * echo,
    rx: MAGE_ICE_RX * echo,
    ry: MAGE_ICE_RY * echo,
    atk: mage.atk,
    atkMul: mage.atkMul || 1,
    color: '#7ec8ff',
    pending: enemies.map((e) => ({ target: e, done: false })),
    age: -delay,
    life: MAGE_ICE_CAST + MAGE_ICE_EXPAND + delay,
    maxLife: MAGE_ICE_CAST + MAGE_ICE_EXPAND + delay,
    castTime: MAGE_ICE_CAST + delay,
    expandTime: MAGE_ICE_EXPAND,
    extraCharge: opt.extraCharge || 0,
  });
}

function clearFreeze(u) {
  if (!u?.status?.freeze) return;
  u.status.freeze = null;
}

function tickFireZones(dt) {
  if (!run.fireZones?.length) return;
  for (const zone of run.fireZones) {
    zone.left -= dt;
    zone.acc = (zone.acc || 0) + dt;
    while (zone.acc >= 1) {
      zone.acc -= 1;
      const caster = run.units.find((u) => u.id === 'mage' && u.side === 'ally' && u.hp > 0 && !u.dying) || { atk: zone.atk || 1, atkMul: 1, crit: 0, lifeSteal: 0, hp: 0, maxHp: 1, dying: true };
      const targets = run.units.filter((u) => u.side === 'enemy' && u.hp > 0 && !u.dying && Math.hypot(u.x - zone.x, u.y - zone.y) <= zone.r);
      const hits = spellHits(caster, targets, 0.3);
      applyStrikeHits(caster, hits);
      for (const hit of hits) {
        if (!hit.dodge && hit.target?.status?.burn) hit.target.status.burn.left = 5;
      }
    }
  }
  run.fireZones = run.fireZones.filter((z) => z.left > 0);
}

function clearSlowMods(u) {
  if (u._baseMove != null) u.moveSpeed = u._baseMove;
  if (u._baseInterval != null) u.atkInterval = u._baseInterval;
}

/** 灼烧与冰缓相遇：双清并打一次 200% 攻击的蒸发 */
function applyElement(u, kind, atk) {
  if (!u || u.hp <= 0 || u.dying) return;
  u.status = u.status || {};
  const other = kind === 'burn' ? u.status.slow : u.status.burn;
  if (other) {
    clearSlowMods(u);
    u.status.burn = null;
    u.status.slow = null;
    const dmg = Math.max(1, Math.round((atk || 1) * 2));
    damageUnitHp(u, dmg);
    pushFloat(u.x, u.y - 18, `蒸发-${dmg}`, '#f4f0ff');
    harvestDeaths();
    run.atkFx.push({
      kind: 'evaporate',
      toX: u.x,
      toY: u.y,
      age: 0,
      life: 0.48,
      maxLife: 0.48,
      color: '#f4f0ff',
    });
    return;
  }
  if (kind === 'burn') {
    u.status.burn = {
      left: 5,
      acc: 0,
      ticks: 0,
      anim: 0,
      dps: Math.max(1, Math.round((atk || 1) * 0.1)),
      atk: atk || 1,
    };
    pushFloat(u.x, u.y - 16, '灼烧', '#ff8a40');
    return;
  }
  if (!u.status.slow) {
    u._baseMove = u.moveSpeed;
    u._baseInterval = u.atkInterval;
    u.moveSpeed = u._baseMove * 0.7;
    u.atkInterval = u._baseInterval / 0.7;
  }
  u.status.slow = { left: 5, atk: atk || 1, anim: u.status.slow?.anim || 0 };
  pushFloat(u.x, u.y - 16, '冰缓', '#7ec8ff');
}

function tickMageStatus(u, dt) {
  const burn = u.status?.burn;
  if (burn) {
    burn.anim = (burn.anim || 0) + dt;
    burn.left -= dt;
    burn.acc += dt;
    while (burn.acc >= 1 && burn.ticks < 5 && u.hp > 0 && !u.dying) {
      burn.acc -= 1;
      burn.ticks += 1;
      damageUnitHp(u, burn.dps);
      pushFloat(u.x, u.y - 14, `灼-${burn.dps}`, '#ff7040');
      if (u.hp <= 0) harvestDeaths();
    }
    if (burn.left <= 0 || burn.ticks >= 5) u.status.burn = null;
  }
  const freeze = u.status?.freeze;
  if (freeze) {
    freeze.left -= dt;
    if (freeze.left <= 0) clearFreeze(u);
  }
  const stun = u.status?.stun;
  if (stun) {
    stun.left -= dt;
    if (stun.left <= 0) u.status.stun = null;
  }
  const slow = u.status?.slow;
  if (slow) {
    slow.anim = (slow.anim || 0) + dt;
    slow.left -= dt;
    if (slow.left <= 0) {
      clearSlowMods(u);
      u.status.slow = null;
    }
  }
}

/** 椭圆冰波要盖住整块对冲场地时的外半径 */
function iceWaveRadii(x, y) {
  const aspect = MAGE_ICE_RY / MAGE_ICE_RX;
  const corners = [
    [ARENA.x, ARENA.y],
    [ARENA.x + ARENA.w, ARENA.y],
    [ARENA.x, ARENA.y + ARENA.h],
    [ARENA.x + ARENA.w, ARENA.y + ARENA.h],
  ];
  let need = 0;
  for (const [cx, cy] of corners) {
    need = Math.max(need, Math.hypot(cx - x, (cy - y) / aspect));
  }
  const maxRx = need + 24;
  return { maxRx, maxRy: maxRx * aspect };
}

function tickTornado(fx, dt) {
  const foes = (run.units || []).filter((u) => u.side === 'enemy' && u.hp > 0 && !u.dying);
  if (!foes.length) {
    fx.life = 0;
    return;
  }
  let target = foes[0];
  let best = Infinity;
  for (const e of foes) {
    const d = Math.hypot(e.x - fx.toX, e.y - fx.toY);
    if (d < best) {
      best = d;
      target = e;
    }
  }
  const dx = target.x - fx.toX;
  const dy = target.y - fx.toY;
  const dist = Math.hypot(dx, dy) || 1;
  const step = Math.min(dist, 90 * dt);
  fx.toX += (dx / dist) * step;
  fx.toY += (dy / dist) * step;
  fx.hitAcc = (fx.hitAcc || 0) + dt;
  if ((fx.hitsLeft || 0) <= 0 || fx.hitAcc < 0.28) return;
  fx.hitAcc = 0;
  fx.hitsLeft -= 1;
  const caster = {
    atk: fx.atk || 1,
    atkMul: (fx.atkMul || 1) * (fx.tornadoMul || 1.2),
    crit: fx.crit || 0,
    lifeSteal: fx.lifeSteal || 0,
    hp: 1,
    maxHp: 1,
    dying: false,
    x: fx.toX,
    y: fx.toY,
  };
  const inside = foes.filter((e) => Math.hypot(e.x - fx.toX, e.y - fx.toY) <= (fx.aoeR || 36));
  const hits = spellHits(caster, inside, 1);
  const living = run.units.find((u) => u.id === 'blademaster' && u.side === 'ally' && u.hp > 0 && !u.dying);
  applyStrikeHits(living || caster, hits);
  if (fx.hitsLeft <= 0) fx.life = Math.min(fx.life, 0.12);
}

function tickIceRing(fx) {
  const cast = fx.castTime || MAGE_ICE_CAST;
  const expand = fx.expandTime || MAGE_ICE_EXPAND;
  const grow = Math.min(1, Math.max(0, ((fx.age || 0) - cast) / expand));
  const rx0 = fx.startRx || MAGE_ICE_RX;
  const ry0 = fx.startRy || MAGE_ICE_RY;
  fx.rx = rx0 + ((fx.maxRx || rx0) - rx0) * grow;
  fx.ry = ry0 + ((fx.maxRy || ry0) - ry0) * grow;
  if ((fx.age || 0) < cast) return;
  const mage = run.units.find((u) => u.id === 'mage' && u.side === 'ally' && u.hp > 0 && !u.dying);
  const stub = {
    atk: fx.atk || mage?.atk || 1,
    atkMul: 1,
    crit: mage?.crit || 0,
    lifeSteal: mage?.lifeSteal || 0,
    hp: mage?.hp || 0,
    maxHp: mage?.maxHp || 1,
    dying: !mage,
    x: fx.fromX,
    y: fx.fromY,
  };
  const rx = Math.max(1, fx.rx);
  const ry = Math.max(1, fx.ry);
  for (const p of fx.pending || []) {
    if (p.done) continue;
    const e = p.target;
    if (!e || e.hp <= 0 || e.dying) {
      p.done = true;
      continue;
    }
    const nx = (e.x - fx.fromX) / rx;
    const ny = (e.y - fx.fromY) / ry;
    if (nx * nx + ny * ny > 1) continue;
    p.done = true;
    const hits = spellHits(stub, [e], 1);
    applyStrikeHits(mage || stub, hits);
    if (!hits[0]?.dodge && e.hp > 0 && !e.dying) {
      applyElement(e, 'slow', stub.atk);
      const stunSeconds = (fx.extraCharge || 0) * 0.1;
      if (stunSeconds > 0) {
        e.status = e.status || {};
        if (fx.branch === 'freeze') e.status.freeze = { left: stunSeconds * 3 };
        else e.status.stun = { left: stunSeconds };
      }
    }
    run.atkFx.push({
      kind: 'icedust',
      toX: e.x,
      toY: e.y,
      age: 0,
      life: 0.22,
      maxLife: 0.22,
    });
  }
}

/** 确认编队 → 出兵进入对冲（火龙灼烧与上场一并结算到角色当前血） */
function confirmMuster() {
  if (state !== 'muster' || run?.paused) return;
  el.popupMuster.classList.add('hidden');
  const lavaDmg = Math.max(0, run.pendingLavaDamage || 0);
  run.pendingLavaDamage = 0;
  materializePending();
  applyLavaBurnToAllies(lavaDmg);
  applyLoneHeroIfDue();
  refreshAllAllyHaste();
  castReadyMageSpells();
  run.echoCharges = 0;
  run.waveFx = emptyWaveFx();
  state = 'clash';
  showScreen('battle');
  setHint(run.bossId ? `对冲中 — Boss「${BOSS_META[run.bossId]?.name || ''}」` : '对冲中 — 守住己方底线');
  refreshHud();
}

/** 出兵时扣掉整数部分，小数留到下波继续攒；百分比套到本波面板后清零 */
function consumeHitBank(id, shown) {
  ensureHitBank();
  const flat = run.hitBank.flat[id] || 0;
  const use = Math.max(0, Math.min(shown, Math.floor(flat + 1e-9)));
  const pct = run.hitBank.pct[id] || 0;
  run.hitBank.flat[id] = Math.max(0, flat - use);
  run.hitBank.pct[id] = 0;
  return { use, pct };
}

function materializePending() {
  ensureHitBank();
  let slot = 0;
  for (const [id, count] of Object.entries(run.pendingSwarm)) {
    const def = UNITS[id];
    const n = Math.max(0, Math.round(count));
    if (!def || n <= 0) continue;
    const { use, pct } = consumeHitBank(id, n);
    if (use <= 0) continue;
    const st = applyPercentToStats(unitBaseStats(def), pct);
    let corpseLeft = Math.min(use, corpseMarkedUnits(id, 'swarm'));
    for (let i = 0; i < use; i++) {
      const { x, y } = arenaSpawnPos('ally', slot, use + 4);
      const corpseBlast = corpseLeft > 0;
      if (corpseBlast) corpseLeft -= 1;
      run.units.push(makeUnit(def, 'ally', { ...st, corpseBlast }, x, y));
      slot++;
    }
    pushFloat(ARENA.x + 60, arenaGroundBand().top + 8, `${def.name}×${use}`, '#ffe08a');
  }
  for (const [id, stacks] of Object.entries(run.pendingScale)) {
    const def = UNITS[id];
    const s = Math.max(0, stacks);
    if (!def || s <= 0) continue;
    const lv = Math.max(1, Math.round(s));
    const { use, pct } = consumeHitBank(id, lv);
    if (use <= 0) continue;
    let st = applyPercentToStats(scaleStats(def, use), pct);
    if (id === 'blademaster') st = applyBladeEnhanceToStats(st);
    const { x, y } = arenaSpawnPos('ally', slot, 6);
    run.units.push(makeUnit(def, 'ally', {
      ...st,
      corpseBlast: corpseMarkedUnits(id, 'scale') > 0,
    }, x, y));
    slot++;
    pushFloat(ARENA.x + 60, arenaGroundBand().top + 20, `${def.name} Lv${use}`, '#c9b6ff');
  }
  for (const spec of run.pendingCustom || []) {
    const def = UNITS[spec.id];
    if (!def) continue;
    const { x, y } = arenaSpawnPos('ally', slot, 6);
    const u = makeUnit(def, 'ally', {
      atk: spec.atk,
      def: spec.def,
      hp: spec.hp,
      name: spec.name,
      drawScale: spec.drawScale || 1,
      splash: spec.splash || 0,
      corpseBlast: specHasCorpseBlast(spec),
    }, x, y);
    run.units.push(u);
    slot++;
    pushFloat(ARENA.x + 60, arenaGroundBand().top + 32, `${spec.name} 攻${spec.atk}`, '#d8c0ff');
  }
  if (isBeastBoard() && chimeraPiece() && UNITS.chimera) {
    const st = chimeraStats();
    const { x, y } = arenaSpawnPos('ally', slot, 6);
    run.units.push(makeUnit(UNITS.chimera, 'ally', {
      atk: st.atk,
      def: st.def,
      hp: st.hp,
      atkRange: st.atkRange,
      meleeCut: st.meleeCut,
      thorns: st.thorns,
      graftKinds: st.parts,
    }, x, y));
    slot += 1;
    const cutBit = st.meleeCut > 0 ? ` 近战-${Math.round(st.meleeCut * 100)}%` : '';
    pushFloat(ARENA.x + 60, arenaGroundBand().top + 44, `奇美拉 攻${st.atk} 血${st.hp}${cutBit}`, '#f0d2a0');
  }
  for (const f of run.floats) f.life = Math.min(f.life, 0.7);
  run.pendingSwarm = {};
  run.pendingScale = {};
  run.pendingCustom = [];
}

function makeUnit(def, side, overrides, x, y) {
  const o = overrides || {};
  const hitbox = o.hitbox
    ? { ...o.hitbox }
    : def.hitbox.kind === 'circle'
      ? { kind: 'circle', r: def.hitbox.r }
      : { kind: 'rect', w: def.hitbox.w, h: def.hitbox.h };
  return {
    side,
    id: def.id,
    name: o.name || def.name,
    drawScale: o.drawScale || 1,
    splash: o.splash || 0,
    corpseBlast: !!o.corpseBlast,
    meleeCut: o.meleeCut || 0,
    thorns: o.thorns || 0,
    graftKinds: o.graftKinds || null,
    role: def.role,
    color: def.color,
    x,
    y,
    atk: o.atk ?? def.atk,
    def: o.def ?? def.def,
    hp: o.hp ?? def.hp,
    maxHp: o.hp ?? def.hp,
    /** 血条白条回追：显示值 ≥ 当前 hp，受伤后停顿再追上 */
    hpGhost: o.hp ?? def.hp,
    hpGhostDelay: 0,
    moveSpeed: o.moveSpeed ?? def.moveSpeed,
    atkInterval: o.atkInterval ?? def.atkInterval,
    atkRange: o.atkRange ?? def.atkRange,
    atkMul: o.atkMul ?? def.atkMul,
    aoe: o.aoe ?? def.aoe,
    aoeMul: o.aoeMul ?? def.aoeMul,
    lifeSteal: o.lifeSteal ?? def.lifeSteal ?? 0,
    dodge: o.dodge ?? def.dodge ?? 0,
    crit: o.crit ?? def.crit ?? 0,
    hitbox,
    cd: 0,
    atkPhase: 'idle',
    atkT: 0,
    atkProgress: 0,
    atkIdleWait: 0,
    atkLock: null,
    faceX: side === 'ally' ? x + 40 : x - 40,
    faceY: y,
  };
}

function updateOneBall(b, dt, g) {
  if (!b || !b.alive) return;
  b.trail = b.trail || [];
  b.trail.push({ x: b.x, y: b.y });
  if (b.trail.length > 14) b.trail.shift();
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  if (bounceWalls(b, g) === 'end') {
    b.alive = false;
    return;
  }
  applyShapeHits(b, true);
  if (bounceWalls(b, g) === 'end') {
    b.alive = false;
    return;
  }
  tickLavaHazard(b);
  keepSpeed(b);

  if (b.hasteUntil && pieceTime() >= b.hasteUntil) {
    b.hasteUntil = 0;
    b.speedMul = Math.max(1, Math.min(b.speedMul || 1, 1.4));
    keepSpeed(b);
  }
  if (b.slowUntil && pieceTime() >= b.slowUntil) {
    b.slowUntil = 0;
    b.slowMul = 1;
    keepSpeed(b);
  }

  b.life -= dt;
  if (b.life <= 0) b.alive = false;
}

function updateBall(dt) {
  if (isBeastBoard()) return updateBeastDrop(dt);
  const copies = run.ballCopies || [];
  if ((!run.ball || !run.ball.alive) && !copies.some((c) => c.alive)) return;
  const g = gridOrigin();

  for (const uid of Object.keys(run.hitCd)) {
    run.hitCd[uid] -= dt;
    if (run.hitCd[uid] <= 0) delete run.hitCd[uid];
  }

  updateOneBall(run.ball, dt, g);
  if (run.ball?.endedOnLine) {
    for (const c of copies) c.alive = false;
  }
  for (const c of copies) updateOneBall(c, dt, g);
  if (run.ballCopies) run.ballCopies = run.ballCopies.filter((c) => c.alive);

  const mainAlive = !!(run.ball && run.ball.alive);
  const copyAlive = (run.ballCopies || []).some((c) => c.alive);
  if (!mainAlive && !copyAlive) settleFlightAndClash();
}

/** 火球或冰环还在引导：法师停在原地 */
function mageSpellChanneling() {
  if (!run?.atkFx) return false;
  for (const fx of run.atkFx) {
    if (fx.kind !== 'fireball' && fx.kind !== 'icering') continue;
    if ((fx.age || 0) < (fx.castTime || 0)) return true;
  }
  return false;
}

function updateCombat(dt) {
  refreshLoneHero();
  refreshAllAllyHaste();
  if (run.heroSkills) run.heroSkills.echoRangeMul = echoRangeMul();
  tryAdvanceMageCasts();
  tickFireZones(dt);
  const leftLine = ARENA.x + 8;
  const rightLine = ARENA.x + ARENA.w - 8;
  const pad = ARENA_GROUND.sidePad;
  const ground = arenaGroundBand();
  const allies = run.units.filter((u) => u.side === 'ally' && u.hp > 0 && !u.dying);
  const enemies = run.units.filter((u) => u.side === 'enemy' && u.hp > 0 && !u.dying);

  for (const u of run.units) {
    if (u.dying || u.hp <= 0) continue;
    if (u.id === 'chimera' && u.hurtAge != null) u.hurtAge += dt;
    tickMageStatus(u, dt);
    if (u.hp <= 0 || u.dying) continue;
    if (u.status?.freeze?.left > 0 || u.status?.stun?.left > 0) {
      u.moving = false;
      u.atkPhase = 'idle';
      continue;
    }
    const foes = u.side === 'ally' ? enemies : allies;
    const leapFoe = u.id === 'blademaster' && u.side === 'ally'
      ? pickLeapTarget(u, foes, run.heroSkills)
      : null;
    const target = leapFoe || nearestFoe(u, foes);
    const dir = u.side === 'ally' ? 1 : -1;
    u._heroSkills = manaHasteBlocksSkills()
      ? { ...BLOCKED_HERO_SKILLS, echoRangeMul: echoRangeMul() }
      : run.heroSkills;
    if (u.id === 'blademaster' && u.side === 'ally') {
      u._bladeCleave = ownsEnhance('blade_cleave') && whirlwindGhostedOnBoard();
      u._bladeCombo = ownsEnhance('blade_combo');
      u._cleaveEvery = BAFFLES.blade_cleave?.diminishFullHits || 3;
      u._cleaveMul = BAFFLES.blade_cleave?.toyValue || 1.1;
      u._comboMul = BAFFLES.blade_combo?.toyValue || 0.7;
    }
    u.moving = false;
    const { struck, moveMul } = tickAttack(u, foes, dt);

    if (struck) {
      // 法球等延后结算：等爆炸再扣血
      if (!struck.deferDamage) {
        applyStrikeHits(u, struck.hits);
      }
      if (struck.fx?.kind === 'whirlwind' && struck.fx.skillBranch === 'windeye') {
        for (const enemy of foes) {
          if (enemy.hp <= 0 || enemy.dying) continue;
          const d = Math.hypot(enemy.x - u.x, enemy.y - u.y);
          if (d <= (struck.fx.aoeR || 36) + 24) {
            enemy.x += (u.x - enemy.x) * 0.22;
            enemy.y += (u.y - enemy.y) * 0.22;
          }
        }
      }
      if (struck.fx?.kind === 'leap' && struck.fx.skillBranch === 'shockwave') {
        for (const enemy of foes) {
          if (enemy.hp <= 0 || enemy.dying) continue;
          if (Math.hypot(enemy.x - u.x, enemy.y - u.y) <= (u.atkRange || 0) * 1.5 * echoRangeMul()) {
            enemy.status = enemy.status || {};
            enemy.status.stun = { left: 2 };
          }
        }
      }
      if (struck.launchTornado) {
        run.atkFx.push({
          kind: 'tornado',
          fromX: u.x,
          fromY: u.y,
          toX: u.x,
          toY: u.y,
          atk: u.atk,
          atkMul: u.atkMul || 1,
          crit: u.crit || 0,
          lifeSteal: u.lifeSteal || 0,
          tornadoMul: struck.tornadoMul || 1.2,
          hitsLeft: 5,
          hitAcc: 0,
          aoeR: 36 * echoRangeMul(),
          age: 0,
          life: 1.7,
          maxLife: 1.7,
        });
        pushFloat(u.x, u.y - 18, '龙卷风', '#9ad7ff');
      }
      if (run.heroSkills?._skillReleased) {
        run.heroSkills._skillReleased = false;
        noteSkillReleased(u);
      }
      if (struck.fx?.cleave) pushFloat(u.x, u.y - 20, '顺劈', '#ff8a8a');
      if (struck.fx?.comboHits) struck.fx.comboAttacker = u;
      if (struck.fx?.kind === 'ranged' && u.id === 'lich') tuneLichOrbFx(u, struck.fx);
      run.atkFx.push(struck.fx);
    }

    const channeling = u.id === 'mage' && u.side === 'ally' && mageSpellChanneling();
    if (channeling) u._channelHold = { x: u.x, y: u.y };
    else u._channelHold = null;
    if (target) {
      u.faceX = target.x;
      u.faceY = target.y;
      if (!channeling && (leapFoe || inAttackRangeHero(u, target, run.heroSkills))) {
        // 站桩；前摇/后摇几乎不走，远程略微调向（不算行走动画）
        if ((u.role === 'ranged' || u.role === 'aoe') && u.atkPhase === 'idle') {
          const ang = Math.atan2(target.y - u.y, target.x - u.x);
          u.y += Math.sin(ang) * u.moveSpeed * dt * 0.15;
        }
      } else if (!channeling && u.atkPhase === 'idle') {
        const ang = Math.atan2(target.y - u.y, target.x - u.x);
        u.x += Math.cos(ang) * u.moveSpeed * dt * moveMul;
        u.y += Math.sin(ang) * u.moveSpeed * dt * moveMul;
        u.moving = moveMul > 0.05;
      }
    } else if (!channeling && u.atkPhase === 'idle') {
      u.x += dir * u.moveSpeed * dt * moveMul;
      u.y += (ground.mid - u.y) * 0.35 * dt;
      u.moving = moveMul > 0.05;
      // 无目标时朝行进方向（敌朝左、己朝右），避免沿用出生点 face 走过坐标后翻面
      u.faceX = u.x + dir * 40;
      u.faceY = u.y;
    }

    u.x = Math.max(ARENA.x + pad, Math.min(ARENA.x + ARENA.w - pad, u.x));
    u.y = Math.max(ground.top, Math.min(ground.bottom, u.y));
  }

  separateUnits(run.units.filter((u) => !u.dying && u.hp > 0), dt);
  for (const u of run.units) {
    if (!u._channelHold) continue;
    u.x = u._channelHold.x;
    u.y = u._channelHold.y;
    u.moving = false;
  }

  // 破底线：伤害吃攻防倍率
  for (const u of [...run.units]) {
    if (u.dying || u.hp <= 0) continue;
    const breach = Math.max(1, Math.round(u.atk * (u.atkMul || 1)));
    if (u.side === 'ally' && u.x + hitboxRadiusApprox(u.hitbox) >= rightLine) {
      pushFloat(rightLine - 10, u.y, '突破', '#9dffb0');
      beginDeath(u);
    }
    if (u.side === 'enemy' && u.x - hitboxRadiusApprox(u.hitbox) <= leftLine) {
      const waveT = Math.max(0, Math.min(1, (run.wave - 1) / Math.max(1, TOTAL_WAVES - 1)));
      const curve = 0.7 - waveT * 0.5;
      const rawBreach = Math.max(1, Math.round(breach * curve));
      const cap = run.baseBreachCap ?? Math.max(1, Math.round(SELF_HP_MAX * 0.5));
      const remain = Math.max(0, cap - (run.baseBreachDamage || 0));
      const dealt = Math.min(rawBreach, remain);
      run.baseBreachDamage = (run.baseBreachDamage || 0) + dealt;
      run.selfHp -= dealt;
      pushFloat(leftLine + 10, u.y, `�Ʒ�-${dealt}`, '#ff9d9d');
      beginDeath(u);
    }
  }

  harvestDeaths();
  tickDeaths(dt);
  tickUnitHpBars(dt);

  for (const f of run.floats) {
    f.life -= dt;
    f.y -= 20 * dt;
  }
  run.floats = run.floats.filter((f) => f.life > 0);

  for (const fx of run.atkFx) {
    fx.age = (fx.age || 0) + dt;
    fx.life -= dt;
    // 法球落地爆炸结算
    if (fx.kind === 'orb' && fx.pendingHits && !fx.boomed && fx.age >= (fx.flightTime || 0.35)) {
      fx.boomed = true;
      const caster = run.units.find((u) => u.id === 'mage' && u.side === 'ally' && u.hp > 0 && !u.dying) || null;
      applyStrikeHits(caster || { lifeSteal: 0, hp: 0, maxHp: 1, x: fx.toX, y: fx.toY }, fx.pendingHits);
      fx.pendingHits = null;
    }
    if (fx.kind === 'fireball' && !fx.boomed && fx.age >= (fx.flightTime || 0.32)) {
      fx.boomed = true;
      const living = run.units.find((u) => u.id === 'mage' && u.side === 'ally' && u.hp > 0 && !u.dying) || null;
      const caster = living || {
        atk: fx.atk || 1,
        atkMul: fx.atkMul || 1,
        crit: fx.crit || 0,
        lifeSteal: fx.lifeSteal || 0,
        hp: 0,
        maxHp: 1,
        dying: true,
        x: fx.toX,
        y: fx.toY,
      };
      const r = fx.aoeR || FIREBALL_R;
      const inside = run.units.filter((u) => (
        u.side === 'enemy' && u.hp > 0 && !u.dying
        && Math.hypot(u.x - fx.toX, u.y - fx.toY) <= r
      ));
      const hits = spellHits(caster, inside, fx.dmgRatio || 1.2);
      applyStrikeHits(living || caster, hits);
      for (const h of hits) {
        if (h.dodge || !h.target || h.target.hp <= 0 || h.target.dying) continue;
        applyElement(h.target, 'burn', h.burnAtk || caster.atk || 1);
      }
      if (fx.branch === 'domain') {
        run.fireZones = run.fireZones || [];
        run.fireZones.push({ x: fx.toX, y: fx.toY, r: r * 1.05, left: 5, acc: 0, atk: caster.atk || 1 });
      }
    }
    if (fx.kind === 'icering') tickIceRing(fx);
    if (fx.kind === 'tornado') tickTornado(fx, dt);
    // 跳斩：落地瞬间才结算伤害（与抛物线落地进度一致）
    if (
      fx.kind === 'leap'
      && fx.pendingHits
      && !fx.boomed
      && fx.age >= (fx.maxLife || 0.58) * (fx.landAt || 0.55)
    ) {
      fx.boomed = true;
      const caster = run.units.find((u) => u.id === 'blademaster' && u.side === 'ally' && u.hp > 0 && !u.dying) || null;
      applyStrikeHits(
        caster || { lifeSteal: 0, hp: 0, maxHp: 1, x: fx.toX, y: fx.toY },
        fx.pendingHits,
      );
      fx.pendingHits = null;
    }
    if (fx.comboHits && !fx.comboDone && fx.age >= (fx.comboAt || 0.14)) {
      fx.comboDone = true;
      const caster = fx.comboAttacker || { lifeSteal: 0, hp: 0, maxHp: 1, x: fx.fromX, y: fx.fromY };
      applyStrikeHits(caster, fx.comboHits);
      fx.comboHits = null;
    }
  }
  run.atkFx = run.atkFx.filter((fx) => fx.life > 0);

  if (run.selfHp <= 0) {
    run.selfHp = 0;
    finish(false);
    return;
  }
  if (!run.units.some((u) => u.side === 'enemy')) {
    run.enemyHp = 0;
    onWaveWin();
    return;
  }
  if (run.enemyHp <= 0) {
    run.enemyHp = 0;
    onWaveWin();
  }
}

function updateFloatsOnly(dt) {
  for (const f of run.floats) {
    f.life -= dt;
    f.y -= 20 * dt;
  }
  run.floats = run.floats.filter((f) => f.life > 0);
  updateShatterFx(dt);
}

function onWaveWin() {
  applyImmortalSpring();
  clearStrategyWaveFx();
  if (run.wave >= TOTAL_WAVES) {
    finish(true);
    return;
  }
  run.units = [];
  run.atkFx = [];
  run.fireZones = [];
  state = 'rogue';
  openRogue();
  refreshHud();
}

function finish(win) {
  run.result = { win, wave: run.wave };
  state = 'result';
  showScreen('result');
  el.popupRogue.classList.add('hidden');
  el.popupPlace.classList.add('hidden');
  el.popupMuster?.classList.add('hidden');
  el.resultTitle.textContent = win ? '胜利' : '失败';
  el.resultDesc.textContent = win
    ? `通关全部 ${TOTAL_WAVES} 波`
    : `止步第 ${run.wave} 波`;
  if (el.resultDetails) {
    const reason = win ? '通关' : (run.selfHp <= 0 ? '基地生命耗尽' : '本波未能守住');
    const stars = Object.values(run.pieces || {}).filter((p) => (p.star || 1) > 1).length;
    el.resultDetails.innerHTML = `<summary>查看本局详细数据</summary><p>阵营：${run.factionId || 'human'} · 波次 ${run.wave}/${TOTAL_WAVES}</p><p>基地生命 ${run.selfHp} · 升星挡板 ${stars} · 背包 ${bagFilledCount()}</p><p>结果：${reason}</p>`;
  }
  setHint('');
}

function ownsEnhance(id) {
  return (run.enhances?.[id] || 0) > 0;
}

function upcomingBossPreview() {
  if (!run) return '';
  for (const ahead of [1, 2]) {
    const meta = waveBossMeta(run.wave + ahead);
    if (meta) return `${ahead}波后是${meta.name}。${meta.tip}`;
  }
  return '';
}

/** 本波有旋风斩挡板已经虚化过（虚化结束后仍然算） */
function whirlwindGhostedOnBoard() {
  return Object.values(run.pieces || {}).some((p) => p.typeId === 'whirlwind' && p.ghostedThisWave);
}

function rogueOwnedIds() {
  const owned = Object.values(run.pieces).map((p) => p.typeId);
  for (const id of Object.keys(run.enhances || {})) owned.push(id);
  for (const item of run.bag || []) {
    if (item?.id) owned.push(item.id);
  }
  return owned;
}

function rogueTagOf(b) {
  if (b.hitMode === 'enhance' || b.category === 'enhance') return '强化';
  if (b.category === 'unit') return b.hitMode === 'swarm' ? '数量' : '成长';
  if (b.category === 'hero') return '英雄';
  if (b.category === 'skill') return '技能';
  if (b.category === 'pad') return '地块';
  if (b.category === 'toy' || b.category === 'mod') return '改装';
  return '陷阱';
}

function rogueBuildLineOf(b) {
  const tag = buildTagOf(b);
  return tag ? (BUILD_TAG_LABEL[tag] || tag) : '';
}

function chimeraGrowFits(extraCount) {
  const host = chimeraPiece();
  if (!host) return false;
  const cells = [[0, 0], [1, 0], [2, 0], [3, 0]];
  for (let i = 0; i < extraCount; i++) cells.push([4 + i, 0]);
  const world = worldCells(host.ox, host.oy, cells, host.rot);
  if (!cellsInBounds(world, GRID_W, GRID_H)) return false;
  for (const c of world) {
    const occ = run.grid[c.y]?.[c.x];
    if (occ != null && occ !== host.uid) return false;
  }
  return true;
}

function restampChimera() {
  const host = chimeraPiece();
  if (!host) return;
  clearPieceFromGrid(host.uid);
  stampPieceOnGrid(host.uid);
}

function grantEnhance(id) {
  const b = BAFFLES[id];
  if (!b) return false;
  if (id === 'chimera_grow') {
    const next = (run.enhances?.chimera_grow || 0) + 1;
    if (!chimeraGrowFits(next)) {
      setHint('右侧没有空格，生长放不下');
      return false;
    }
  }
  run.enhances = run.enhances || {};
  run.enhances[id] = (run.enhances[id] || 0) + 1;
  if (id === 'chimera_grow') restampChimera();
  return true;
}

function pickEnhance(id) {
  const b = BAFFLES[id];
  if (!b || !grantEnhance(id)) return;
  run.pendingBaffle = null;
  setHint(`获得强化：${b.name}`);
  finishWaveReward();
}

function currentBladeEnhance() {
  return bladeEnhanceStats(
    run.bladeBaffleHitsWave || 0,
    run.bladeBaffleHitsRun || 0,
    Object.keys(run.enhances || {}),
  );
}

function applyBladeEnhanceToStats(stats) {
  const b = currentBladeEnhance();
  const out = { ...stats };
  out.atk = (out.atk || 0) + b.atk;
  out.hp = (out.hp || 0) + b.hp;
  out.lifeSteal = (out.lifeSteal || 0) + b.lifeSteal;
  out.dodge = (out.dodge || 0) + b.dodge;
  out.crit = (out.crit || 0) + b.crit;
  return out;
}

/** 命中剑圣挡板时飘字：刚触发的强化 */
function bladeEnhanceHitTip() {
  const owned = Object.keys(run.enhances || {});
  if (!owned.length) return '';
  const bits = [];
  for (const id of owned) {
    const b = BAFFLES[id];
    if (!b || b.hitMode !== 'enhance') continue;
    const hits = enhanceHitsArePermanent(b)
      ? (run.bladeBaffleHitsRun || 0)
      : (run.bladeBaffleHitsWave || 0);
    const every = Math.max(1, b.diminishFullHits || 1);
    if (hits % every !== 0) continue;
    if (b.toyEffect === 'bladeAtk') bits.push(`+${b.toyValue || 1}攻`);
    else if (b.toyEffect === 'bladeHp') bits.push(`+${b.toyValue || 1}血`);
    else if (b.toyEffect === 'bladeLifeSteal') bits.push(`+${Math.round((b.toyValue || 0) * 100)}%吸血`);
    else if (b.toyEffect === 'bladeDodge') bits.push(`+${Math.round((b.toyValue || 0) * 100)}%闪避`);
    else if (b.toyEffect === 'bladeCrit') bits.push(`+${Math.round((b.toyValue || 0) * 100)}%暴击`);
  }
  return bits.length ? `强化 ${bits.join(' ')}` : '';
}

const BAG_SIZE = 25;

function ensureBag() {
  if (!run.bag || run.bag.length !== BAG_SIZE) {
    const next = Array.from({ length: BAG_SIZE }, () => null);
    if (Array.isArray(run.bag)) {
      run.bag.forEach((item, i) => {
        if (i < BAG_SIZE) next[i] = item;
      });
    }
    run.bag = next;
  }
  return run.bag;
}

function bagFilledCount() {
  return ensureBag().filter(Boolean).length;
}

function firstEmptyBagSlot() {
  return ensureBag().findIndex((slot) => !slot);
}

function bagShortName(id) {
  const name = BAFFLES[id]?.name || '';
  return name.length <= 2 ? name : name.slice(0, 2);
}

function setBagOpen(open) {
  if (!el.popupBag) return;
  if (open) {
    setStrategyOpen(false);
    setShopOpen(false);
  }
  el.popupBag.classList.toggle('hidden', !open);
  if (open) renderBag();
}

function renderStrategySlots() {
  if (!el.strategySlots) return;
  ensureStrategyState();
  el.strategySlots.innerHTML = '';
  const owned = run?.strategyCards || [];
  if (el.strategyTip) {
    el.strategyTip.textContent = owned.length
      ? `最多装备 3 张。已装备 ${owned.length} 张。`
      : '最多装备 3 张。当前没有策略卡。';
  }
  for (let i = 0; i < 3; i++) {
    const slot = document.createElement('div');
    const id = owned[i];
    const card = id ? STRATEGY_CARDS[id] : null;
    slot.className = card ? 'strategy-slot filled' : 'strategy-slot';
    if (card) {
      slot.innerHTML = `<strong>${card.name}</strong><span>${card.desc}</span>`;
      slot.title = card.desc;
    } else {
      slot.textContent = '空';
    }
    el.strategySlots.appendChild(slot);
  }
}

function setStrategyOpen(open) {
  if (!el.popupStrategy) return;
  if (open) {
    setBagOpen(false);
    setShopOpen(false);
    renderStrategySlots();
  }
  el.popupStrategy.classList.toggle('hidden', !open);
}

function setShopOpen(open) {
  if (!el.popupShop) return;
  if (open) {
    setBagOpen(false);
    setStrategyOpen(false);
  }
  el.popupShop.classList.toggle('hidden', !open);
}

function setPauseOpen(open) {
  if (!el.popupPause) return;
  if (open) {
    if (!run) return;
    setBagOpen(false);
    setStrategyOpen(false);
    setShopOpen(false);
    el.popupPieceDetail?.classList.add('hidden');
    run.detailUid = null;
    run.detailBagIndex = null;
    run.paused = true;
    el.popupPause.classList.remove('hidden');
    el.btnPause?.classList.add('active');
    setHint('已暂停');
    return;
  }
  if (run) run.paused = false;
  el.popupPause.classList.add('hidden');
  el.btnPause?.classList.remove('active');
}

function returnToTitle() {
  run = null;
  state = 'title';
  drag = null;
  stopTutorial(false);
  el.popupPause?.classList.add('hidden');
  el.popupBag?.classList.add('hidden');
  el.popupStrategy?.classList.add('hidden');
  el.popupStrategyPick?.classList.add('hidden');
  el.popupShop?.classList.add('hidden');
  el.popupPieceDetail?.classList.add('hidden');
  el.popupRogue?.classList.add('hidden');
  el.popupPlace?.classList.add('hidden');
  el.popupMuster?.classList.add('hidden');
  el.btnPause?.classList.remove('active');
  showScreen('title');
}

function renderDetailStars(star) {
  if (!el.pieceDetailStars) return;
  const n = Math.max(1, Math.min(5, star || 1));
  el.pieceDetailStars.innerHTML = '';
  el.pieceDetailStars.setAttribute('aria-label', `${n}星`);
  for (let i = 1; i <= 5; i++) {
    const mark = document.createElement('span');
    mark.className = i <= n ? 'pd-star on' : 'pd-star';
    mark.textContent = '★';
    el.pieceDetailStars.appendChild(mark);
  }
}

function pieceDetailName(id, name, branch) {
  const branchName = branch ? V03_SKILL_META[id]?.branches?.[branch] : '';
  return branchName ? `${name} · ${branchName}` : name;
}

function fillPieceDetailView({ id, name, star, branch, effect, upgradeText }) {
  const def = BAFFLES[id];
  const typeLabel = def ? rogueTagOf(def) : '挡板';
  el.pieceDetailTitle.textContent = pieceDetailName(id, name, branch);
  if (el.pieceDetailIcon) {
    el.pieceDetailIcon.textContent = bagShortName(id);
    el.pieceDetailIcon.style.background = def?.color || '#6d8294';
  }
  if (el.pieceDetailType) el.pieceDetailType.textContent = typeLabel;
  renderDetailStars(star);
  if (el.pieceDetailKind) el.pieceDetailKind.textContent = typeLabel;
  if (el.pieceDetailEffect) el.pieceDetailEffect.textContent = effect;
  if (el.pieceDetailUpgrade) el.pieceDetailUpgrade.textContent = upgradeText;
}

function showBagInfo(index) {
  const item = ensureBag()[index];
  const b = item ? BAFFLES[item.id] : null;
  if (!b) return;
  run.detailUid = null;
  run.detailBagIndex = index;
  const star = item.star || 1;
  fillPieceDetailView({
    id: item.id,
    name: b.name,
    star,
    branch: item.branch || null,
    effect: skillDetailText({ typeId: item.id, star, branch: item.branch || null }, b),
    upgradeText: star >= 3 ? '已达到三星' : '放到棋盘后才能升星',
  });
  el.pieceUpgrade.disabled = true;
  el.pieceUpgrade.textContent = '升星需放置';
  el.pieceBranchA.classList.add('hidden'); el.pieceBranchB.classList.add('hidden');
  el.pieceTake.textContent = '取出';
  el.pieceTake.disabled = false;
  el.popupPieceDetail.classList.remove('hidden');
}

function renderBag() {
  if (!run || !el.bagGrid) return;
  const bag = ensureBag();
  const n = bag.filter(Boolean).length;
  if (el.bagCount) el.bagCount.textContent = String(n);
  if (el.bagTip) {
    el.bagTip.textContent = state === 'rest'
      ? '5×5。点棋盘挡板存入，点有货的格子放回棋盘。'
      : '5×5。三选一只能存一张，存入后本波结束。';
  }
  el.bagGrid.innerHTML = '';
  bag.forEach((item, index) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    const def = item ? BAFFLES[item.id] : null;
    btn.className = def ? 'bag-slot filled' : 'bag-slot';
    btn.textContent = def ? bagShortName(item.id) : '';
    if (def) btn.style.background = def.color;
    btn.title = def ? def.name : '空';
    btn.addEventListener('click', () => showBagInfo(index));
    el.bagGrid.appendChild(btn);
  });
}

function storePieceInBag(uid) {
  const piece = run.pieces[uid];
  if (!piece || isPieceLocked(piece) || piece.bossHazard) {
    setHint('这块不能收进背包');
    return false;
  }
  const slot = firstEmptyBagSlot();
  if (slot < 0) {
    setHint('背包已满');
    return false;
  }
  ensureBag()[slot] = {
    id: piece.typeId,
    rot: piece.rot || 0,
    oneRound: !!piece.oneRound,
    bornWave: piece.bornWave,
    boneElim: piece.boneElim || 0,
    star: piece.star || 1,
    branch: piece.branch || null,
  };
  clearPieceFromGrid(uid);
  delete run.pieces[uid];
  setHint(`已收进背包：${BAFFLES[piece.typeId]?.name || ''}`);
  renderBag();
  return true;
}

function stashBaffleInBag(id) {
  const slot = firstEmptyBagSlot();
  if (slot < 0) {
    setHint('背包已满');
    return false;
  }
  ensureBag()[slot] = { id, rot: 0, oneRound: false };
  setHint(`已暂存：${BAFFLES[id]?.name || ''}`);
  renderBag();
  return true;
}

function takeBagSlot(index) {
  const item = ensureBag()[index];
  if (!item) {
    setHint('空格。休整时点棋盘挡板即可存入');
    return;
  }
  if (state !== 'rest') {
    setHint('休整时才能从背包取出');
    return;
  }
  const b = BAFFLES[item.id];
  if (!b) return;
  if (b.hitMode === 'enhance' || b.category === 'enhance') {
    if (!grantEnhance(item.id)) return;
    run.bag[index] = null;
    renderBag();
    setHint(`获得强化：${b.name}`);
    return;
  }
  run.pendingBaffle = item.id;
  run.placeFromBag = index;
  setBagOpen(false);
  openPlace();
  run.placeRot = 0;
  refreshPlacePreview();
}

/** 棋盘上任一旋转都放得下才进入放置；强化里只有生长会占奇美拉右侧 */
function baffleFitsOnBoard(id) {
  const b = BAFFLES[id];
  if (!b) return false;
  if (b.hitMode === 'enhance' || b.category === 'enhance') {
    if (id === 'chimera_grow') return chimeraGrowFits((run.enhances?.chimera_grow || 0) + 1);
    return true;
  }
  for (const rot of [0]) {
    for (let y = 0; y < GRID_H; y++) {
      for (let x = 0; x < GRID_W; x++) {
        if (canPlaceType(id, x, y, rot)) return true;
      }
    }
  }
  return false;
}

/** 三选一选定并收进背包：波次加一，进下一波休整 */
function finishRogueStash(id, hint) {
  if (state !== 'rogue') return false;
  if (!stashBaffleInBag(id)) return false;
  run.pendingBaffle = null;
  run.placeFromBag = null;
  setHint(hint);
  finishWaveReward();
  return true;
}

/** 放弃本波三选一：不拿奖励，直接进下一波休整 */
function skipRogue() {
  if (state !== 'rogue') return;
  run.pendingBaffle = null;
  const before = run.selfHp;
  run.selfHp = Math.min(selfHpMax(), run.selfHp + 2);
  const healed = run.selfHp - before;
  setHint(`已放弃本波奖励，恢复${healed}点基地生命`);
  finishWaveReward();
}


function rewardImmediatelyValid(id) {
  const b = BAFFLES[id];
  if (!b || !run) return false;
  const isEnhance = b.hitMode === 'enhance' || b.category === 'enhance';
  if (isEnhance) {
    if (!baffleFitsOnBoard(id)) return false;
    if (id.startsWith('blade_')) return Object.values(run.pieces).some((p) => p.typeId === 'blademaster');
    if (id.startsWith('chimera_')) return Object.values(run.pieces).some((p) => p.typeId === 'chimera');
  }
  if (id === 'fireball' || id === 'icering') {
    return Object.values(run.pieces).some((p) => p.typeId === 'mage');
  }
  return true;
}

function enhanceTargetTip(id) {
  if (id.startsWith('chimera_')) return '作用于棋盘上的奇美拉挡板';
  if (id.startsWith('blade_')) return '作用于棋盘上的剑圣挡板';
  return '作用于棋盘上的对应挡板';
}

function openRogue() {
  state='rogue'; run.pendingBaffle=null;
  el.rogueRefresh.hidden=false; el.rogueRefresh.disabled=!run.rogueRefreshes;
  showScreen('rogue');
  el.popupPlace.classList.add('hidden');
  el.popupRogue.classList.remove('hidden');
  setBagOpen(false);
  setStrategyOpen(false);
  setShopOpen(false);
  el.rogueSkip?.classList.remove('hidden');
  const title = rogueTitleEl();
  if (title) title.textContent = '选一个挡板';

  const owned = rogueOwnedIds();
  const rawPicks = pickRogueOptions(8, owned, run.factionId || 'human');
  const picks = run.offer ??= rawPicks.filter(rewardImmediatelyValid).slice(0, 3);
  el.rogueOptions.innerHTML = '';
  if (el.rogueRefresh) el.rogueRefresh.textContent = `刷新奖励（${run.rogueRefreshes}）`;
  for (const id of picks) {
    const b = BAFFLES[id];
    const ownedPiece = Object.values(run.pieces || {}).filter((p) => p.typeId === id).sort((x, y) => (y.star || 1) - (x.star || 1))[0];
    const previewDesc = (b.hitMode === 'skill' && typeof skillDetailText === 'function')
      ? skillDetailText({ typeId: id, star: Math.min(3, (ownedPiece?.star || 0) + 1), branch: ownedPiece?.branch || null }, b)
      : b.desc;
    const tag = rogueTagOf(b);
    const buildLine = rogueBuildLineOf(b);
    const partner = synergyPartnerName(buildTagOf(b), owned);
    const isEnhance = b.hitMode === 'enhance' || b.category === 'enhance';
    const shapeTip = isEnhance ? enhanceTargetTip(id) : (SHAPE_LABEL[b.shape] || b.shape);
    const cells = isEnhance ? 0 : occupyCount(b.footprint);
    const img = getImage(images, ASSET_PATHS.baffle[id]);
    const iconUrl = img ? preparedIconUrl(img) : null;
    const swatch = iconUrl
      ? `<span class="rc-slot"><span class="swatch img" style="background-image:url(${iconUrl})"></span></span>`
      : `<span class="rc-slot"><span class="swatch" style="background:${b.color}"></span></span>`;
    const btn = document.createElement('div');
    btn.className = `option-card rogue-card build-${buildTagOf(b) || 'none'}`;
    const lineBit = buildLine ? ` · ${buildLine}` : '';
    const head = isEnhance
      ? `${b.name} · ${tag}${lineBit}`
      : `${b.name} · ${tag}${lineBit} · ${cells}格`;
    const synTip = partner ? `<span class="rogue-synergy">搭配：已有${partner}</span>` : '';
    btn.innerHTML = `${rogueCardChrome()}${swatch}<strong>${head}</strong><small>${previewDesc}<br/>${shapeTip}${synTip ? `<br/>${synTip}` : ''}</small>`;
    const stash = document.createElement('button');
    stash.type = 'button';
    stash.className = 'rogue-stash';
    stash.textContent = '存入背包';
    stash.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const name = BAFFLES[id]?.name || '';
      finishRogueStash(id, `已放进背包：${name}，本波已选定`);
    });
    btn.appendChild(stash);
    btn.addEventListener('click', () => {
      if (state !== 'rogue') return;
      const name = BAFFLES[id]?.name || '';
      if (isEnhance) pickEnhance(id);
      else {
        run.placeFromBag = null;
        run.pendingBaffle = id;
        openPlace();
      }
    });
    el.rogueOptions.appendChild(btn);
  }
  setHint('波间三选一：选一张摆放。可调整棋盘或存入背包');
}

function openPlace() {
  el.popupRogue.classList.add('hidden');
  el.popupPlace.classList.remove('hidden');
  state = 'place';
  run.placeRot = 0;
  const b = BAFFLES[run.pendingBaffle];
  refreshPlacePreview();
  // 找第一个可放原点
  outer: for (let y = 0; y < GRID_H; y++) {
    for (let x = 0; x < GRID_W; x++) {
      if (canPlaceType(run.pendingBaffle, x, y, run.placeRot)) {
        run.placeCursor = { x, y };
        break outer;
      }
    }
  }
  setHint('点选原点格，按预设方向确认放置');
  refreshHud();
}

function refreshPlacePreview() {
  const b = BAFFLES[run.pendingBaffle];
  if (!b) return;
  const n = occupyCount(b.footprint);
  const modeLabel = b.hitMode === 'swarm' ? '数量' : (b.hitMode === 'pass' ? '穿过' : '成长');
  el.placePreview.textContent = `放置：${b.name}（占${n}格·${modeLabel}·固定方向）`;
}

function enterRest() {
  activateStrategyCards();
  clearStrategyWaveFx();
  el.popupStrategyPick?.classList.add('hidden');
  run.offer=null; run.placeFromBag=null; run.pendingBaffle=null; drag=null;
  el.btnSpeed.classList.toggle('speed-2', run.battleSpeed === 2);
  el.btnSpeed.setAttribute('aria-label', run.battleSpeed === 2 ? '2倍速' : '1倍速');
  el.btnBag?.classList.remove('hidden');
  purgeOneRoundPieces();
  run.fired = false;
  run.ball = null;
  run.ballCopies = [];
  run.rail = null;
  run.fallBalls = [];
  run.pendingSwarm = {};
  run.pendingScale = {};
  run.pendingCustom = [];
  run.hitCd = {};
  run.echoCharges = 0;
  // 剑圣强化命中默认波次清零；本局永久类仍看 bladeBaffleHitsRun
  run.bladeBaffleHitsWave = 0;
  refreshPieceWaveState();
  run.refreshFlashUntil = performance.now() / 1000 + 1.6;
  spawnWaveEnemies();
  const bossMeta = applyBossHazardsForWave();
  state = 'rest';
  showScreen('battle');
  setBagOpen(false);
  setStrategyOpen(false);
  setShopOpen(false);
  setPauseOpen(false);
  renderBag();
  el.popupRogue.classList.add('hidden');
  el.popupPlace.classList.add('hidden');
  el.popupMuster?.classList.add('hidden');
  const preview = upcomingBossPreview();
  setHint(
    bossMeta
      ? bossMeta.tip
      : (preview
        || (isUndeadBoard()
          ? '亡灵棋盘 · 碰上挡板虚化10秒，球落回蓝线即停'
          : (isBeastBoard()
            ? '兽人棋盘 · 嵌合点不能叠在一起。吞噬加成本波结算，下波清零'
            : '本波挡板已刷新 · 拖整块换位，瞄准后发射'))),
  );
  refreshHud();
}

function confirmPlace() {
  if (!run.pendingBaffle) return;
  run.placeRot = 0;
  const { x, y } = run.placeCursor;
  if (!canPlaceType(run.pendingBaffle, x, y, run.placeRot)) {
    setHint('占格冲突或越界，请调整棋盘或换位置');
    return;
  }
  const fromBag = run.placeFromBag;
  const bagItem = fromBag != null ? ensureBag()[fromBag] : null;
  const placedUid = placePiece(
    run.pendingBaffle,
    x,
    y,
    run.placeRot,
    {
      ...(bagItem?.oneRound ? { oneRound: true, bornWave: bagItem.bornWave } : {}),
      ...(bagItem?.boneElim ? { boneElim: bagItem.boneElim } : {}),
      ...(bagItem?.star ? { star: bagItem.star } : {}),
      ...(bagItem?.branch ? { branch: bagItem.branch } : {}),
    },
  );
  if (placedUid != null) growBoneCall(run.pieces[placedUid]);
  const placedName = BAFFLES[run.pendingBaffle]?.name || '';
  run.pendingBaffle = null;
  if (fromBag != null) {
    ensureBag()[fromBag] = null;
    run.placeFromBag = null;
    state = 'rest';
    el.popupPlace.classList.add('hidden');
    showScreen('battle');
    setHint(`已放回棋盘：${placedName}`);
    renderBag();
    return;
  }
  finishWaveReward();
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/* ---------- draw ---------- */

function resize() {
  dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(W * dpr);
  canvas.height = Math.floor(H * dpr);
  // 等比装进舞台，禁止非等比拉伸（否则瞄准线视觉角度 ≠ 实际弹射角）
  const stage = canvas.parentElement;
  const sw = Math.max(1, stage?.clientWidth || W);
  const sh = Math.max(1, stage?.clientHeight || H);
  const scale = Math.min(sw / W, sh / H);
  canvas.style.width = `${Math.max(1, Math.floor(W * scale))}px`;
  canvas.style.height = `${Math.max(1, Math.floor(H * scale))}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function drawPixelRect(x, y, w, h, fill, stroke) {
  ctx.fillStyle = fill;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1;
    ctx.strokeRect(Math.round(x) + 0.5, Math.round(y) + 0.5, Math.round(w) - 1, Math.round(h) - 1);
  }
}

/**
 * 银色双线饰框：整像素描边（四边等宽）+ 对称四角，亮度偏低银
 * @param {number} [inset=0] 向外扩边
 */
function drawSilverOrnateFrame(x, y, w, h, inset = 0) {
  const ox = Math.round(x - inset);
  const oy = Math.round(y - inset);
  const ow = Math.round(w + inset * 2);
  const oh = Math.round(h + inset * 2);
  if (ow < 24 || oh < 24) return;

  // 压暗银：避免近白高光造成一边更亮的错觉
  const hi = '#a8b4c0';
  const mid = '#7e8c9a';
  const lo = '#5a6876';
  const deep = '#3e4a56';

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  /** 1px 矩形环（四边同宽，避免 strokeRect 半像素不对称） */
  function ring(rx, ry, rw, rh, color, t = 1) {
    ctx.fillStyle = color;
    ctx.fillRect(rx, ry, rw, t);
    ctx.fillRect(rx, ry + rh - t, rw, t);
    ctx.fillRect(rx, ry, t, rh);
    ctx.fillRect(rx + rw - t, ry, t, rh);
  }

  ring(ox, oy, ow, oh, deep, 1);
  ring(ox + 1, oy + 1, ow - 2, oh - 2, mid, 1);
  ring(ox + 2, oy + 2, ow - 4, oh - 4, lo, 1);

  const gap = 3;
  const ix = ox + 3 + gap;
  const iy = oy + 3 + gap;
  const iw = ow - 2 * (3 + gap);
  const ih = oh - 2 * (3 + gap);
  ring(ix, iy, iw, ih, lo, 1);
  ring(ix + 1, iy + 1, iw - 2, ih - 2, mid, 1);

  // 四角：等长 L 臂 + 内侧小阶梯（四角镜像对称）
  const arm = Math.min(14, Math.max(10, Math.floor(Math.min(ow, oh) * 0.07)));
  const step = 4;
  function corner(cx, cy, dx, dy) {
    ctx.fillStyle = mid;
    // 外 L（2px 厚）
    for (let i = 0; i < arm; i++) {
      ctx.fillRect(cx + dx * i, cy, 1, 2);
      ctx.fillRect(cx, cy + dy * i, 2, 1);
    }
    ctx.fillStyle = hi;
    for (let i = 2; i < arm - 1; i++) {
      ctx.fillRect(cx + dx * i, cy + dy * 1, 1, 1);
      ctx.fillRect(cx + dx * 1, cy + dy * i, 1, 1);
    }
    // 内阶梯
    ctx.fillStyle = mid;
    for (let i = 0; i <= step; i++) {
      ctx.fillRect(cx + dx * step, cy + dy * (step + i), 1, 1);
      ctx.fillRect(cx + dx * (step + i), cy + dy * step, 1, 1);
    }
    ctx.fillStyle = hi;
    ctx.fillRect(cx + dx * step, cy + dy * step, 1, 1);
  }
  const m = 3;
  corner(ox + m, oy + m, 1, 1);
  corner(ox + ow - m - 1, oy + m, -1, 1);
  corner(ox + m, oy + oh - m - 1, 1, -1);
  corner(ox + ow - m - 1, oy + oh - m - 1, -1, -1);

  ctx.restore();
}

function draw() {
  ctx.imageSmoothingEnabled = false;
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#1a2430');
  grad.addColorStop(0.35, '#243848');
  grad.addColorStop(1, '#15202a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  if (!run || state === 'title' || state === 'result') return;
  drawArena();
  drawGrid();
  drawBeastRails();
  drawAim();
  drawBallFx();
  drawBall();
  drawDragGhost();
  drawFloats();
  drawFlightBarOnCanvas();
}

function drawFlightBarOnCanvas() {
  if (state !== 'flying' || !run.ball) return;
  const x = GRID.x;
  const y = GRID.y - 18;
  const w = GRID_W * GRID.cell;
  const ratio = Math.max(0, run.ball.life / run.ball.lifeMax);
  drawPixelRect(x, y, w, 8, '#1a1208', '#0d141c');
  drawPixelRect(x + 1, y + 1, (w - 2) * ratio, 6, '#b9a0ff', null);
}

function previewFrameRect() {
  const a = ARENA;
  return { x: a.x - 2, y: a.y - 2, w: a.w + 4, h: a.h + 4, border: 16 };
}

function previewInnerRect() {
  const f = previewFrameRect();
  return {
    x: f.x + f.border,
    y: f.y + f.border,
    w: f.w - f.border * 2,
    h: f.h - f.border * 2,
  };
}

function clipPreviewInner() {
  const inner = previewInnerRect();
  ctx.beginPath();
  ctx.rect(inner.x, inner.y, inner.w, inner.h);
  ctx.clip();
}

function drawArena() {
  const a = ARENA;
  const ground = arenaGroundBand();
  const bg = getImage(images, ASSET_PATHS.arenaBg);
  ctx.save();
  clipPreviewInner();
  if (bg) {
    // 整图铺满战场，不裁切源矩形
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(bg, a.x, a.y, a.w, a.h);
  } else {
    drawPixelRect(a.x, a.y, a.w, a.h, '#2d4a38', '#3e6a4e');
    drawPixelRect(a.x, ground.top, a.w, a.h - (ground.top - a.y), '#3d6a40', null);
  }
  // 天空略压暗（不再画透视阴影 / 斜线）
  const skyGrad = ctx.createLinearGradient(a.x, a.y, a.x, ground.top);
  skyGrad.addColorStop(0, 'rgba(10,16,28,0.35)');
  skyGrad.addColorStop(1, 'rgba(10,16,28,0)');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(a.x, a.y, a.w, ground.top - a.y);

  // 底线只画在地面带（己蓝 / 敌红），并收在预览框内沿
  const inner = previewInnerRect();
  ctx.fillStyle = '#5ec4ff99';
  ctx.fillRect(inner.x + 2, ground.top + 4, 4, ground.bottom - ground.top - 8);
  ctx.fillStyle = '#ff6b6b99';
  ctx.fillRect(inner.x + inner.w - 6, ground.top + 4, 4, ground.bottom - ground.top - 8);
  // 远的单位先画（y 小在后）；框外部分裁掉，进入内框后再显示
  drawFireZones();
  const sorted = [...run.units].sort((p, q) => p.y - q.y);
  for (const u of sorted) drawUnit(u);
  drawAtkFx();

  if (state === 'rest') {
    ctx.fillStyle = '#ffe08a99';
    ctx.font = '11px monospace';
    ctx.fillText('休整中可拖挡板', inner.x + 8, inner.y + inner.h - 6);
  }
  if (zoomed) {
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(a.x, a.y, a.w, a.h);
    ctx.fillStyle = '#fff';
    ctx.font = '11px monospace';
    ctx.fillText('观察：碰撞体 + 射程环', a.x + 12, a.y + 18);
    for (const u of run.units) {
      drawHitbox(ctx, u, u.side === 'ally' ? '#7dff9a88' : '#ff7d7d88');
    }
  }
  ctx.restore();

  drawEnemyPreviewFrame();
}

function drawEnemyPreviewFrame() {
  const a = ARENA;
  const sheet = ASSET_PATHS.launchUiSheet;
  const img = getImage(images, sheet.path);
  if (!img) {
    drawSilverOrnateFrame(a.x, a.y, a.w, a.h, 1);
    return;
  }
  const src = sheet.preview;
  const sb = 54;
  const frame = previewFrameRect();
  const db = frame.border;
  const x = frame.x;
  const y = frame.y;
  const w = frame.w;
  const h = frame.h;
  const slice = (sx, sy, sw, sh, dx, dy, dw, dh) => {
    ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
  };
  slice(src.x, src.y, sb, sb, x, y, db, db);
  slice(src.x + src.w - sb, src.y, sb, sb, x + w - db, y, db, db);
  slice(src.x, src.y + src.h - sb, sb, sb, x, y + h - db, db, db);
  slice(src.x + src.w - sb, src.y + src.h - sb, sb, sb, x + w - db, y + h - db, db, db);
  slice(src.x + sb, src.y, src.w - sb * 2, sb, x + db, y, w - db * 2, db);
  slice(src.x + sb, src.y + src.h - sb, src.w - sb * 2, sb, x + db, y + h - db, w - db * 2, db);
  slice(src.x, src.y + sb, sb, src.h - sb * 2, x, y + db, db, h - db * 2);
  slice(src.x + src.w - sb, src.y + sb, sb, src.h - sb * 2, x + w - db, y + db, db, h - db * 2);
}

function mageSheetFlip(faceAng) {
  return Math.cos(faceAng || 0) < 0;
}

function drawMageSheetFrame(col, row, dx, dy, bodyH, flip) {
  const sheet = getImage(images, MAGE_SHEET.path);
  if (!sheet) return false;
  return drawSheetFrame(
    ctx,
    sheet,
    col,
    row,
    dx - bodyH / 2,
    dy - bodyH + 4,
    bodyH,
    bodyH,
    flip,
    MAGE_SHEET.walk,
    MAGE_SHEET_GRID,
    'height',
  );
}

/** 引导：1–2 格起手，3–6 格循环，结束后 7–8 格收势 */
function stepMageCast(u) {
  const now = performance.now() / 1000;
  const dt = Math.min(0.05, Math.max(0, now - (u._mageCastClock || now)));
  u._mageCastClock = now;
  const st = u._mageCast || (u._mageCast = { phase: 'idle', t: 0 });
  const channeling = mageSpellChanneling();
  if (channeling) {
    if (st.phase !== 'in' && st.phase !== 'loop') {
      st.phase = 'in';
      st.t = 0;
    }
    st.t += dt;
    if (st.phase === 'in' && st.t >= 0.32) {
      st.phase = 'loop';
      st.t = 0;
    }
  } else if (st.phase === 'in' || st.phase === 'loop') {
    st.phase = 'out';
    st.t = 0;
  } else if (st.phase === 'out') {
    st.t += dt;
    if (st.t >= 0.28) {
      st.phase = 'idle';
      st.t = 0;
    }
  }
  return st;
}

function mageCastCol(st) {
  if (st.phase === 'in') return st.t < 0.16 ? 0 : 1;
  if (st.phase === 'loop') return 2 + (Math.floor(st.t / 0.14) % 4);
  return st.t < 0.14 ? 6 : 7;
}

/** 法师：移动循环、普攻第 5 格出弹、引导举杖 */
function drawMageAnim(u, dx, dy, sz, pose) {
  const sheet = getImage(images, MAGE_SHEET.path);
  if (!sheet) return false;
  const flip = mageSheetFlip(pose.faceAng);
  const cast = stepMageCast(u);
  let row = MAGE_SHEET.walk;
  let col = 0;
  if (cast.phase !== 'idle') {
    row = MAGE_SHEET.channel;
    col = mageCastCol(cast);
  } else if (pose.phase === 'windup') {
    row = MAGE_SHEET.attack;
    col = Math.min(3, Math.floor((pose.progress || 0) * 4));
  } else if (pose.phase === 'recover') {
    row = MAGE_SHEET.attack;
    col = Math.min(7, 4 + Math.floor((pose.progress || 0) * 4));
  } else if (u.moving) {
    col = Math.floor((performance.now() / 90) % MAGE_SHEET.cols);
  }
  return drawMageSheetFrame(col, row, dx, dy, sz, flip);
}

function lichSheetFlip(faceAng) {
  return Math.cos(faceAng || 0) < 0;
}

function drawLichSheetFrame(col, row, dx, dy, bodyH, flip) {
  const sheet = getImage(images, LICH_SHEET.path);
  if (!sheet) return false;
  return drawSheetFrame(
    ctx,
    sheet,
    col,
    row,
    dx - bodyH / 2,
    dy - bodyH + 4,
    bodyH,
    bodyH,
    flip,
    LICH_SHEET.walk,
    LICH_SHEET_GRID,
    'height',
  );
}

/** 起手举手施法，出手切到前扑攻击；闲置站立，移动播行走 */
function drawLichAnim(u, dx, dy, sz, pose) {
  const sheet = getImage(images, LICH_SHEET.path);
  if (!sheet) return false;
  const flip = lichSheetFlip(pose.faceAng);
  let row = LICH_SHEET.walk;
  let col = 0;
  if (pose.phase === 'windup') {
    row = LICH_SHEET.cast;
    col = Math.min(LICH_SHEET.cols - 1, Math.floor((pose.progress || 0) * 6));
  } else if (pose.phase === 'recover') {
    row = LICH_SHEET.attack;
    col = Math.min(LICH_SHEET.cols - 1, 3 + Math.floor((pose.progress || 0) * 5));
  } else if (u.moving) {
    col = Math.floor((performance.now() / 110) % LICH_SHEET.cols);
  }
  const drew = drawLichSheetFrame(col, row, dx, dy, sz, flip);
  const castCol = lichCastFxCol(pose);
  if (drew && castCol >= 0) {
    drawFxCellBox(
      LICH_ORB_FX.path,
      castCol,
      LICH_ORB_FX.cast,
      LICH_ORB_FX.cols,
      dx - sz / 2,
      dy - sz + 4,
      sz,
      sz,
      flip,
    );
  }
  return drew;
}

/** 出手 4 帧铺在举手到攻击第 5 帧；第 5 帧（列 4）起球离开手 */
function lichCastFxCol(pose) {
  if (!pose) return -1;
  if (pose.phase === 'windup') return Math.min(2, Math.floor((pose.progress || 0) * 3));
  if (pose.phase === 'recover') {
    const attackCol = Math.min(LICH_SHEET.cols - 1, 3 + Math.floor((pose.progress || 0) * 5));
    if (attackCol < 4) return 3;
  }
  return -1;
}

/** 剑光只叠在攻击第 4–7 帧（列 3–6） */
function drawAllySkelSlash(dx, dy, sz, pose) {
  if (pose.phase !== 'windup' && pose.phase !== 'recover') return;
  const p = pose.phase === 'windup'
    ? (pose.progress || 0) * 0.55
    : 0.55 + (pose.progress || 0) * 0.45;
  const attackCol = sheetFrameAt(p, ALLY_SKEL_SHEET.cols);
  if (attackCol < 3 || attackCol > 6) return;
  const ang = pose.faceAng || 0;
  drawFxCellBox(
    SKEL_SLASH_FX.path,
    attackCol - 3,
    0,
    SKEL_SLASH_FX.cols,
    dx - sz / 2,
    dy - sz + 4,
    sz,
    sz,
    Math.cos(ang) < 0,
  );
}

function drawLichOrbFx(fx) {
  const launchAt = fx.launchAt || 0;
  const flight = fx.flightTime || 0.34;
  const age = fx.age || 0;
  const ang = fx.faceAng || 0;
  const flip = Math.cos(ang) < 0;
  if (age < launchAt) return;
  const travel = age - launchAt;
  if (travel < flight) {
    const t = flight <= 0 ? 1 : travel / flight;
    const x0 = fx.fromX + Math.cos(ang) * 14;
    const y0 = fx.fromY - 34;
    const x = x0 + (fx.toX - x0) * t;
    const y = y0 + (fx.toY - 18 - y0) * t;
    const frame = Math.floor(age / 0.1) % LICH_ORB_FX.cols;
    drawFxCell(LICH_ORB_FX.path, frame, LICH_ORB_FX.flight, LICH_ORB_FX.cols, x, y, 88, flip, 113, 130);
    return;
  }
  const hitAge = travel - flight;
  const frame = Math.min(LICH_ORB_FX.cols - 1, Math.floor(hitAge / 0.08));
  drawFxCell(LICH_ORB_FX.path, frame, LICH_ORB_FX.hit, LICH_ORB_FX.cols, fx.toX, fx.toY - 16, 84, flip);
}

function tuneLichOrbFx(u, fx) {
  const iv = Math.max(0.28, (u.atkInterval || 0.55) / 0.5);
  const recover = Math.max(0.1, iv * 0.4);
  const launchAt = recover * 0.2;
  const flight = 0.34;
  const impact = LICH_ORB_FX.cols * 0.08;
  fx.kind = 'lichorb';
  fx.launchAt = launchAt;
  fx.flightTime = flight;
  fx.impactTime = impact;
  const total = launchAt + flight + impact;
  fx.life = total;
  fx.maxLife = total;
}

function drawLichDeath(u, dx, dy, sz) {
  const ang = u.faceX != null && u.faceY != null
    ? Math.atan2(u.faceY - u.y, u.faceX - u.x)
    : 0;
  const col = Math.min(
    LICH_SHEET.cols - 1,
    Math.floor((u.deathAge || 0) / 0.1),
  );
  return drawLichSheetFrame(col, LICH_SHEET.death, dx, dy, sz, lichSheetFlip(ang));
}

function drawMageDeath(u, dx, dy, sz) {
  const ang = u.faceX != null && u.faceY != null
    ? Math.atan2(u.faceY - u.y, u.faceX - u.x)
    : 0;
  const col = Math.min(
    MAGE_SHEET.cols - 1,
    Math.floor((u.deathAge || 0) / 0.1),
  );
  return drawMageSheetFrame(col, MAGE_SHEET.death, dx, dy, sz, mageSheetFlip(ang));
}

/** 剑圣序列帧：行走 / 攻击 / 旋风斩 / 跳斩 */
function drawBlademasterAnim(u, dx, dy, sz, pose) {
  const sheet = getImage(images, BLADE_SHEET.path);
  if (!sheet) return false;
  const flip = Math.cos(pose.faceAng || 0) < 0;
  const hs = run.heroSkills || {};
  let row = BLADE_SHEET.walk;
  let col = 0;
  const flash = u._skillFlash;
  const now = performance.now() / 1000;
  if (flash && flash.until > now && flash.maxLife > 0) {
    const ft = Math.min(0.999, Math.max(0, (now - (flash.start || now)) / flash.maxLife));
    if (flash.kind === 'leap') {
      row = BLADE_SHEET.leap;
      col = sheetFrameAt(ft);
    } else if (flash.kind === 'whirlwind') {
      row = BLADE_SHEET.whirlwind;
      col = sheetFrameAt(ft);
    } else {
      row = BLADE_SHEET.attack;
      col = sheetFrameAt(ft);
    }
  } else if (pose.phase === 'windup' || pose.phase === 'recover') {
    if ((hs.leap || 0) > 0 && pose.phase === 'windup') {
      row = BLADE_SHEET.leap;
      col = sheetFrameAt((pose.progress || 0) * 0.4);
    } else if ((hs.whirlwind || 0) > 0 && pose.phase === 'windup') {
      row = BLADE_SHEET.whirlwind;
      col = sheetFrameAt((pose.progress || 0) * 0.35);
    } else if (u._bladeCleave && u._cleaveReady && pose.phase === 'windup') {
      row = BLADE_SHEET.whirlwind;
      col = sheetFrameAt((pose.progress || 0) * 0.35);
    } else {
      row = BLADE_SHEET.attack;
      const p = pose.phase === 'windup'
        ? (pose.progress || 0) * 0.55
        : 0.55 + (pose.progress || 0) * 0.45;
      col = sheetFrameAt(p);
    }
  } else {
    // 闲置/靠近：播行走循环
    row = BLADE_SHEET.walk;
    col = Math.floor((performance.now() / 90) % BLADE_SHEET.cols);
  }
  return drawSheetFrame(
    ctx,
    sheet,
    col,
    row,
    dx - sz / 2,
    dy - sz + 4,
    sz,
    sz,
    flip,
    BLADE_SHEET.walk,
    null,
    'height',
  );
}

function drawBlademasterSheetAt(x, y, faceAng, row, progress, size = UNIT_DRAW_SIZE) {
  const sheet = getImage(images, BLADE_SHEET.path);
  if (!sheet) return false;
  const col = sheetFrameAt(progress, BLADE_SHEET.cols);
  const flip = Math.cos(faceAng || 0) < 0;
  return drawSheetFrame(
    ctx, sheet, col, row, x - size / 2, y - size + 4, size, size, flip, BLADE_SHEET.walk, null, 'height',
  );
}

/** 解析小怪表：旧表 A 或骷髅/小鱼表 B */
function enemySheetInfo(u) {
  if (ENEMY_SHEET_B.byId[u.id]) {
    return {
      meta: ENEMY_SHEET_B,
      rows: ENEMY_SHEET_B.byId[u.id],
      grid: {
        cols: ENEMY_SHEET_B.cols,
        rows: ENEMY_SHEET_B.rows,
        crop: ENEMY_SHEET_B.crop || 'row',
      },
    };
  }
  if (ENEMY_SHEET.byId[u.id]) {
    return {
      meta: ENEMY_SHEET,
      rows: ENEMY_SHEET.byId[u.id],
      grid: {
        cols: ENEMY_SHEET.cols,
        rows: ENEMY_SHEET.rows,
        crop: ENEMY_SHEET.crop || 'row',
      },
    };
  }
  return null;
}

function drawSummonSkelFrame(meta, grid, col, row, dx, dy, bodyH, flip) {
  const sheet = getImage(images, meta.path);
  if (!sheet) return false;
  return drawSheetFrame(
    ctx,
    sheet,
    col,
    row,
    dx - bodyH / 2,
    dy - bodyH + 4,
    bodyH,
    bodyH,
    flip,
    meta.walk,
    grid,
    'height',
  );
}

/** 召唤骷髅：走 / 攻击。表朝右 */
function drawSummonSkelAnim(u, meta, grid, dx, dy, sz, pose) {
  if (!getImage(images, meta.path)) return false;
  const flip = Math.cos(pose.faceAng || 0) < 0;
  let row = meta.walk;
  let col = 0;
  if (pose.phase === 'windup' || pose.phase === 'recover') {
    row = meta.attack;
    const p = pose.phase === 'windup'
      ? (pose.progress || 0) * 0.55
      : 0.55 + (pose.progress || 0) * 0.45;
    col = sheetFrameAt(p, meta.cols);
  } else if (u.moving) {
    col = Math.floor((performance.now() / 100) % meta.cols);
  }
  return drawSummonSkelFrame(meta, grid, col, row, dx, dy, sz, flip);
}

function drawSummonSkelDeath(u, meta, grid, dx, dy, sz) {
  const ang = u.faceX != null && u.faceY != null
    ? Math.atan2(u.faceY - u.y, u.faceX - u.x)
    : 0;
  const col = Math.min(meta.cols - 1, Math.floor((u.deathAge || 0) / 0.1));
  return drawSummonSkelFrame(meta, grid, col, meta.death, dx, dy, sz, Math.cos(ang) < 0);
}

/** 小怪：爪兵/蛮锤/精英 + 骷髅兵/小鱼人；行走/攻击 */
function drawEnemyAnim(u, dx, dy, sz, pose) {
  const info = enemySheetInfo(u);
  if (!info) return false;
  const sheet = getImage(images, info.meta.path);
  if (!sheet) return false;
  const { rows } = info;
  const cols = info.meta.cols;
  let row = rows.walk;
  let col = 0;
  if (pose.phase === 'windup' || pose.phase === 'recover') {
    row = rows.attack;
    const p = pose.phase === 'windup'
      ? (pose.progress || 0) * 0.55
      : 0.55 + (pose.progress || 0) * 0.45;
    col = sheetFrameAt(p, cols);
  } else {
    row = rows.walk;
    // 移动播行走循环；站桩定住第 1 帧
    col = u.moving ? Math.floor((performance.now() / 100) % cols) : 0;
  }
  // 怪物表朝左；仅当明确朝右时翻转，避免 face 坐标过期导致中途翻面
  const ang = pose.faceAng != null
    ? pose.faceAng
    : (u.side === 'enemy' ? Math.PI : 0);
  const flip = Math.cos(ang) > 0.2;
  return drawSheetFrame(
    ctx,
    sheet,
    col,
    row,
    dx - sz / 2,
    dy - sz + 4,
    sz,
    sz,
    flip,
    rows.walk,
    info.grid,
    'height',
  );
}

/** 活体行走帧（用于对齐死亡时的屏幕高度） */
function unitWalkScaleRef(u) {
  if (u.id === 'blademaster') {
    const sheet = getImage(images, BLADE_SHEET.path);
    const prep = getGreenSheet(sheet);
    return prep?.frames?.[BLADE_SHEET.walk * prep.cols] || null;
  }
  const boss = BOSS_SHEET.byId[u.id];
  if (boss) {
    const sheet = getImage(images, BOSS_SHEET.path);
    const prep = getGreenSheet(sheet);
    return prep?.frames?.[boss.walk * prep.cols] || null;
  }
  const info = enemySheetInfo(u);
  if (info) {
    const sheet = getImage(images, info.meta.path);
    const prep = getGreenSheet(sheet, info.grid);
    return prep?.frames?.[info.rows.walk * prep.cols] || null;
  }
  return null;
}

/** 解析死亡表配置：数字行号或 {row,path,cols,rows,crop} */
function deathSheetInfo(u) {
  const conf = DEATH_SHEET.byId[u.id];
  if (conf == null) return null;
  if (typeof conf === 'number') {
    return {
      path: DEATH_SHEET.path,
      row: conf,
      cols: DEATH_SHEET.cols,
      grid: DEATH_GRID,
    };
  }
  return {
    path: conf.path || DEATH_SHEET.path,
    row: conf.row,
    cols: conf.cols || DEATH_SHEET.cols,
    grid: {
      cols: conf.cols || DEATH_SHEET.cols,
      rows: conf.rows || DEATH_SHEET.rows,
      crop: conf.crop || DEATH_SHEET.crop || 'row',
    },
  };
}

/**
 * 死亡对齐活体「身体」尺寸，不是行走裁切带（带里有透明，整带高度会把死亡撑大）。
 * 像素比固定：死亡第 0 帧身体 ≈ 行走身体屏幕大小。
 */
function drawDeathAnim(u, dx, dy, sz) {
  const info = deathSheetInfo(u);
  if (!info) return false;
  const sheet = getImage(images, info.path);
  if (!sheet) return false;
  const prep = getGreenSheet(sheet, info.grid);
  if (!prep) return false;
  const row = info.row;
  const col = Math.min(
    info.cols - 1,
    Math.floor((u.deathAge || 0) / DEATH_FRAME_SEC),
  );
  const fr = prep.frames[row * prep.cols + col];
  if (!fr) return false;
  const stand = prep.frames[row * prep.cols] || fr;
  const ang = u.faceX != null && u.faceY != null
    ? Math.atan2(u.faceY - u.y, u.faceX - u.x)
    : (u.side === 'enemy' ? Math.PI : 0);
  const flip = u.side === 'ally'
    ? Math.cos(ang) < 0
    : Math.cos(ang) > 0.2;
  const live = unitWalkScaleRef(u);
  const refH = Math.max(1, live?.bodySh || live?.sh || stand.bodySh || stand.sh);
  const liveS = sz / refH;
  const liveBodyW = (live?.bodySw || live?.sw || stand.sw) * liveS;
  const liveBodyH = (live?.bodySh || live?.sh || stand.sh) * liveS;
  // 死亡站立帧贴合活体身体宽高（取限制边，避免放大）
  const s = Math.min(
    liveBodyW / Math.max(1, stand.bodySw || stand.sw),
    liveBodyH / Math.max(1, stand.bodySh || stand.sh),
  );
  const outW = fr.sw * s;
  const outH = fr.sh * s;
  const left = dx - outW / 2;
  const top = dy - outH + 4;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (flip) {
    ctx.translate(left + outW, top);
    ctx.scale(-1, 1);
    ctx.drawImage(prep.canvas, fr.sx, fr.sy, fr.sw, fr.sh, 0, 0, outW, outH);
  } else {
    ctx.drawImage(prep.canvas, fr.sx, fr.sy, fr.sw, fr.sh, left, top, outW, outH);
  }
  ctx.restore();
  return true;
}

/** Boss：美杜莎 / 史莱姆之王 / 火龙；行走+攻击各一行 */
function drawBossAnim(u, dx, dy, sz, pose) {
  const rows = BOSS_SHEET.byId[u.id];
  if (!rows) return false;
  const sheet = getImage(images, BOSS_SHEET.path);
  if (!sheet) return false;
  let row = rows.walk;
  let col = 0;
  if (pose.phase === 'windup' || pose.phase === 'recover') {
    row = rows.attack;
    const p = pose.phase === 'windup'
      ? (pose.progress || 0) * 0.55
      : 0.55 + (pose.progress || 0) * 0.45;
    col = sheetFrameAt(p, BOSS_SHEET.cols);
  } else {
    row = rows.walk;
    col = u.moving
      ? Math.floor((performance.now() / 110) % BOSS_SHEET.cols)
      : 0;
  }
  const ang = pose.faceAng != null
    ? pose.faceAng
    : (u.side === 'enemy' ? Math.PI : 0);
  const flip = Math.cos(ang) > 0.2;
  return drawSheetFrame(
    ctx,
    sheet,
    col,
    row,
    dx - sz / 2,
    dy - sz + 4,
    sz,
    sz,
    flip,
    rows.walk,
    null,
    'height',
  );
}

/** 屏幕身高：普通单位同一高度，Boss 1.5 倍 */
function unitBodyHeight(u, sz = UNIT_DRAW_SIZE) {
  return (BOSS_SHEET.byId[u.id] ? BOSS_HEIGHT_MUL : 1) * (u.drawScale || 1) * sz;
}

/** 巫妖：法袍骷髅，眼里是幽蓝鬼火。脚底对齐 y。 */
function drawLichFigure(x, y, h) {
  const s = h / 32;
  const flick = 0.55 + 0.45 * Math.abs(Math.sin(performance.now() / 160));
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#1a1430';
  ctx.beginPath();
  ctx.moveTo(-8, -1);
  ctx.lineTo(-10, -20);
  ctx.quadraticCurveTo(0, -26, 10, -20);
  ctx.lineTo(8, -1);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a2a58';
  ctx.fillRect(-6, -16, 12, 10);
  ctx.fillStyle = '#e7e1d4';
  ctx.beginPath();
  ctx.arc(0, -21, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1430';
  ctx.fillRect(-4.2, -24.5, 8.4, 3.2);
  ctx.fillStyle = `rgba(150, 236, 255, ${flick})`;
  ctx.fillRect(-3.1, -23.6, 2, 2.4);
  ctx.fillRect(1.1, -23.6, 2, 2.4);
  ctx.fillStyle = `rgba(90, 210, 255, ${0.55 * flick})`;
  ctx.beginPath();
  ctx.moveTo(-2.1, -23.4);
  ctx.lineTo(-2.6, -28);
  ctx.lineTo(-0.6, -23.6);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(2.1, -23.4);
  ctx.lineTo(2.8, -28.4);
  ctx.lineTo(0.6, -23.6);
  ctx.fill();
  ctx.restore();
}

function drawBoneDragon(x, y, h) {
  const s = h / 36;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#8d8478';
  ctx.strokeStyle = '#2a2622';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-2, -14);
  ctx.lineTo(-14, -28);
  ctx.lineTo(-6, -16);
  ctx.lineTo(2, -18);
  ctx.lineTo(4, -13);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#efe6d6';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-8, -8);
  ctx.quadraticCurveTo(-16, -6, -18, -12);
  ctx.stroke();
  ctx.fillStyle = '#efe6d6';
  ctx.strokeStyle = '#2a2622';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(-2, -10, 9, 4.2, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#b7aa96';
  ctx.lineWidth = 0.8;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(-6 + i * 4, -10, 2.2, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }
  ctx.fillStyle = '#efe6d6';
  ctx.strokeStyle = '#2a2622';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(4, -12);
  ctx.lineTo(8, -18);
  ctx.lineTo(16, -18);
  ctx.lineTo(18, -14);
  ctx.lineTo(12, -13);
  ctx.lineTo(8, -10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#7ef0ff';
  ctx.fillRect(12.2, -17.2, 1.8, 1.8);
  ctx.strokeStyle = '#efe6d6';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-6, -7);
  ctx.lineTo(-7, -1);
  ctx.moveTo(2, -7);
  ctx.lineTo(3, -1);
  ctx.stroke();
  ctx.restore();
}

function drawPieceCaption(piece, def, bounds) {
  if (!bounds || !def) return;
  if (piece.typeId === 'chimera') {
    const figH = Math.min(52, bounds.h + 22);
    const figX = bounds.x + bounds.w / 2;
    const figY = bounds.y + bounds.h - 1;
    if (!drawChimeraBattle(figX, figY, figH, chimeraStats().parts, 'idle', chimeraIdleCol(), false)) {
      drawChimeraFigure(figX, figY, figH, chimeraStats().parts);
    }
    ctx.save();
    ctx.font = '9px sans-serif';
    ctx.fillStyle = '#fff6e8';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(`噬${piece.devour || 0}`, bounds.x + bounds.w - 2, bounds.y + 10);
    ctx.restore();
  }
  if (piece.typeId === 'lich') {
    const drew = drawLichSheetFrame(
      0,
      LICH_SHEET.walk,
      bounds.x + bounds.w / 2,
      bounds.y + bounds.h - 1,
      Math.min(56, bounds.h + 6),
      false,
    );
    if (!drew) {
      drawLichFigure(
        bounds.x + bounds.w / 2,
        bounds.y + bounds.h - 1,
        Math.min(56, bounds.h + 6),
      );
    }
  }
  const tag = {
    undead_summon: '召唤',
    death_mod: '改装',
    skeleton_baffle: '骷髅',
    corpse_blast: '尸爆',
    graft_bird: '鸟',
    graft_mantis: '螳',
    graft_wolf: '狼',
    graft_bear: '熊',
    graft_hog: '猬',
    plus_one: '加一',
    pair: '成双',
    rebound_weak: '弱弹',
    rebound_mid: '中弹',
    rebound_strong: '强弹',
  }[piece.typeId] || (isBoneCallId(piece.typeId) ? '骨龙' : '');
  if (tag) {
    ctx.save();
    ctx.font = '10px sans-serif';
    ctx.fillStyle = '#f7fbff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tag, bounds.x + bounds.w / 2, bounds.y + bounds.h / 2);
    ctx.restore();
  }
  if (piece.corpseBlast && piece.typeId !== 'corpse_blast') {
    drawCorpseBuffMark(bounds.x + bounds.w / 2, bounds.y + 10, Math.min(36, bounds.w));
  }
  if (piece.oneRound) {
    ctx.save();
    ctx.font = '8px sans-serif';
    ctx.fillStyle = '#9ecbff';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('一回', bounds.x + 2, bounds.y + 9);
    ctx.restore();
  }
  const need = def.ghostAfterHits || 0;
  if (need > 0 && !isUndeadBoard() && !isPieceGhost(piece) && state !== 'clash') {
    ctx.save();
    ctx.font = '8px monospace';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(`${piece.waveHits || 0}/${need}`, bounds.x + bounds.w - 2, bounds.y + 9);
    ctx.restore();
  }
}

function drawUnit(u) {
  const hb = u.hitbox;
  const r = hitboxRadiusApprox(hb);
  const path = u.side === 'ally'
    ? ASSET_PATHS.unit[u.id]
    : ASSET_PATHS.enemy[u.id];
  const img = path ? getImage(images, path) : null;
  const pose = attackPoseOffset(u);
  const dx = u.dying ? u.x : u.x + pose.dx;
  const dy = u.dying ? u.y : u.y + pose.dy;
  // 普通单位同一身高，Boss ×1.5；脚底对齐单位坐标
  const sz = unitBodyHeight(u, UNIT_DRAW_SIZE * (u.dying ? 1 : (pose.scale || 1)));
  const flash = u._skillFlash;
  const skillPlaying = flash && flash.until > performance.now() / 1000
    && (flash.kind === 'leap' || flash.kind === 'whirlwind');

  if (u.dying) {
    ctx.save();
    if (u.id === 'chimera') {
      const ang = u.faceX != null && u.faceY != null
        ? Math.atan2(u.faceY - u.y, u.faceX - u.x)
        : 0;
      if (!drawChimeraBattle(u.x, u.y, sz, u.graftKinds, 'down', chimeraDownCol(u.deathAge), Math.cos(ang) < 0)) {
        drawChimeraFigure(u.x, u.y, sz, u.graftKinds || []);
      }
      ctx.restore();
      return;
    }
    if (u.id === 'mage' && drawMageDeath(u, dx, dy, sz)) {
      ctx.restore();
      return;
    }
    if (u.id === 'lich' && drawLichDeath(u, dx, dy, sz)) {
      ctx.restore();
      return;
    }
    if (u.id === 'skeleton' && u.side === 'ally' && drawSummonSkelDeath(u, ALLY_SKEL_SHEET, ALLY_SKEL_GRID, dx, dy, sz)) {
      ctx.restore();
      return;
    }
    if (u.id === 'bigskeleton' && drawSummonSkelDeath(u, BIG_SKEL_SHEET, BIG_SKEL_GRID, dx, dy, sz)) {
      ctx.restore();
      return;
    }
    const boneDeath = boneDragonMeta(u.id);
    if (boneDeath && drawSummonSkelDeath(u, boneDeath, BONE_DRAGON_GRID, dx, dy, sz)) {
      ctx.restore();
      return;
    }
    if (!drawDeathAnim(u, dx, dy, sz)) {
      ctx.globalAlpha = Math.max(0.15, 1 - (u.deathAge || 0) * 1.2);
      if (u.id === 'lich') drawLichFigure(dx, dy, sz);
      else if (boneDragonMeta(u.id)) drawBoneDragon(dx, dy, sz);
      else if (img) drawSprite(ctx, img, dx - sz / 2, dy - sz + 4, sz, sz, false, 'height');
      else {
        ctx.fillStyle = u.color;
        ctx.beginPath();
        ctx.arc(dx, dy - sz * 0.2, sz * 0.28, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
    return;
  }

  ctx.save();
  // 前摇蓄力光环；法师手中聚球改由序列帧表现
  if (pose.phase === 'windup' && u.id !== 'mage' && u.id !== 'chimera') {
    const glow = 0.25 + pose.progress * 0.55;
    ctx.globalAlpha = glow;
    ctx.strokeStyle = u.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(u.x, u.y, r + 4 + pose.progress * 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    if (u.role === 'aoe') {
      const ox = u.x + Math.cos(pose.faceAng) * (6 + pose.progress * 4);
      const oy = u.y + Math.sin(pose.faceAng) * (6 + pose.progress * 4) - 4;
      ctx.fillStyle = '#e8c8ff';
      ctx.beginPath();
      ctx.arc(ox, oy, 2 + pose.progress * 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  if (u.id === 'mage' && drawMageAnim(u, dx, dy, sz, pose)) {
    // 法师序列帧
  } else if (u.id === 'blademaster') {
    // 技能演出交给 atkFx 全尺寸播，本体隐藏避免「一个大半个小」
    if (skillPlaying) {
      ctx.restore();
      drawUnitHpBar(u, dy - sz + 2, Math.max(14, sz * 0.55));
      return;
    }
    const sheet = getImage(images, BLADE_SHEET.path);
    if (sheet && drawBlademasterAnim(u, dx, dy, sz, pose)) {
      // 序列帧
    } else {
      const hs = run.heroSkills || {};
      let mode = 'guard';
      let t = pose.progress || 0;
      if (pose.phase === 'windup') {
        if ((hs.leap || 0) > 0) mode = 'overhead';
        else if ((hs.whirlwind || 0) > 0) {
          mode = 'spin';
          t = pose.progress * 0.35;
        } else mode = 'windup';
      } else if (pose.phase === 'recover') {
        mode = 'slash';
        t = Math.max(0, 1 - (pose.progress || 0));
      }
      drawBlademasterFigure(ctx, dx, dy, pose.faceAng, { mode, t, scale: pose.scale });
    }
  } else if (u.id === 'lich' && drawLichAnim(u, dx, dy, sz, pose)) {
    // 巫妖序列帧：走 / 攻击 / 施法
  } else if (u.id === 'lich') {
    const faceLeft = pose.faceAng != null && Math.cos(pose.faceAng) < -0.2;
    ctx.save();
    if (faceLeft) {
      ctx.translate(dx, 0);
      ctx.scale(-1, 1);
      ctx.translate(-dx, 0);
    }
    drawLichFigure(dx, dy, sz);
    ctx.restore();
  } else if (u.id === 'chimera') {
    const faceLeft = pose.faceAng != null && Math.cos(pose.faceAng) < 0;
    const hurting = chimeraHurting(u);
    const attacking = pose.phase === 'windup' || pose.phase === 'recover';
    const action = hurting ? 'hit' : attacking ? 'attack' : (u.moving ? 'walk' : 'idle');
    const frame = hurting
      ? Math.min(CHIMERA_SHEET.hitFrames - 1, Math.floor((u.hurtAge || 0) / CHIMERA_HURT_FRAME))
      : attacking
        ? chimeraAttackCol(pose)
        : action === 'walk'
          ? chimeraWalkCol()
          : chimeraIdleCol();
    if (!drawChimeraBattle(u.x, u.y, sz, u.graftKinds, action, frame, faceLeft)) {
      ctx.save();
      if (faceLeft) {
        ctx.translate(u.x, 0);
        ctx.scale(-1, 1);
        ctx.translate(-u.x, 0);
      }
      drawChimeraFigure(u.x, u.y, sz, u.graftKinds || []);
      ctx.restore();
    }
  } else if (u.id === 'skeleton' && u.side === 'ally' && drawSummonSkelAnim(u, ALLY_SKEL_SHEET, ALLY_SKEL_GRID, dx, dy, sz, pose)) {
    drawAllySkelSlash(dx, dy, sz, pose);
  } else if (u.id === 'bigskeleton' && drawSummonSkelAnim(u, BIG_SKEL_SHEET, BIG_SKEL_GRID, dx, dy, sz, pose)) {
    // 死亡改装的大骷髅：走 / 攻击
  } else if (boneDragonMeta(u.id) && drawSummonSkelAnim(u, boneDragonMeta(u.id), BONE_DRAGON_GRID, dx, dy, sz, pose)) {
    // 骨龙四阶段：走 / 攻击
  } else if (boneDragonMeta(u.id)) {
    const faceLeft = pose.faceAng != null && Math.cos(pose.faceAng) < -0.2;
    ctx.save();
    if (faceLeft) {
      ctx.translate(dx, 0);
      ctx.scale(-1, 1);
      ctx.translate(-dx, 0);
    }
    drawBoneDragon(dx, dy, sz);
    ctx.restore();
  } else if ((u.id === 'skeleton' || u.side === 'enemy') && (drawBossAnim(u, dx, dy, sz, pose) || drawEnemyAnim(u, dx, dy, sz, pose))) {
    // Boss / 小怪序列帧
  } else if (img && drawSprite(ctx, img, dx - sz / 2, dy - sz + 4, sz, sz, false, 'height')) {
    // drawn，脚底对齐
  } else {
    const vr = sz * 0.32;
    ctx.fillStyle = u.color;
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(dx, dy - vr * 0.35, vr, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  if (u.corpseBlast && !u.dying && !u.corpseDone) {
    drawCorpseBuffMark(dx, dy - sz * 0.78, 52);
  }
  drawUnitHpBar(u, dy - sz + 2, Math.max(14, sz * 0.55));
  drawMageStatus(u, dx, dy);
}

/** 血条：底槽 + 白条回追 + 当前色条；刚受伤时短暂闪白 */
function drawUnitHpBar(u, top, rw) {
  const maxHp = Math.max(1, u.maxHp || 1);
  const cur = Math.max(0, Math.min(maxHp, u.hp));
  const ghost = Math.max(cur, Math.min(maxHp, u.hpGhost ?? cur));
  const x0 = u.x - rw / 2;
  const h = 3;
  drawPixelRect(x0, top, rw, h, '#222', null);
  if (ghost > cur + 0.01) {
    drawPixelRect(x0, top, rw * (ghost / maxHp), h, '#f2f4f6', null);
  }
  const fill = (u.hpFlash || 0) > 0
    ? '#ffffff'
    : (u.side === 'ally' ? '#7dff9a' : '#ff7d7d');
  if (cur > 0) {
    drawPixelRect(x0, top, rw * (cur / maxHp), h, fill, null);
  }
}

/** 特效整格绘制。锚点默认格心，飞行球心不随尾焰包围盒跳动 */
function drawFxCell(path, col, row, cols, cx, cy, size, flip, ax = 128, ay = 128) {
  const img = getImage(images, path);
  if (!img) return false;
  const cell = 256;
  const c = Math.max(0, Math.min(cols - 1, col | 0));
  const scale = size / cell;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(cx, cy);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(
    img,
    c * cell,
    row * cell,
    cell,
    cell,
    -ax * scale,
    -ay * scale,
    size,
    size,
  );
  ctx.restore();
  return true;
}

/** 整格铺进角色的脚底框，和攻击帧共用同一格 */
function drawFxCellBox(path, col, row, cols, x, y, w, h, flip) {
  const img = getImage(images, path);
  if (!img) return false;
  const cell = 256;
  const c = Math.max(0, Math.min(cols - 1, col | 0));
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (flip) {
    ctx.translate(x + w, y);
    ctx.scale(-1, 1);
    ctx.drawImage(img, c * cell, row * cell, cell, cell, 0, 0, w, h);
  } else {
    ctx.drawImage(img, c * cell, row * cell, cell, cell, x, y, w, h);
  }
  ctx.restore();
  return true;
}

function drawCorpseBuffMark(cx, cy, size) {
  const frame = Math.floor(performance.now() / 140) % CORPSE_FX.buffFrames;
  return drawFxCell(CORPSE_FX.path, frame, CORPSE_FX.buff, CORPSE_FX.cols, cx, cy, size, false);
}

/** 法师特效表：整格绘制，锚点是格内像素，避免按包围盒重排导致交接跳动 */
function drawMageFxCell(col, row, worldX, worldY, ax, ay, scale, rot = 0, slice = null) {
  const img = getImage(images, ASSET_PATHS.mageFxSheet);
  if (!img) return false;
  const cell = MAGE_FX_CELL;
  const ox = slice ? slice.x : 0;
  const oy = slice ? slice.y : 0;
  const sw = slice ? slice.w : cell;
  const sh = slice ? slice.h : cell;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(worldX, worldY);
  if (rot) ctx.rotate(rot);
  ctx.drawImage(
    img,
    col * cell + ox,
    row * cell + oy,
    sw,
    sh,
    (ox - ax) * scale,
    (oy - ay) * scale,
    sw * scale,
    sh * scale,
  );
  ctx.restore();
  return true;
}

function fireballDrawScale(fx) {
  const base = FIREBALL_R || 48;
  return MAGE_FX_SCALE * Math.max(1, (fx.aoeR || base) / base);
}

function drawFireZones() {
  if (!run?.fireZones?.length || state !== 'clash') return;
  const now = performance.now() / 1000;
  for (const zone of run.fireZones) {
    const pulse = 0.82 + Math.sin(now * 8 + zone.x) * 0.08;
    const r = (zone.r || FIREBALL_R) * pulse;
    ctx.save();
    ctx.globalAlpha = 0.34;
    ctx.fillStyle = '#ff6a2a';
    ctx.beginPath();
    ctx.ellipse(zone.x, zone.y + 4, r, r * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.7;
    ctx.strokeStyle = '#ffd27a';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.globalAlpha = 0.85;
    for (let i = 0; i < 5; i++) {
      const a = now * 3 + i * 1.25;
      const fx = zone.x + Math.cos(a) * r * 0.45;
      const fy = zone.y + Math.sin(a * 1.3) * r * 0.16;
      const h = 8 + (i % 3) * 3 + Math.sin(now * 10 + i) * 2;
      ctx.fillStyle = i % 2 ? '#ffb060' : '#ffefb0';
      ctx.beginPath();
      ctx.moveTo(fx - 3, fy + 4);
      ctx.lineTo(fx, fy - h);
      ctx.lineTo(fx + 3, fy + 4);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawMageFireball(fx) {
  const cast = fx.castTime || MAGE_FIRE_CAST;
  const emerge = fx.emergeTime || MAGE_FIRE_EMERGE;
  const fall = fx.fallTime || MAGE_FIRE_FALL;
  const airX = fx.airX ?? fx.toX;
  const airY = fx.airY ?? (fx.toY - 64);
  const scale = fireballDrawScale(fx);
  ctx.globalAlpha = 1;
  if (fx.age < cast) {
    const fr = Math.floor(fx.age / 0.18) % 2;
    if (drawMageFxCell(fr, 0, airX, airY, 129, 89, scale)) return;
  } else if (fx.age < cast + emerge) {
    if (drawMageFxCell(3, 0, airX, airY, 129, 89, scale)) return;
  } else if (fx.age < cast + emerge + fall) {
    const ft = (fx.age - cast - emerge) / fall;
    const sx = airX + (131 - 129) * scale;
    const sy = airY + (148 - 89) * scale;
    const x = sx + (fx.toX - sx) * ft;
    const y = sy + (fx.toY - sy) * ft;
    const fr = 4 + (Math.floor(fx.age / 0.08) % 2);
    if (drawMageFxCell(fr, 0, x, y, 131, 148, scale)) return;
  } else {
    const fr = fx.age < cast + emerge + fall + MAGE_FIRE_IMPACT * 0.5 ? 6 : 7;
    if (drawMageFxCell(fr, 0, fx.toX, fx.toY, 129, 142, scale)) return;
  }
  ctx.fillStyle = '#ffb060';
  ctx.beginPath();
  ctx.arc(fx.toX, fx.toY, 6, 0, Math.PI * 2);
  ctx.fill();
}

function drawMageIceRing(fx) {
  const cast = fx.castTime || MAGE_ICE_CAST;
  const sheet = getImage(images, ASSET_PATHS.mageFxSheet);
  ctx.globalAlpha = 1;
  if (!sheet) {
    ctx.strokeStyle = '#d8f4ff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(fx.fromX, fx.fromY, Math.max(2, fx.rx || 8), Math.max(2, fx.ry || 6), 0, 0, Math.PI * 2);
    ctx.stroke();
    return;
  }
  if ((fx.age || 0) < cast) {
    const formAt = Math.max(0, cast - 0.28);
    const fr = fx.age < formAt ? (Math.floor(fx.age / 0.22) % 3) : 3;
    drawMageFxCell(fr, 1, fx.fromX, fx.fromY, 129, 145, MAGE_FX_SCALE);
    return;
  }
  const rx = Math.max(8, fx.rx || MAGE_ICE_RX);
  const ry = Math.max(6, fx.ry || MAGE_ICE_RY);
  const slice = { x: 80, y: 108, w: 96, h: 96 };
  const circ = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
  const seg = slice.w * MAGE_FX_SCALE * 0.82;
  const n = Math.max(6, Math.min(56, Math.ceil(circ / Math.max(10, seg))));
  const frame = 4 + (Math.floor((fx.age || 0) / 0.1) % 2);
  const pad = 28;
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const x = fx.fromX + Math.cos(t) * rx;
    const y = fx.fromY + Math.sin(t) * ry;
    if (x < ARENA.x - pad || x > ARENA.x + ARENA.w + pad) continue;
    if (y < ARENA.y - pad || y > ARENA.y + ARENA.h + pad) continue;
    drawMageFxCell(frame, 1, x, y, 128, 138, MAGE_FX_SCALE, t + Math.PI / 2, slice);
  }
}

function drawMageStatus(u, dx, dy) {
  const burn = u.status?.burn;
  const slow = u.status?.slow;
  if (burn) {
    const col = Math.floor((burn.anim || 0) / 0.12) % 4;
    if (drawMageFxCell(col, 3, dx + 8, dy - 16, 128, 145, 0.28)) return;
  } else if (slow) {
    const col = 4 + (Math.floor((slow.anim || 0) / 0.12) % 4);
    if (drawMageFxCell(col, 3, dx, dy - 2, 128, 150, 0.28)) return;
  }
  if (!burn && !slow) return;
  ctx.save();
  ctx.fillStyle = burn ? '#ff6a2a' : '#7ec8ff';
  ctx.fillRect(dx - 3, dy - 20, 5, 5);
  ctx.restore();
}

function drawAtkFx() {
  if (!run.atkFx) return;
  for (const fx of run.atkFx) {
    const maxL = fx.maxLife || 0.22;
    const t = 1 - Math.max(0, fx.life) / maxL; // 0→1
    const fade = Math.min(1, Math.max(0, fx.life / Math.max(0.06, maxL * 0.35)));
    ctx.save();
    ctx.globalAlpha = fade;

    if (fx.kind === 'corpse') {
      ctx.globalAlpha = 1;
      const col = Math.min(
        CORPSE_FX.boomFrames - 1,
        Math.floor((fx.age || 0) / 0.08),
      );
      drawFxCell(CORPSE_FX.path, col, CORPSE_FX.boom, CORPSE_FX.cols, fx.toX, fx.toY, 96, false);
    } else if (fx.kind === 'lichorb') {
      ctx.globalAlpha = 1;
      drawLichOrbFx(fx);
    } else if (fx.kind === 'fireball') {
      drawMageFireball(fx);
    } else if (fx.kind === 'orb') {
      const flight = fx.flightTime || 0.38;
      const inFlight = fx.age < flight;
      if (inFlight) {
        const ft = Math.min(1, fx.age / flight);
        // 抛物线抛球
        const px = fx.fromX + (fx.toX - fx.fromX) * ft;
        const py = fx.fromY + (fx.toY - fx.fromY) * ft - Math.sin(ft * Math.PI) * 22;
        ctx.fillStyle = fx.kind === 'fireball' ? '#ffb060' : '#d8a8ff';
        ctx.beginPath();
        ctx.arc(px, py, 5 + Math.sin(fx.age * 18) * 1.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.globalAlpha = fade * 0.45;
        ctx.fillStyle = fx.color;
        ctx.beginPath();
        ctx.arc(px, py, 9, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const bt = Math.min(1, (fx.age - flight) / Math.max(0.08, fx.boomTime || 0.4));
        const rad = (fx.aoeR || 36) * (0.25 + bt * 0.95);
        // 爆炸核
        ctx.globalAlpha = fade * (1 - bt * 0.5);
        ctx.fillStyle = fx.kind === 'fireball' ? '#ffb060' : '#f0d0ff';
        ctx.beginPath();
        ctx.arc(fx.toX, fx.toY, 6 + (1 - bt) * 8, 0, Math.PI * 2);
        ctx.fill();
        // 外圈冲击波
        ctx.globalAlpha = fade * (1 - bt);
        ctx.strokeStyle = fx.kind === 'fireball' ? '#ff6a2a' : '#e8b8ff';
        ctx.lineWidth = 3 + (1 - bt) * 3;
        ctx.beginPath();
        ctx.arc(fx.toX, fx.toY, rad, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = fx.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(fx.toX, fx.toY, rad * 0.7, 0, Math.PI * 2);
        ctx.stroke();
        // 碎屑
        ctx.fillStyle = '#fff';
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 + bt;
          const rr = rad * (0.4 + bt * 0.6);
          ctx.globalAlpha = fade * (1 - bt);
          ctx.fillRect(
            fx.toX + Math.cos(a) * rr - 1.5,
            fx.toY + Math.sin(a) * rr - 1.5,
            3,
            3,
          );
        }
      }
    } else if (fx.kind === 'icering') {
      drawMageIceRing(fx);
    } else if (fx.kind === 'icedust') {
      const fr = (fx.age || 0) < (fx.maxLife || 0.22) * 0.5 ? 6 : 7;
      ctx.globalAlpha = 1;
      if (!drawMageFxCell(fr, 1, fx.toX, fx.toY, 128, 145, 0.36)) {
        ctx.fillStyle = '#d8f4ff';
        ctx.fillRect(fx.toX - 2, fx.toY - 2, 4, 4);
      }
    } else if (fx.kind === 'evaporate') {
      const fr = Math.min(7, Math.floor(((fx.age || 0) / Math.max(0.05, fx.maxLife || 0.48)) * 8));
      ctx.globalAlpha = fr >= 7 ? fade : 1;
      if (!drawMageFxCell(fr, 2, fx.toX, fx.toY - 14, 128, 150, 0.4)) {
        ctx.strokeStyle = '#f4f0ff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(fx.toX, fx.toY, 10, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (fx.kind === 'tornado') {
      const spin = (fx.age || 0) * 10;
      ctx.globalAlpha = fade;
      ctx.strokeStyle = '#d8f4ff';
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const rr = 10 + i * 8;
        ctx.beginPath();
        ctx.ellipse(fx.toX, fx.toY - 6 - i * 5, rr, rr * 0.38, spin + i, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(154,215,255,0.28)';
      ctx.beginPath();
      ctx.arc(fx.toX, fx.toY, (fx.aoeR || 36) * 0.42, 0, Math.PI * 2);
      ctx.fill();
    } else if (fx.kind === 'whirlwind') {
      const cx = fx.toX;
      const cy = fx.toY;
      const face = fx.faceAng || 0;
      const spinT = Math.min(1, t);
      ctx.globalAlpha = fade;
      if (!drawBlademasterSheetAt(cx, cy, face, BLADE_SHEET.whirlwind, spinT)) {
        drawBlademasterFigure(ctx, cx, cy, face, {
          mode: 'spin',
          t: spinT,
          spinAng: face + spinT * Math.PI * 2,
          scale: 1.05,
        });
      }
      ctx.globalAlpha = fade * (1 - spinT * 0.4);
      ctx.strokeStyle = '#7ec8ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, (fx.aoeR || 36) * (0.4 + spinT * 0.6), 0, Math.PI * 2);
      ctx.stroke();
    } else if (fx.kind === 'aoe' || (fx.aoe && fx.kind !== 'leap')) {
      const rad = (fx.aoeR || 20) * (0.35 + t * 0.75);
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 2 + (1 - t) * 2;
      ctx.beginPath();
      ctx.arc(fx.toX, fx.toY, rad, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = fade * 0.35;
      ctx.fillStyle = fx.color;
      ctx.beginPath();
      ctx.arc(fx.toX, fx.toY, rad * 0.55, 0, Math.PI * 2);
      ctx.fill();
    } else if (fx.kind === 'leap') {
      // 跳斩序列帧：整段 0→1 对应第 4 行 8 帧；位置沿抛物线
      const face = fx.faceAng || Math.atan2(fx.toY - fx.fromY, fx.toX - fx.fromX);
      const ft = Math.min(1, t);
      const px = fx.fromX + (fx.toX - fx.fromX) * Math.min(1, ft / 0.55);
      const py = fx.fromY + (fx.toY - fx.fromY) * Math.min(1, ft / 0.55);
      const lift = ft < 0.55 ? Math.sin((ft / 0.55) * Math.PI) * 22 : 0;
      const drawX = ft < 0.55 ? px : fx.toX;
      const drawY = (ft < 0.55 ? py : fx.toY) - lift;
      ctx.globalAlpha = fade * 0.45;
      ctx.strokeStyle = '#7dffc4';
      ctx.lineWidth = 2;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(fx.fromX, fx.fromY);
      for (let i = 1; i <= 8; i++) {
        const s = Math.min(ft, i / 8);
        ctx.lineTo(
          fx.fromX + (fx.toX - fx.fromX) * Math.min(1, s / 0.55),
          fx.fromY + (fx.toY - fx.fromY) * Math.min(1, s / 0.55) - (s < 0.55 ? Math.sin((s / 0.55) * Math.PI) * 22 : 0),
        );
      }
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = fade;
      if (!drawBlademasterSheetAt(drawX, drawY, face, BLADE_SHEET.leap, ft)) {
        drawBlademasterFigure(ctx, drawX, drawY, face, {
          mode: ft < 0.55 ? 'overhead' : 'slam',
          t: ft < 0.55 ? ft / 0.55 : (ft - 0.55) / 0.45,
          lift: 0,
          scale: 1.1,
        });
      }
      if (ft > 0.55) {
        const st = (ft - 0.55) / 0.45;
        const hx = fx.hitX ?? fx.toX;
        const hy = fx.hitY ?? fx.toY;
        const rad = 8 + st * 28;
        ctx.globalAlpha = fade * (1 - st * 0.85);
        ctx.strokeStyle = '#7ec8ff';
        ctx.lineWidth = 3 - st * 1.5;
        ctx.beginPath();
        ctx.arc(hx, hy + 2, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (fx.kind === 'ranged') {
      // 弹道飞掠
      const px = fx.fromX + (fx.toX - fx.fromX) * Math.min(1, t * 1.35);
      const py = fx.fromY + (fx.toY - fx.fromY) * Math.min(1, t * 1.35);
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(fx.fromX, fx.fromY);
      ctx.lineTo(px, py);
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(px, py, 3, 0, Math.PI * 2);
      ctx.fill();
      if (t > 0.55) {
        ctx.strokeStyle = '#ffe08a';
        ctx.beginPath();
        ctx.arc(fx.toX, fx.toY, 4 + (t - 0.55) * 10, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else {
      // 近战挥砍弧
      const ang = Math.atan2(fx.toY - fx.fromY, fx.toX - fx.fromX);
      const reach = Math.hypot(fx.toX - fx.fromX, fx.toY - fx.fromY) || 12;
      const sweep = -0.9 + t * 1.8;
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(fx.fromX, fx.fromY, Math.min(28, reach * 0.85), ang - 0.7 + sweep * 0.2, ang + 0.35 + sweep);
      ctx.stroke();
      ctx.strokeStyle = '#ffffffcc';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(fx.fromX, fx.fromY);
      ctx.lineTo(
        fx.fromX + Math.cos(ang + sweep * 0.5) * Math.min(reach, 26),
        fx.fromY + Math.sin(ang + sweep * 0.5) * Math.min(reach, 26),
      );
      ctx.stroke();
    }
    ctx.restore();
  }
}

/** 拖拽落点预览：原点 + 脚印格 + 是否可放 */
function dragPreview() {
  if (!drag || !run?.pieces[drag.uid]) return null;
  const piece = run.pieces[drag.uid];
  const c = cellAt(drag.px, drag.py);
  if (!c) return null;
  const ox = c.x - drag.offX;
  const oy = c.y - drag.offY;
  const def = BAFFLES[piece.typeId];
  const cells = worldCells(ox, oy, def.footprint, piece.rot);
  const ok = piece.typeId === 'chimera'
    ? chimeraGroupFits(piece, ox, oy)
    : canPlaceType(piece.typeId, ox, oy, piece.rot, drag.uid);
  return { ox, oy, cells, ok, piece, def };
}

function drawGrid() {
  const g = gridOrigin();
  const boardX = g.x - 4;
  const boardY = g.y - 4;
  const boardW = GRID_W * g.cell + 8;
  const boardH = GRID_H * g.cell + 8;
  const cellSheet = ASSET_PATHS.boardCellSheet;
  const cellImg = getImage(images, cellSheet.path);
  if (cellImg) drawBoardTexture(cellImg, cellSheet.texture, boardX, boardY, boardW, boardH);
  else drawPixelRect(boardX, boardY, boardW, boardH, '#1e2a36', null);

  // 底格
  let placeFoot = [];
  if (state === 'place' && run.pendingBaffle) {
    placeFoot = worldCells(
      run.placeCursor.x,
      run.placeCursor.y,
      BAFFLES[run.pendingBaffle].footprint,
      run.placeRot,
    );
  }
  const placeOk = state === 'place' && run.pendingBaffle
    && canPlaceType(run.pendingBaffle, run.placeCursor.x, run.placeCursor.y, run.placeRot);
  const preview = state === 'rest' && drag?.moved ? dragPreview() : null;
  const upgradePiece = run.detailUid != null ? run.pieces[run.detailUid] : null;
  const upgradeReady = !!(upgradePiece && findUpgradeMaterial(upgradePiece));
  const pendingDef = state === 'place' && run.pendingBaffle ? BAFFLES[run.pendingBaffle] : null;
  const pendingSkill = !!(pendingDef && (pendingDef.hitMode === 'skill' || pendingDef.category === 'skill'));
  for (let y = 0; y < GRID_H; y++) {
    for (let x = 0; x < GRID_W; x++) {
      const px = g.x + x * g.cell;
      const py = g.y + y * g.cell;
      const inPlace = placeFoot.some((c) => c.x === x && c.y === y);
      const inDrag = preview?.cells.some((c) => c.x === x && c.y === y);
      const uid = run.grid[y]?.[x];
      const piece = uid != null ? run.pieces[uid] : null;
      if (cellImg) {
        let tile = cellSheet.empty;
        if (piece) tile = cellSheet.occupied;
        if (upgradeReady && piece && piece.uid === upgradePiece.uid) tile = cellSheet.upgrade;
        if (inPlace && placeOk) tile = pendingSkill ? cellSheet.skill : cellSheet.highlight;
        if (inDrag && preview.ok) tile = cellSheet.highlight;
        drawBoardSlice(cellImg, tile, px, py, g.cell, g.cell);
      } else {
        let fill = (x + y) % 2 === 0 ? '#243444' : '#1f2d3c';
        if (run.lavaSet?.has(`${x},${y}`)) fill = (x + y) % 2 === 0 ? '#5a2818' : '#4a1e12';
        if (inPlace) fill = placeOk ? '#6ec6ff66' : '#ff6b6b66';
        if (inDrag) fill = preview.ok ? '#7dff9a88' : '#ff6b6b88';
        drawPixelRect(px + 1, py + 1, g.cell - 2, g.cell - 2, fill, '#0d141c');
      }
      if ((inPlace && !placeOk) || (inDrag && !preview.ok)) {
        ctx.globalAlpha = 0.38;
        ctx.fillStyle = '#ff6b6b';
        ctx.fillRect(px + 2, py + 2, g.cell - 4, g.cell - 4);
        ctx.globalAlpha = 1;
      }
      if (run.lavaSet?.has(`${x},${y}`) && !inPlace && !inDrag) {
        ctx.globalAlpha = 0.35;
        ctx.fillStyle = '#ff6030';
        ctx.fillRect(px + 2, py + 2, g.cell - 4, g.cell - 4);
        ctx.globalAlpha = 1;
      }
    }
  }
  if (cellImg) drawBoardGridLines(cellImg, cellSheet, g);

  // 整块挡板：贴图按碰撞外形裁切，轮廓对齐物理脚印
  for (const uid of Object.keys(run.pieces)) {
    const piece = run.pieces[uid];
    if (drag && drag.uid === Number(uid)) continue;
    const def = BAFFLES[piece.typeId];
    const cells = pieceCells(piece);
    const img = getImage(images, ASSET_PATHS.baffle[piece.typeId]);
    let bounds;
    const petrified = !!piece.petrified;
    const remain = petrified ? 0 : baffleColorRemain(piece, def);
    const useFade = !petrified && (hitBalanceOf(def).ghostAfterHits || 0) > 0 && remain < 0.999;

    if (useFade) {
      bounds = drawBaffleColorRemain(
        def, cells, g.x, g.y, g.cell, img, remain, isPieceGhost(piece),
      );
    } else {
      const color = petrified ? '#8a9aa0' : def.color;
      bounds = drawPieceShape(ctx, def.shape, cells, g.x, g.y, g.cell, color, petrified);
      if (img && !petrified) {
        withPieceClip(ctx, def.shape, cells, g.x, g.y, g.cell, (b) => {
          drawBaffleSprite(ctx, img, b.x, b.y, b.w, b.h, false);
        });
        strokePieceShape(ctx, def.shape, cells, g.x, g.y, g.cell, false);
      }
    }
    if (petrified) {
      ctx.save();
      ctx.globalAlpha = 0.45;
      ctx.fillStyle = '#c5d0d6';
      ctx.fillRect(bounds.x + 2, bounds.y + 2, bounds.w - 4, bounds.h - 4);
      ctx.globalAlpha = 1;
      ctx.font = '8px monospace';
      ctx.fillStyle = '#e8f0f4';
      ctx.textAlign = 'left';
      ctx.fillText('石化', bounds.x + 3, bounds.y + 10);
      ctx.restore();
    }

    drawPieceCaption(piece, def, bounds);
    if (piece.shatterFx) drawMirrorShatter(piece.shatterFx);

    if (state !== 'clash' && isPieceLocked(piece) && piece.bossHazard) {
      ctx.font = '8px monospace';
      ctx.fillStyle = '#9dffc0';
      ctx.fillText('粘液', bounds.x + 3, bounds.y + bounds.h - 4);
    }

    if (state === 'flying' || state === 'muster') {
      const swarm = run.pendingSwarm[piece.typeId] || 0;
      const scale = run.pendingScale[piece.typeId] || 0;
      if (swarm || scale) {
        ctx.fillStyle = '#fff';
        ctx.fillText(swarm ? `+${Math.round(swarm)}` : `L${Math.round(scale)}`, bounds.x + 3, bounds.y + bounds.h - 4);
      }
    }
    if ((piece.skillCharge || 0) > 0 && (def.toyEffect === 'fireball' || def.toyEffect === 'icering')) {
      ctx.font = '8px monospace';
      ctx.fillStyle = '#fff';
      ctx.fillText(`${piece.skillCharge}/3`, bounds.x + 3, bounds.y + 10);
    }
  }

  // 波次刷新闪一下：就绪描边
  const flashLeft = (run.refreshFlashUntil || 0) - performance.now() / 1000;
  if (state === 'rest' && flashLeft > 0) {
    const a = Math.min(1, flashLeft / 0.4) * 0.9;
    for (const uid of Object.keys(run.pieces)) {
      const piece = run.pieces[uid];
      if (drag && drag.uid === Number(uid)) continue;
      const cells = pieceCells(piece);
      const bounds = pixelBounds(cells, g.x, g.y, g.cell);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = '#7dff9a';
      ctx.lineWidth = 2;
      ctx.strokeRect(bounds.x + 1, bounds.y + 1, bounds.w - 2, bounds.h - 2);
      ctx.restore();
    }
  }

  // 放置预览：半透明色块 + 裁切贴图
  if (state === 'place' && run.pendingBaffle && placeFoot.length) {
    const pb = BAFFLES[run.pendingBaffle];
    drawPieceShape(
      ctx,
      pb.shape,
      placeFoot,
      g.x,
      g.y,
      g.cell,
      placeOk ? pb.color + '66' : '#ff6b6b66',
      true,
    );
    const pimg = getImage(images, ASSET_PATHS.baffle[run.pendingBaffle]);
    if (pimg) {
      withPieceClip(ctx, pb.shape, placeFoot, g.x, g.y, g.cell, (b) => {
        drawBaffleSprite(ctx, pimg, b.x, b.y, b.w, b.h, true);
      });
    }
  }

  if (isUndeadBoard()) {
    const lineY = g.y + GRID_H * g.cell;
    ctx.save();
    ctx.strokeStyle = '#3d7cff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(g.x, lineY);
    ctx.lineTo(g.x + GRID_W * g.cell, lineY);
    ctx.stroke();
    ctx.restore();
  }

  drawBoardFrame();
}

function drawBoardSlice(img, src, dx, dy, dw, dh) {
  ctx.drawImage(img, src.x, src.y, src.w, src.h, dx, dy, dw, dh);
}

function drawBoardTexture(img, src, x, y, w, h) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const tw = 32;
  const th = 32;
  for (let py = y; py < y + h; py += th) {
    for (let px = x; px < x + w; px += tw) {
      drawBoardSlice(img, src, px, py, tw, th);
    }
  }
  ctx.restore();
}

function drawBoardGridLines(img, sheet, g) {
  const thick = 3;
  const w = GRID_W * g.cell;
  const h = GRID_H * g.cell;
  for (let i = 0; i <= GRID_W; i++) {
    const x = g.x + i * g.cell - thick / 2;
    drawBoardSlice(img, sheet.lineV, x, g.y, thick, h);
  }
  for (let j = 0; j <= GRID_H; j++) {
    const y = g.y + j * g.cell - thick / 2;
    drawBoardSlice(img, sheet.lineH, g.x, y, w, thick);
  }
}

/** 棋盘外框：四角压住四边，内侧再铺一条发光边。 */
function drawBoardFrame() {
  const g = gridOrigin();
  const boardX = g.x - 4;
  const boardY = g.y - 4;
  const boardW = GRID_W * g.cell + 8;
  const boardH = GRID_H * g.cell + 8;
  const sheet = ASSET_PATHS.boardFrameSheet;
  const img = getImage(images, sheet.path);
  if (!img) {
    drawSilverOrnateFrame(boardX, boardY, boardW, boardH, 1);
    return;
  }
  const corner = 16;
  const thick = 8;
  const x0 = boardX - thick;
  const y0 = Math.max(ARENA.y + ARENA.h + 2, boardY - thick);
  const x1 = boardX + boardW + thick;
  const y1 = boardY + boardH + thick;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  drawBoardSlice(img, sheet.top, boardX + corner - 4, y0, boardW - corner * 2 + 8, thick);
  drawBoardSlice(img, sheet.bottom, boardX + corner - 4, boardY + boardH, boardW - corner * 2 + 8, thick);
  drawBoardSlice(img, sheet.left, x0, boardY + corner - 4, thick, boardH - corner * 2 + 8);
  drawBoardSlice(img, sheet.right, boardX + boardW, boardY + corner - 4, thick, boardH - corner * 2 + 8);
  drawBoardSlice(img, sheet.tl, x0 - 1, y0 - 1, corner, corner);
  drawBoardSlice(img, sheet.tr, x1 - corner + 1, y0 - 1, corner, corner);
  drawBoardSlice(img, sheet.bl, x0 - 1, y1 - corner + 1, corner, corner);
  drawBoardSlice(img, sheet.br, x1 - corner + 1, y1 - corner + 1, corner, corner);
  const glowT = 4;
  drawBoardSlice(img, sheet.glow, boardX + 8, boardY - 1, boardW - 16, glowT);
  drawBoardSlice(img, sheet.glow, boardX + 8, boardY + boardH - glowT + 1, boardW - 16, glowT);
  ctx.translate(boardX - 1, boardY + boardH - 8);
  ctx.rotate(-Math.PI / 2);
  drawBoardSlice(img, sheet.glow, 0, 0, boardH - 16, glowT);
  ctx.restore();
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(boardX + boardW + 1, boardY + 8);
  ctx.rotate(Math.PI / 2);
  drawBoardSlice(img, sheet.glow, 0, 0, boardH - 16, glowT);
  ctx.restore();
}

function ballFxImage() {
  return getImage(images, ASSET_PATHS.ballFxSheet.path);
}

function spawnBallFx(kind, x, y) {
  if (!run) return;
  run.ballFx = run.ballFx || [];
  run.ballFx.push({ kind, x, y, born: performance.now() });
}

function drawBallFxSlice(img, src, dx, dy, dw, dh) {
  ctx.drawImage(img, src.x, src.y, src.w, src.h, dx, dy, dw, dh);
}

function drawBallFxRotated(img, src, x, y, len, thick, ang) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  drawBallFxSlice(img, src, 0, -thick / 2, len, thick);
  ctx.restore();
}

/** 长瞄虚线：圆点按原比例铺开，末端接箭头，避免拉长后变成实线。 */
function drawAimLongDashed(img, sheet, x, y, len, thick, ang) {
  const dots = sheet.aimLongDots;
  const head = sheet.aimLongHead;
  const headLen = Math.min(len, thick * (head.w / head.h));
  const bodyLen = Math.max(0, len - headLen);
  const tileLen = Math.max(8, thick * (dots.w / dots.h));
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  let drawn = 0;
  while (drawn < bodyLen - 0.5) {
    const slice = Math.min(tileLen, bodyLen - drawn);
    const srcW = Math.max(1, Math.round(dots.w * (slice / tileLen)));
    drawBallFxSlice(img, { x: dots.x, y: dots.y, w: srcW, h: dots.h }, drawn, -thick / 2, slice, thick);
    drawn += slice;
  }
  drawBallFxSlice(img, head, bodyLen, -thick / 2, headLen, thick);
  ctx.restore();
}

function drawBallFx() {
  if (!run?.ballFx?.length) return;
  const img = ballFxImage();
  const sheet = ASSET_PATHS.ballFxSheet;
  const now = performance.now();
  run.ballFx = run.ballFx.filter((fx) => now - fx.born < 420);
  if (!img) return;
  for (const fx of run.ballFx) {
    const t = Math.max(0, 1 - (now - fx.born) / 420);
    const src = fx.kind === 'ring' ? sheet.ring : sheet.burst;
    const size = fx.kind === 'ring' ? 28 : 32;
    ctx.save();
    ctx.globalAlpha = 0.35 + t * 0.65;
    drawBallFxSlice(img, src, fx.x - size / 2, fx.y - size / 2, size, size * (src.h / src.w));
    ctx.restore();
  }
}

function drawAim() {
  if (isBeastBoard()) return;
  if (state !== 'rest' || run.fired) return;
  const { pts, hitSet, canLaunch } = predictPath(run.aimAngle);
  const home = ballHome();
  const img = ballFxImage();
  const sheet = ASSET_PATHS.ballFxSheet;

  // 虚线：长瞄，碰板预判轨迹
  if (img && pts.length > 1) {
    ctx.save();
    ctx.globalAlpha = canLaunch ? 0.92 : 0.5;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1];
      const b = pts[i];
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      if (len < 4) continue;
      drawAimLongDashed(img, sheet, a.x, a.y, len, 12, Math.atan2(b.y - a.y, b.x - a.x));
    }
    ctx.restore();
  } else {
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = canLaunch ? '#c9b6ff88' : '#ff5a5a88';
    ctx.lineWidth = 2;
    ctx.beginPath();
    pts.forEach((p, i) => {
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // 实线：短瞄，真实弹射初速度方向（与 fire 用同一 aimAngle）
  const dirLen = GRID.cell * 2.2;
  if (img) {
    ctx.save();
    ctx.globalAlpha = canLaunch ? 1 : 0.55;
    drawBallFxRotated(img, sheet.aimShort, home.x, home.y, dirLen, 16, run.aimAngle);
    ctx.restore();
  } else {
    ctx.setLineDash([]);
    ctx.strokeStyle = canLaunch ? '#e8d6ff' : '#ff9a9a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(home.x, home.y);
    ctx.lineTo(
      home.x + Math.cos(run.aimAngle) * dirLen,
      home.y + Math.sin(run.aimAngle) * dirLen,
    );
    ctx.stroke();
  }

  const g = gridOrigin();
  for (const uid of hitSet) {
    const piece = run.pieces[uid];
    if (!piece) continue;
    const cells = pieceCells(piece);
    const bounds = pixelBounds(cells, g.x, g.y, g.cell);
    ctx.strokeStyle = canLaunch ? '#ffe08a' : '#ff8a8a';
    ctx.lineWidth = 2;
    ctx.strokeRect(bounds.x + 2, bounds.y + 2, bounds.w - 4, bounds.h - 4);
  }

  if (img) {
    const s = 26;
    drawBallFxSlice(img, sheet.normal, home.x - s / 2, home.y - s / 2, s, s);
  } else {
    ctx.fillStyle = canLaunch ? '#b9a0ff' : '#ff7a7a';
    ctx.beginPath();
    ctx.arc(home.x, home.y, BALL_R, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2a2040';
    ctx.stroke();
  }
}

function drawOneBall(b) {
  if (!b || !b.alive) return;
  const fxImg = ballFxImage();
  const sheet = ASSET_PATHS.ballFxSheet;
  if (fxImg && b.trail?.length && state === 'flying' && !b.blank) {
    const ang = Math.atan2(b.vy || 0, b.vx || 1);
    const stages = [
      { src: sheet.trail3, back: 12, w: 28, a: 0.35 },
      { src: sheet.trail2, back: 8, w: 24, a: 0.55 },
      { src: sheet.trail1, back: 4, w: 20, a: 0.75 },
    ];
    for (const st of stages) {
      const p = b.trail[Math.max(0, b.trail.length - st.back)];
      if (!p) continue;
      ctx.save();
      ctx.globalAlpha = st.a;
      ctx.translate(p.x, p.y);
      ctx.rotate(ang);
      drawBallFxSlice(fxImg, st.src, -st.w, -st.w * (st.src.h / st.src.w) / 2, st.w, st.w * (st.src.h / st.src.w));
      ctx.restore();
    }
  }
  if (b.blank) {
    ctx.fillStyle = '#f7f4ee';
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r || BALL_R, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a8478';
    ctx.lineWidth = 2;
    ctx.stroke();
    return;
  }
  if (fxImg) {
    const s = 26;
    drawBallFxSlice(fxImg, b.clone ? sheet.clone : sheet.normal, b.x - s / 2, b.y - s / 2, s, s);
    return;
  }
  const img = getImage(images, b.clone ? ASSET_PATHS.ballSplit : ASSET_PATHS.ball);
  if (img) {
    const s = BALL_R * 2.4;
    drawSprite(ctx, img, b.x - s / 2, b.y - s / 2, s, s);
    return;
  }
  ctx.fillStyle = b.clone ? '#d6e23a' : '#b9a0ff';
  ctx.beginPath();
  ctx.arc(b.x, b.y, BALL_R, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2a2040';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawBall() {
  if (isBeastBoard()) {
    for (const b of run.fallBalls || []) drawOneBall(b);
    return;
  }
  for (const c of run.ballCopies || []) drawOneBall(c);
  drawOneBall(run.ball);
}

function drawDragGhost() {
  if (!drag) return;
  const piece = run.pieces[drag.uid];
  if (!piece) return;
  const def = BAFFLES[piece.typeId];
  const g = gridOrigin();
  const preview = drag.moved ? dragPreview() : null;
  // 优先画吸附到落点脚印的半透明外形；手指仍跟随时用偏移鬼影
  if (preview && preview.cells.length) {
    const color = preview.ok ? def.color + 'aa' : '#ff6b6baa';
    drawPieceShape(ctx, def.shape, preview.cells, g.x, g.y, g.cell, color, true);
    const img = getImage(images, ASSET_PATHS.baffle[piece.typeId]);
    if (img) {
      withPieceClip(ctx, def.shape, preview.cells, g.x, g.y, g.cell, (b) => {
        drawBaffleSprite(ctx, img, b.x, b.y, b.w, b.h, true);
      });
    }
    // 落点描边强调
    ctx.save();
    ctx.strokeStyle = preview.ok ? '#7dff9a' : '#ff6b6b';
    ctx.lineWidth = 2;
    for (const c of preview.cells) {
      if (c.x < 0 || c.y < 0 || c.x >= GRID_W || c.y >= GRID_H) continue;
      ctx.strokeRect(g.x + c.x * g.cell + 2, g.y + c.y * g.cell + 2, g.cell - 4, g.cell - 4);
    }
    ctx.restore();
    return;
  }
  const cells = pieceCells(piece);
  const bounds = pixelBounds(cells, g.x, g.y, g.cell);
  const dx = drag.px - (bounds.x + bounds.w / 2);
  const dy = drag.py - (bounds.y + bounds.h / 2);
  ctx.save();
  ctx.translate(dx, dy);
  const img = getImage(images, ASSET_PATHS.baffle[piece.typeId]);
  if (img) {
    withPieceClip(ctx, def.shape, cells, g.x, g.y, g.cell, (b) => {
      drawBaffleSprite(ctx, img, b.x, b.y, b.w, b.h, true);
    });
    strokePieceShape(ctx, def.shape, cells, g.x, g.y, g.cell, true);
  } else {
    drawPieceShape(ctx, def.shape, cells, g.x, g.y, g.cell, def.color, true);
  }
  ctx.restore();
}

function drawFloats() {
  // 对冲阶段只画对冲区内飘字（伤害等），避免网格叠字
  ctx.font = '11px monospace';
  ctx.textAlign = 'center';
  const inner = previewInnerRect();
  for (const f of run.floats) {
    if (state === 'clash' && f.y > ARENA.y + ARENA.h + 8) continue;
    const inArena = f.y <= ARENA.y + ARENA.h + 8;
    if (inArena) {
      ctx.save();
      clipPreviewInner();
    }
    ctx.globalAlpha = Math.max(0, Math.min(1, f.life));
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
    if (inArena) ctx.restore();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

/* ---------- input ---------- */

function canvasPos(e) {
  const rect = canvas.getBoundingClientRect();
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const clientY = e.touches ? e.touches[0].clientY : e.clientY;
  return {
    x: ((clientX - rect.left) / rect.width) * W,
    y: ((clientY - rect.top) / rect.height) * H,
  };
}

function aimFromPointer(p) {
  const home = ballHome();
  let ang = Math.atan2(p.y - home.y, p.x - home.x);
  if (ang > -0.15) ang = -0.15;
  if (ang < -Math.PI + 0.15) ang = -Math.PI + 0.15;
  run.aimAngle = ang;
  refreshHud();
}

function skillDetailText(piece, b) {
  const star = piece.star || 1;
  if (piece.typeId === 'whirlwind') { const dmg = star >= 2 ? 120 : 110; const range = piece.branch === 'windeye' ? '，范围为剑圣攻击范围的1.3倍并拉拽敌人' : (star >= 2 ? '，范围为剑圣攻击范围的1.1倍' : ''); const branch = piece.branch === 'tornado' ? '。已选择龙卷风，放出追踪龙卷风连续造成5次120%伤害，剑圣继续原本攻击' : ''; return '触发' + [3,4,5][Math.min(2,star-1)] + '次后虚化5秒。每次触发使剑圣下一次攻击变为' + dmg + '%圆形范围伤害' + range + branch; }
  if (piece.typeId === 'leapstrike') { const range = 2 + star; const second = star >= 2 ? 160 : 150; const branch = piece.branch === 'mountain' ? '。已选择力劈华山，伤害提高50%并优先高生命目标' : (piece.branch === 'shockwave' ? '。已选择震荡波，落地使范围内敌人眩晕2秒' : ''); return '触发2次后虚化30秒。攻击距离为自身攻击范围的' + range + '倍，第二次跳斩伤害为' + second + '%' + branch; }
  if (piece.typeId === 'fireball') { const branch = piece.branch === 'domain' ? '。已选择火域，落点留下5秒火焰并持续伤害' : (piece.branch === 'meteor' ? '。已选择陨星，额外充能每10点提高10%范围' : ''); return '充能达到3点后释放120%范围火球，附加5秒灼烧。' + (star >= 2 ? '可消耗额外充能，每点提高10%伤害。' : '') + branch; }
  if (piece.typeId === 'icering') { const branch = piece.branch === 'freeze' ? '。已选择急冻，停顿转为冻结并使目标受到伤害增加20%' : (piece.branch === 'chain' ? '。已选择环环相扣，每10点额外充能追加一次一星冰环' : ''); return '充能达到3点后释放100%冰环，使敌人减速30%并持续5秒。' + (star >= 2 ? '额外充能使敌人停顿，每点0.1秒。' : '') + branch; }
  return b.desc || '暂无说明';
}

function showPieceInfo(piece) {
  if (!piece) return;
  const b = BAFFLES[piece.typeId];
  if (!b) return;
  const star = piece.star || 1;
  run.detailUid = piece.uid;
  run.detailBagIndex = null;
  el.pieceTake.textContent = '存入背包';
  el.pieceTake.disabled = state !== 'rest' || isPieceLocked(piece) || !!piece.bossHazard;
  const canStar = !!skillMetaOf(piece);
  const duplicate = canStar && !!findUpgradeMaterial(piece);
  fillPieceDetailView({
    id: piece.typeId,
    name: b.name,
    star,
    branch: piece.branch || null,
    effect: skillDetailText(piece, b),
    upgradeText: !canStar ? '英雄挡板不升星' : (star >= 3 ? '已达到三星' : '消耗1块同名同星挡板'),
  });
  el.pieceUpgrade.disabled = !canStar || star >= 3 || !duplicate;
  el.pieceUpgrade.textContent = !canStar ? '英雄不升星' : (star >= 3 ? '已满星' : (duplicate ? '升星' : '缺少同名挡板'));
  const meta = skillMetaOf(piece);
  if (meta && star >= 3 && !piece.branch) {
    const entries = Object.entries(meta.branches);
    el.pieceBranchA.textContent = entries[0][1];
    el.pieceBranchB.textContent = entries[1][1];
    el.pieceBranchA.classList.remove('hidden'); el.pieceBranchB.classList.remove('hidden');
    el.pieceBranchA.disabled = false; el.pieceBranchB.disabled = false;
  } else {
    el.pieceBranchA.classList.add('hidden'); el.pieceBranchB.classList.add('hidden');
  }
  el.popupPieceDetail.classList.remove('hidden');
  if (tutorial?.step === 8 && state === 'rest') stopTutorial(true);
}

function findUpgradeMaterial(piece) {
  if (!piece || !skillMetaOf(piece)) return null;
  const star = piece.star || 1;
  const board = Object.values(run.pieces || {})
    .filter((p) => p.uid !== piece.uid && p.typeId === piece.typeId && (p.star || 1) === star)
    .sort((a, b) => (b.order || b.uid) - (a.order || a.uid))[0];
  if (board) return { kind: 'board', piece: board };
  const index = ensureBag().findIndex((item) => item && item.id === piece.typeId && (item.star || 1) === star);
  if (index >= 0) return { kind: 'bag', index };
  return null;
}

function upgradePiece(uid) {
  const piece = run?.pieces?.[uid];
  if (!piece || !skillMetaOf(piece) || (piece.star || 1) >= 3) return;
  const material = findUpgradeMaterial(piece);
  if (!material) return;
  if (material.kind === 'board') {
    clearPieceFromGrid(material.piece.uid);
    delete run.pieces[material.piece.uid];
  } else {
    ensureBag()[material.index] = null;
    renderBag();
  }
  piece.star = (piece.star || 1) + 1;
  stampPieceOnGrid(piece.uid);
  showPieceInfo(piece);
  setHint(`${BAFFLES[piece.typeId]?.name || '挡板'}已升级至★${piece.star}`);
}

function onPointerDown(e) {
  if (!run || run.paused) return;
  if (isBeastBoard() && state === 'flying') {
    releaseBeastBall();
    e.preventDefault();
    return;
  }
  const p = canvasPos(e);
  if (state === 'rest') {
    const c = cellAt(p.x, p.y);
    const uid = c ? run.grid[c.y][c.x] : null;
    const pieceHit = c
      ? (isBeastBoard() ? beastPickPiece(c.x, c.y) : (uid != null ? run.pieces[uid] : null))
      : null;
    if (pieceHit && el.popupBag && !el.popupBag.classList.contains('hidden')) {
      storePieceInBag(pieceHit.uid);
      e.preventDefault();
      return;
    }
    if (isBeastBoard() && !pieceHit) {
      e.preventDefault();
      return;
    }
    if (pieceHit && !isPieceLocked(pieceHit)) {
      const piece = pieceHit;
      drag = {
        uid: piece.uid,
        offX: c.x - piece.ox,
        offY: c.y - piece.oy,
        px: p.x,
        py: p.y,
        moved: false,
        start: performance.now(),
      };
    } else {
      aimFromPointer(p);
    }
    e.preventDefault();
  } else if (state === 'place') {
    const c = cellAt(p.x, p.y);
    if (c) run.placeCursor = { x: c.x, y: c.y };
    e.preventDefault();
  }
}

function onPointerMove(e) {
  if (!run) return;
  const p = canvasPos(e);
  if (state === 'rest' && drag) {
    drag.px = p.x;
    drag.py = p.y;
    drag.moved = true;
    e.preventDefault();
    return;
  }
  if (isBeastBoard()) return;
  // 休整：按下后拖动才更新瞄准（点击落点 + 按住移动）
  if (state === 'rest' && !drag && (e.buttons > 0 || e.touches)) {
    aimFromPointer(p);
    e.preventDefault();
  }
}

function onPointerUp(e) {
  if (!run || !drag) return;
  const rect = canvas.getBoundingClientRect();
  const p = e.changedTouches
    ? {
        x: ((e.changedTouches[0].clientX - rect.left) / rect.width) * W,
        y: ((e.changedTouches[0].clientY - rect.top) / rect.height) * H,
      }
    : canvasPos(e);
  const c = cellAt(p.x, p.y);
  if (!drag.moved) {
    showPieceInfo(run.pieces[drag.uid]);
    drag = null;
    return;
  }
  if (drag.moved && c) {
    const ox = c.x - drag.offX;
    const oy = c.y - drag.offY;
    if (!movePiece(drag.uid, ox, oy)) {
      setHint('占格冲突或越界，已还原');
    } else if (tutorial?.step === 7) {
      setTutorialStep(8);
    }
  }
  drag = null;
}

canvas.addEventListener('mousedown', onPointerDown);
canvas.addEventListener('mousemove', onPointerMove);
canvas.addEventListener('mouseup', onPointerUp);
canvas.addEventListener('mouseleave', () => { if (drag) drag = null; });
canvas.addEventListener('touchstart', onPointerDown, { passive: false });
canvas.addEventListener('touchmove', onPointerMove, { passive: false });
canvas.addEventListener('touchend', onPointerUp, { passive: false });

el.btnStart.addEventListener('click', () => {
  state = 'faction';
  showScreen('faction');
  startTutorial();
});

el.btnFactionHuman.addEventListener('click', () => {
  run = createRun('human');
  enterRest();
  resize();
  if (tutorial) setTutorialStep(2);
});

el.btnFactionUndead.addEventListener('click', () => {
  run = createRun('undead');
  enterRest();
  resize();
  stopTutorial(false);
});

el.btnFactionBeast.addEventListener('click', () => {
  run = createRun('beast');
  openGraftPick();
  resize();
  stopTutorial(false);
});

el.btnQuit.addEventListener('click', () => {
  if (window.confirm('退出游戏？')) {
    window.close();
    document.body.innerHTML = '<p style="padding:2rem;text-align:center;font-family:sans-serif">已退出，请关闭页面</p>';
  }
});

el.btnSettings?.addEventListener('click', () => {
  el.popupSettings?.classList.remove('hidden');
});
el.settingsClose?.addEventListener('click', () => {
  el.popupSettings?.classList.add('hidden');
});

el.btnFire.addEventListener('click', fire);
el.musterStart?.addEventListener('click', confirmMuster);
  el.musterAuto?.addEventListener('change', () => {
    if (!run) return;
    run.autoMuster = !!el.musterAuto.checked;
    run.deadline = performance.now()+3000;
    el.musterStart.textContent='开始对冲';
  });
  el.rogueRefresh?.addEventListener('click', () => {
    if (state !== 'rogue' || !run || run.rogueRefreshes <= 0) return;
    run.rogueRefreshes -= 1;
    run.offer=null;
    openRogue();
    setHint(`已刷新奖励，还剩${run.rogueRefreshes}次`);
  });
  el.btnSpeed?.addEventListener('click', () => {
    if (!run) return;
    run.battleSpeed = run.battleSpeed === 1 ? 2 : 1;
    el.btnSpeed.classList.toggle('speed-2', run.battleSpeed === 2);
    el.btnSpeed.setAttribute('aria-label', run.battleSpeed === 2 ? '2倍速' : '1倍速');
    setHint(run.battleSpeed === 2 ? '已切换二倍速' : '已切换一倍速');
  });
  el.btnPause?.addEventListener('click', () => {
    if (!run) return;
    setPauseOpen(true);
  });
  el.pauseResume?.addEventListener('click', () => {
    if (!run) return;
    setPauseOpen(false);
    setHint('继续');
  });
  el.pauseHome?.addEventListener('click', () => {
    returnToTitle();
  });

el.btnZoom.addEventListener('click', () => {
  zoomed = !zoomed;
  el.btnZoom.classList.toggle('active', zoomed);
});

el.placeConfirm.addEventListener('click', confirmPlace);
el.placeRotate?.addEventListener('click', () => { setHint('V0.1已固定挡板预设方向'); });
el.placeClose.addEventListener('click', () => {
  el.popupPlace.classList.add('hidden');
  if(run.placeFromBag!=null){
    run.pendingBaffle=null; run.placeFromBag=null; state='rest'; showScreen('battle'); setBagOpen(true); return;
  }
  run.pendingBaffle = null;
  state = 'rogue';
  showScreen('rogue');
  openRogue();
  setHint('已取消当前挡板选择，可重新选择或刷新奖励');
});

el.pieceUpgrade?.addEventListener('click', () => upgradePiece(run?.detailUid));
  const chooseBranch = (index) => {
    const piece = run?.pieces?.[run?.detailUid];
    const meta = skillMetaOf(piece);
    if (!piece || !meta || (piece.star || 1) < 3 || piece.branch) return;
    piece.branch = Object.keys(meta.branches)[index];
    showPieceInfo(piece);
    setHint(`${BAFFLES[piece.typeId]?.name || '技能挡板'}已选择${meta.branches[piece.branch]}`);
  };
  el.pieceBranchA?.addEventListener('click', () => chooseBranch(0));
  el.pieceBranchB?.addEventListener('click', () => chooseBranch(1));
  el.pieceDetailClose?.addEventListener('click', () => {
    el.popupPieceDetail?.classList.add('hidden');
    if (run) run.detailUid = null;
  });
  el.pieceTake?.addEventListener('click', () => {
    if (run?.detailUid != null) {
      const uid = run.detailUid;
      if (!storePieceInBag(uid)) return;
      el.popupPieceDetail.classList.add('hidden');
      run.detailUid = null;
      refreshHud();
      return;
    }
    if (run?.detailBagIndex == null) return;
    const index = run.detailBagIndex;
    el.popupPieceDetail.classList.add('hidden');
    takeBagSlot(index);
    run.detailBagIndex = null;
  });

el.btnBag?.addEventListener('click', () => {
  if (!run) return;
  const open = el.popupBag.classList.contains('hidden');
  setBagOpen(open);
});
el.bagClose?.addEventListener('click', () => setBagOpen(false));
el.btnStrategy?.addEventListener('click', () => {
  if (!run || state !== 'rest') return;
  const open = el.popupStrategy.classList.contains('hidden');
  setStrategyOpen(open);
});
el.strategyClose?.addEventListener('click', () => setStrategyOpen(false));
el.strategyPickSkip?.addEventListener('click', () => skipStrategyPick());
el.btnShop?.addEventListener('click', () => {
  if (!run || state !== 'rest') return;
  const open = el.popupShop.classList.contains('hidden');
  setShopOpen(open);
});
el.shopClose?.addEventListener('click', () => setShopOpen(false));

el.rogueSkip?.addEventListener('click', () => skipRogue());

el.btnHome.addEventListener('click', () => {
  returnToTitle();
});

function frame(t) {
  const dt = Math.min(0.033, (t - lastT) / 1000 || 0.016);
  lastT = t;
  if (run) {

    if (drag && performance.now()-drag.start >= 300) drag.moved = true;
    if (state === 'muster' && run.autoMuster && !run.paused) {
      const left = Math.ceil((run.deadline-t)/1000);
      if (left <= 0) confirmMuster();
      else el.musterStart.textContent = '开始对冲（'+left+'秒）';
    }
    const phase = state;
    if (run.paused) {
      if (run.deadline) run.deadline += dt * 1000;
    } else if (phase === 'flying' || phase === 'clash') {
      // 倍速重复相同的模拟步长，避免高速穿透。
      for(let i=0;i<run.battleSpeed && phase===state;i++){
        run.clock += dt;
        if (phase==='clash') updateCombat(dt);
        else { updateBall(dt); updateFloatsOnly(dt); }
      }
    } else if (state === 'rest' || state === 'place' || state === 'rogue' || state === 'muster' || state === 'graft' || state === 'strategy') {
      updateFloatsOnly(dt);
    }
    if (state !== 'title' && state !== 'result') {
      refreshHud();
      draw();
    }
    syncTutorial();
  } else {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#15202a';
    ctx.fillRect(0, 0, W, H);
    if (tutorial && state === 'faction') renderTutorial();
  }
  requestAnimationFrame(frame);
}

window.addEventListener('resize', resize);
showScreen('title');
resize();
preloadAssets().then((map) => {
  images = map;
});
requestAnimationFrame(frame);

/* ---------- GM ---------- */

function gmEnsureRun() {
  if (!run) {
    run = createRun();
    enterRest();
  }
  return run;
}

function gmAbortFlight() {
  if (!run) return;
  run.ball = null;
  run.ballCopies = [];
  run.fired = false;
  run.units = [];
  run.atkFx = [];
  run.fireZones = [];
  run.floats = [];
  el.popupMuster?.classList.add('hidden');
  el.popupRogue?.classList.add('hidden');
  el.popupPlace?.classList.add('hidden');
}

function gmFindPlace(typeId) {
  const def = BAFFLES[typeId];
  if (!def?.footprint) return null;
  for (let rot = 0; rot < 4; rot++) {
    for (let y = 0; y < GRID_H; y++) {
      for (let x = 0; x < GRID_W; x++) {
        if (canPlaceType(typeId, x, y, rot)) return { x, y, rot };
      }
    }
  }
  return null;
}

function gmGotoWave(wave) {
  const w = Math.max(1, Math.min(TOTAL_WAVES, Math.round(Number(wave) || 1)));
  gmEnsureRun();
  gmAbortFlight();
  run.wave = w;
  run.pendingBaffle = null;
  enterRest();
  const boss = waveBossMeta(w);
  return boss ? `已跳到第 ${w} 波（${boss.name}）` : `已跳到第 ${w} 波休整`;
}

function gmApplyHp(selfHp, enemyHp) {
  gmEnsureRun();
  if (Number.isFinite(selfHp)) run.selfHp = Math.max(0, Math.round(selfHp));
  if (Number.isFinite(enemyHp)) {
    run.enemyHp = Math.max(0, Math.round(enemyHp));
    run.enemyHpMax = Math.max(run.enemyHpMax || 0, run.enemyHp);
    assignEnemyThreatShares(run.units, run.enemyHp);
  }
  refreshHud();
  return `血量 → 己 ${run.selfHp} / 敌 ${shownEnemyHp()}`;
}

function gmApplyBallParams({ ballSpeed, ballFlightTime, hitCooldown }) {
  if (Number.isFinite(ballSpeed) && ballSpeed > 0) RT.ballSpeed = ballSpeed;
  if (Number.isFinite(ballFlightTime) && ballFlightTime > 0) RT.ballFlightTime = ballFlightTime;
  if (Number.isFinite(hitCooldown) && hitCooldown >= 0) RT.hitCooldown = hitCooldown;
  return `弹珠 → 速${RT.ballSpeed} 时${RT.ballFlightTime}s CD${RT.hitCooldown}s`;
}

function gmApplyBaffleStats(id, { perHit, perHitPct, toyValue }) {
  const b = BAFFLES[id];
  if (!b) return `无挡板 ${id}`;
  if (Number.isFinite(perHit)) b.perHit = perHit;
  if (Number.isFinite(perHitPct)) b.perHitPct = perHitPct;
  if (Number.isFinite(toyValue)) b.toyValue = toyValue;
  return `${b.name} → perHit ${b.perHit ?? 1} / pct ${b.perHitPct ?? 0} / toy ${b.toyValue ?? 0}`;
}

function gmAddBaffle(typeId) {
  gmEnsureRun();
  if (state !== 'rest' && state !== 'title') {
    gmAbortFlight();
    state = 'rest';
    showScreen('battle');
  }
  if (!BAFFLES[typeId]) return `无挡板 ${typeId}`;
  const spot = gmFindPlace(typeId);
  if (!spot) return '没有空位可放';
  const uid = placePiece(typeId, spot.x, spot.y, spot.rot);
  refreshHud();
  return uid
    ? `已放 ${BAFFLES[typeId].name} @${spot.x},${spot.y} r${spot.rot}`
    : '放置失败';
}

function gmClearData() {
  try { localStorage.removeItem(TUTORIAL_KEY); } catch { /* ignore */ }
  RT.ballSpeed = BALL_SPEED;
  RT.ballFlightTime = BALL_FLIGHT_TIME;
  RT.hitCooldown = HIT_COOLDOWN;
  returnToTitle();
  return '已清除本地数据，新手教程可再次触发';
}

function gmClearBaffles() {
  gmEnsureRun();
  const ids = Object.keys(run.pieces);
  for (const uid of ids) {
    clearPieceFromGrid(Number(uid));
    delete run.pieces[uid];
  }
  run.lavaCells = [];
  run.lavaSet = new Set();
  refreshHud();
  return `已清空 ${ids.length} 块挡板`;
}

function gmAddEnhance(id) {
  gmEnsureRun();
  const b = BAFFLES[id];
  if (!b || b.hitMode !== 'enhance') return `非强化 ${id}`;
  if (!grantEnhance(id)) return `${b.name} 放不下`;
  return `获得强化 ${b.name} ×${run.enhances[id]}`;
}

function gmAddStrategy(id) {
  gmEnsureRun();
  const card = STRATEGY_CARDS[id];
  if (!card) return `无策略卡 ${id}`;
  if (!grantStrategyCard(id, true)) return `${card.name} 无法装备`;
  refreshHud();
  return `已装备策略卡 ${card.name}`;
}

function gmWinWave() {
  gmEnsureRun();
  if (state === 'title' || state === 'result') return '请先开局';
  gmAbortFlight();
  run.units = [];
  onWaveWin();
  return '已触发波胜';
}

function gmOpenRogueNow() {
  gmEnsureRun();
  if (state === 'title' || state === 'result') return '请先开局';
  gmAbortFlight();
  state = 'rogue';
  openRogue();
  return '已打开三选一';
}

function gmRefreshBoss() {
  gmEnsureRun();
  const meta = applyBossHazardsForWave();
  setHint(meta ? meta.tip : '本波无 Boss 灾害');
  refreshHud();
  return meta ? `已重刷 ${meta.name}` : '本波无 Boss，已清灾害';
}

function gmSkipToClash() {
  gmEnsureRun();
  gmAbortFlight();
  run.pendingSwarm = {};
  run.pendingScale = {};
  run.pendingCustom = [];
  spawnWaveEnemies();
  state = 'clash';
  showScreen('battle');
  setHint('GM：空编队开战');
  refreshHud();
  return '已进入对冲（无己方兵）';
}

if (new URLSearchParams(location.search).get('gm') === '1') {
  window.__baffleClash = {
    getRun: () => run,
    getState: () => state,
  };
}

mountGm({
  getRun: () => run,
  getRuntime: () => ({ ...RT }),
  gotoWave: gmGotoWave,
  applyHp: gmApplyHp,
  applyBallParams: gmApplyBallParams,
  applyBaffleStats: gmApplyBaffleStats,
  addBaffle: gmAddBaffle,
  clearBaffles: gmClearBaffles,
  addEnhance: gmAddEnhance,
  addStrategy: gmAddStrategy,
  winWave: gmWinWave,
  openRogueNow: gmOpenRogueNow,
  refreshBoss: gmRefreshBoss,
  skipToClash: gmSkipToClash,
  clearData: gmClearData,
});
