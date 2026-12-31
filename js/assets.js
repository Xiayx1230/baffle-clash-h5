/** 图片资源路径与加载；缺失时回落色块绘制 */

export const ASSET_PATHS = {
  arenaBg: 'assets/arena-bg.jpg',
  titleBg: 'assets/title-bg.jpg',
  factionBg: 'assets/faction-bg.jpg',
  factionCardIdle: 'assets/faction-card-idle.png',
  factionCardSheet: {
    path: 'assets/faction-card-sheet.png',
    card: { x: 28, y: 33, w: 572, h: 275 },
    select: { x: 621, y: 32, w: 380, h: 199 },
    disable: { x: 630, y: 245, w: 363, h: 182 },
    shadow: { x: 105, y: 621, w: 494, h: 44 },
  },
  pieceDetailDescSheet: {
    path: 'assets/piece-detail-desc-sheet.png',
    bg: { x: 19, y: 17, w: 474, h: 299 },
    top: { x: 514, y: 17, w: 492, h: 37 },
    bottom: { x: 514, y: 79, w: 492, h: 38 },
    left: { x: 558, y: 128, w: 32, h: 195 },
    right: { x: 650, y: 128, w: 30, h: 195 },
    tl: { x: 761, y: 138, w: 86, h: 78 },
    tr: { x: 882, y: 138, w: 86, h: 78 },
    bl: { x: 762, y: 234, w: 85, h: 79 },
    br: { x: 882, y: 234, w: 86, h: 79 },
    label: { x: 23, y: 421, w: 295, h: 65 },
    content: { x: 339, y: 422, w: 662, h: 61 },
    divider: { x: 24, y: 502, w: 977, h: 11 },
  },
  titleBtnSheet: {
    path: 'assets/title-btn-sheet.png',
    start: { x: 20, y: 146, w: 351, h: 144 },
    settings: { x: 382, y: 148, w: 296, h: 139 },
    quit: { x: 692, y: 148, w: 311, h: 139 },
    startDown: { x: 20, y: 307, w: 351, h: 143 },
    settingsDown: { x: 382, y: 310, w: 296, h: 138 },
    quitDown: { x: 692, y: 310, w: 311, h: 138 },
    startOff: { x: 20, y: 468, w: 350, h: 146 },
    settingsOff: { x: 382, y: 472, w: 296, h: 139 },
    quitOff: { x: 692, y: 472, w: 311, h: 139 },
  },
  /** 棋盘边框分件：四边、四角、内侧发光条。真透明，按源矩形裁切。 */
  boardFrameSheet: {
    path: 'assets/board-frame-sheet.png',
    tl: { x: 23, y: 35, w: 187, h: 179 },
    tr: { x: 814, y: 35, w: 186, h: 179 },
    top: { x: 252, y: 74, w: 520, h: 74 },
    left: { x: 124, y: 177, w: 67, h: 328 },
    right: { x: 831, y: 177, w: 67, h: 328 },
    glow: { x: 266, y: 328, w: 492, h: 25 },
    bl: { x: 23, y: 468, w: 187, h: 182 },
    br: { x: 814, y: 468, w: 186, h: 182 },
    bottom: { x: 252, y: 535, w: 520, h: 73 },
  },
  /** 棋盘格子：空白、高亮、占用、技能、升级、底纹、横竖网格线。真透明。 */
  boardCellSheet: {
    path: 'assets/board-cell-sheet.png',
    empty: { x: 39, y: 38, w: 173, h: 176 },
    highlight: { x: 234, y: 38, w: 173, h: 176 },
    occupied: { x: 426, y: 38, w: 173, h: 176 },
    skill: { x: 618, y: 38, w: 174, h: 176 },
    upgrade: { x: 811, y: 38, w: 173, h: 176 },
    texture: { x: 63, y: 292, w: 181, h: 179 },
    lineH: { x: 335, y: 364, w: 223, h: 28 },
    lineV: { x: 656, y: 287, w: 29, h: 186 },
  },
  ball: 'assets/ball.jpg',
  ballSplit: 'assets/ball-split.jpg',
  /** 弹珠、瞄准线、残影、爆点、反弹环。真透明，按源矩形裁切。红球与绿球暂不使用。 */
  ballFxSheet: {
    path: 'assets/ball-fx-sheet.png',
    normal: { x: 42, y: 10, w: 229, h: 228 },
    clone: { x: 507, y: 6, w: 237, h: 254 },
    aimLong: { x: 74, y: 248, w: 275, h: 68 },
    aimLongDots: { x: 74, y: 248, w: 214, h: 68 },
    aimLongHead: { x: 292, y: 248, w: 57, h: 68 },
    aimShort: { x: 409, y: 247, w: 555, h: 72 },
    trail1: { x: 40, y: 375, w: 183, h: 73 },
    trail2: { x: 236, y: 375, w: 191, h: 77 },
    trail3: { x: 429, y: 358, w: 215, h: 107 },
    burst: { x: 661, y: 338, w: 160, h: 142 },
    ring: { x: 820, y: 359, w: 174, h: 104 },
  },
  /** 发射阶段 UI：发射、倍速、波次、血条、预览框、暂停。真透明。 */
  launchUiSheet: {
    path: 'assets/launch-ui-sheet.png',
    fire: { x: 28, y: 10, w: 301, h: 281 },
    fireDown: { x: 360, y: 10, w: 300, h: 281 },
    fireOff: { x: 690, y: 10, w: 301, h: 281 },
    speed1: { x: 19, y: 320, w: 163, h: 106 },
    speed2: { x: 203, y: 320, w: 162, h: 106 },
    wave: { x: 389, y: 302, w: 440, h: 136 },
    pause: { x: 869, y: 315, w: 126, h: 118 },
    selfHp: { x: 24, y: 453, w: 623, h: 106 },
    enemyHp: { x: 24, y: 563, w: 623, h: 107 },
    preview: { x: 700, y: 458, w: 295, h: 199 },
  },
  /** 三选一弹窗底板、边框、四角与暗化遮罩。真透明，按源矩形裁切。 */
  rogueBodySheet: {
    path: 'assets/rogue-body-sheet.png',
    plate: { x: 19, y: 29, w: 471, h: 293 },
    mask: { x: 19, y: 357, w: 471, h: 300 },
    tl: { x: 521, y: 22, w: 100, h: 95 },
    tr: { x: 904, y: 22, w: 103, h: 96 },
    top: { x: 534, y: 136, w: 454, h: 39 },
    left: { x: 529, y: 202, w: 41, h: 265 },
    right: { x: 953, y: 202, w: 40, h: 264 },
    bottom: { x: 534, y: 491, w: 456, h: 40 },
    bl: { x: 521, y: 555, w: 103, h: 98 },
    br: { x: 900, y: 555, w: 103, h: 98 },
  },
  /** 三选一标题栏。标题文字由页面文本叠加。 */
  rogueTitleSheet: {
    path: 'assets/rogue-title-sheet.png',
    plate: { x: 54, y: 18, w: 917, h: 117 },
    frame: { x: 52, y: 142, w: 921, h: 146 },
    icon: { x: 782, y: 298, w: 146, h: 139 },
    wingL: { x: 105, y: 309, w: 178, h: 110 },
    diamond: { x: 348, y: 307, w: 116, h: 121 },
    wingR: { x: 525, y: 309, w: 181, h: 110 },
    hiTop: { x: 88, y: 450, w: 849, h: 14 },
    hiBot: { x: 88, y: 482, w: 849, h: 12 },
  },
  /** 挡板详情弹窗：底板、边框、标题、预览、标签、星级、分行、按钮与图标。真透明。 */
  pieceDetailSheet: {
    path: 'assets/piece-detail-sheet.png',
    plate: { x: 29, y: 22, w: 465, h: 229 },
    frame: { x: 519, y: 2, w: 475, h: 257 },
    title: { x: 21, y: 258, w: 408, h: 77 },
    info: { x: 536, y: 280, w: 467, h: 230 },
    preview: { x: 26, y: 342, w: 226, h: 183 },
    type: { x: 283, y: 367, w: 226, h: 59 },
    stars: { x: 274, y: 445, w: 247, h: 59 },
    closeBtn: { x: 588, y: 533, w: 76, h: 70 },
    upgrade: { x: 53, y: 536, w: 241, h: 64 },
    take: { x: 322, y: 536, w: 234, h: 63 },
    iconTake: { x: 878, y: 539, w: 54, h: 51 },
    iconUpgrade: { x: 791, y: 541, w: 45, h: 50 },
    iconClose: { x: 705, y: 546, w: 45, h: 45 },
    upgradeHi: { x: 49, y: 607, w: 248, h: 69 },
    upgradeOff: { x: 322, y: 612, w: 234, h: 61 },
  },
  /** 三选一奖励卡片。 */
  rogueCardSheet: {
    path: 'assets/rogue-card-sheet.png',
    frame: { x: 518, y: 23, w: 471, h: 243 },
    bg: { x: 36, y: 44, w: 446, h: 213 },
    title: { x: 288, y: 293, w: 662, h: 64 },
    icon: { x: 53, y: 315, w: 201, h: 200 },
    desc: { x: 289, y: 369, w: 656, h: 101 },
    action: { x: 288, y: 481, w: 662, h: 69 },
    shadow: { x: 380, y: 587, w: 310, h: 71 },
    cornerTL: { x: 735, y: 573, w: 35, h: 35 },
    cornerTR: { x: 807, y: 573, w: 36, h: 35 },
    cornerBL: { x: 735, y: 624, w: 35, h: 35 },
    cornerBR: { x: 807, y: 624, w: 36, h: 35 },
    divider: { x: 41, y: 614, w: 306, h: 14 },
    select: { x: 906, y: 591, w: 60, h: 55 },
  },
  baffle: {
    warrior: 'assets/baffle-warrior.jpg',
    archer: 'assets/baffle-archer.jpg',
    spear: 'assets/baffle-spear.jpg',
    mage: 'assets/baffle-mage.jpg',
    knight: 'assets/baffle-knight.jpg',
    golem: 'assets/baffle-golem.jpg',
    blademaster: 'assets/baffle-blademaster.jpg',
    whirlwind: 'assets/baffle-whirlwind.jpg',
    leapstrike: 'assets/baffle-leapstrike.jpg',
    hastepad: 'assets/baffle-hastepad.jpg',
    slime_goo: 'assets/baffle-slime-goo.jpg',
    spring: 'assets/baffle-spring.jpg',
    chrono: 'assets/baffle-chrono.jpg',
    prism: 'assets/baffle-prism.jpg',
    echo: 'assets/baffle-echo.jpg',
    blade_atk: 'assets/baffle-blade-atk.jpg',
    blade_hp: 'assets/baffle-blade-hp.jpg',
    blade_lifesteal: 'assets/baffle-blade-lifesteal.jpg',
    blade_dodge: 'assets/baffle-blade-dodge.jpg',
    blade_crit: 'assets/baffle-blade-crit.jpg',
    bladestorm: 'assets/baffle-whirlwind.jpg',
  },
  unit: {
    warrior: 'assets/unit-warrior.jpg',
    archer: 'assets/unit-archer.jpg',
    spear: 'assets/unit-spear.jpg',
    mage: 'assets/unit-mage.jpg',
    knight: 'assets/unit-knight.jpg',
    golem: 'assets/unit-golem.jpg',
    blademaster: 'assets/unit-blademaster-sheet.png',
    lich: 'assets/unit-lich-sheet.png',
    skeleton: 'assets/unit-skeleton-sheet.png',
    bigskeleton: 'assets/unit-bigskeleton-sheet.png',
    bonedragon: 'assets/unit-bonedragon1-sheet.png',
    bonedragon2: 'assets/unit-bonedragon2-sheet.png',
    bonedragon3: 'assets/unit-bonedragon3-sheet.png',
    bonedragon4: 'assets/unit-bonedragon4-sheet.png',
  },
  /**
   * 巫妖序列帧（4 行×8 列，2048×1024，格 256，透明底，朝右）：上→下
   * 走 / 攻击 / 施法 / 倒地
   */
  lichSheet: {
    path: 'assets/unit-lich-sheet.png',
    cols: 8,
    rows: 4,
    crop: 'row',
    walk: 0,
    attack: 1,
    cast: 2,
    death: 3,
  },
  /**
   * 巫妖召唤的骷髅兵（3 行×8 列，2048×768，格 256，透明底，朝右）：上→下
   * 走 / 攻击 / 倒地。怪物骷髅仍用 enemy-sheet-b
   */
  allySkeletonSheet: {
    path: 'assets/unit-skeleton-sheet.png',
    cols: 8,
    rows: 3,
    crop: 'row',
    walk: 0,
    attack: 1,
    death: 2,
  },
  /**
   * 死亡改装的大骷髅（3 行×8 列，2048×768，格 256，透明底，朝右）：上→下
   * 走 / 攻击 / 倒地
   */
  bigSkeletonSheet: {
    path: 'assets/unit-bigskeleton-sheet.png',
    cols: 8,
    rows: 3,
    crop: 'row',
    walk: 0,
    attack: 1,
    death: 2,
  },
  /**
   * 骨龙四阶段（各 3 行×8 列，2048×768，格 256，透明底，朝右）：上→下
   * 走 / 攻击 / 倒地。1 无刺，2 背刺，3 尾刺，4 骨翼
   */
  boneDragonSheets: [
    { unitId: 'bonedragon', path: 'assets/unit-bonedragon1-sheet.png', cols: 8, rows: 3, crop: 'row', walk: 0, attack: 1, death: 2 },
    { unitId: 'bonedragon2', path: 'assets/unit-bonedragon2-sheet.png', cols: 8, rows: 3, crop: 'row', walk: 0, attack: 1, death: 2 },
    { unitId: 'bonedragon3', path: 'assets/unit-bonedragon3-sheet.png', cols: 8, rows: 3, crop: 'row', walk: 0, attack: 1, death: 2 },
    { unitId: 'bonedragon4', path: 'assets/unit-bonedragon4-sheet.png', cols: 8, rows: 3, crop: 'row', walk: 0, attack: 1, death: 2 },
  ],
  /**
   * 尸爆术（2 行×8 列，2048×512，格 256，透明底）
   * 第 1 行前 4 帧循环：魂火标记。后 4 格空
   * 第 2 行 8 帧单次：爆炸
   */
  corpseFxSheet: {
    path: 'assets/fx-corpse-sheet.png',
    cols: 8,
    rows: 2,
    cell: 256,
    buff: 0,
    buffFrames: 4,
    boom: 1,
    boomFrames: 8,
  },
  /**
   * 骷髅兵剑光（1 行×4 列，1024×256，格 256，透明底）
   * 对齐攻击第 4–7 帧
   */
  skelSlashSheet: {
    path: 'assets/fx-skel-slash-sheet.png',
    cols: 4,
    rows: 1,
    cell: 256,
  },
  /**
   * 巫妖发球（3 行×4 列，1024×768，格 256，透明底，朝右）
   * 出手 / 飞行 / 命中。飞行球心固定在格内
   */
  lichOrbSheet: {
    path: 'assets/fx-lich-orb-sheet.png',
    cols: 4,
    rows: 3,
    cell: 256,
    cast: 0,
    flight: 1,
    hit: 2,
  },
  /** 法师序列帧（4 行×8 列，2048×1024，格 256，朝右）：移动 / 普攻 / 引导 / 倒地 */
  mageSheet: {
    path: 'assets/unit-mage-sheet.png',
    cols: 8,
    rows: 4,
    crop: 'row',
    walk: 0,
    attack: 1,
    channel: 2,
    death: 3,
  },
  /**
   * 奇美拉本体（5 行×8 列，1536×960，格 192，朝右，真透明）。
   * 待机 6、走路 8、普攻 8、受击 4、击倒 8。行右侧空格跳过。脚底 (96,158)。
   */
  chimeraSheet: {
    path: 'assets/unit-chimera-sheet.png',
    cell: 192,
    footX: 96,
    footY: 158,
    cols: 8,
    rows: 5,
    idle: 0,
    idleFrames: 6,
    walk: 1,
    walkFrames: 8,
    attack: 2,
    attackFrames: 8,
    hit: 3,
    hitFrames: 4,
    hitFrame: 4,
    down: 4,
    downFrames: 8,
  },
  /**
   * 奇美拉嵌合分层（3072×3840，每块 8×5 格 192，动作行与本体一致）。
   * 区块从左到右、从上到下：躯干/原头，原手/鸟翼，镰臂/狼首，熊胸/背刺。
   * 不走绿幕抠图，按固定格叠到同一脚底。
   */
  chimeraParts: {
    path: 'assets/unit-chimera-parts.png',
    cell: 192,
    blockCols: 8,
    blockRows: 5,
  },
  /** 剑圣序列帧（4 行×8 列，2048×1152，格 256×288，朝右）：行走/攻击/旋风斩/跳斩 */
  blademasterSheet: {
    path: 'assets/unit-blademaster-sheet.png',
    cols: 8,
    rows: 4,
    walk: 0,
    attack: 1,
    whirlwind: 2,
    leap: 3,
  },
  /**
   * 敌人序列帧（4 行×8 列，2048×1152，格 256×288，透明底，朝左）：上→下
   * 哥布林 走/攻、紫皮锤兵 走/攻；每行独立裁切
   */
  enemySheet: {
    path: 'assets/enemy-sheet.png',
    cols: 8,
    rows: 4,
    crop: 'row',
    byId: {
      grunt: { walk: 0, attack: 1 },
      brute: { walk: 2, attack: 3 },
      elite: { walk: 2, attack: 3 },
    },
  },
  /**
   * 敌人表 B（6 行×8 列，1792×1344，格 224，透明底，朝左）：上→下
   * 骷髅兵 走/攻/消散，小鱼人 走/攻/消散；每行独立裁切
   */
  enemySheetB: {
    path: 'assets/enemy-sheet-b.png',
    cols: 8,
    rows: 6,
    crop: 'row',
    byId: {
      skeleton: { walk: 0, attack: 1, death: 2 },
      fishman: { walk: 3, attack: 4, death: 5 },
    },
  },
  /**
   * Boss 序列帧（6 行×8 列，1792×1344，格 224，透明底）：上→下
   * 美杜莎 走/攻、史莱姆之王 走/攻、火龙 走/攻；表朝左
   * 每角色两行一组裁切（crop:pair）
   */
  bossSheet: {
    path: 'assets/boss-sheet.png',
    cols: 8,
    rows: 6,
    crop: 'pair',
    byId: {
      medusa: { walk: 0, attack: 1 },
      slimeking: { walk: 2, attack: 3 },
      firedragon: { walk: 4, attack: 5 },
    },
  },
  /** 法师特效（4 行×8 列，2048×1024，格 256）：火球 / 冰环 / 蒸发 / 灼烧+冰缓 */
  mageFxSheet: 'assets/mage-fx-sheet.png',
  /**
   * 死亡序列帧（6 行×8 列，1792×1344，格 224，透明底）：上→下
   * 剑圣 / 哥布林 / 紫皮锤兵 / 美杜莎 / 史莱姆之王 / 火龙
   * 每行独立裁切（crop:row）
   * 骷髅/小鱼死亡在 enemy-sheet-b，见 byId 对象配置
   */
  deathSheet: {
    path: 'assets/death-sheet.png',
    cols: 8,
    rows: 6,
    crop: 'row',
    byId: {
      blademaster: 0,
      grunt: 1,
      brute: 2,
      elite: 2,
      medusa: 3,
      slimeking: 4,
      firedragon: 5,
      skeleton: { row: 2, path: 'assets/enemy-sheet-b.png', cols: 8, rows: 6, crop: 'row' },
      fishman: { row: 5, path: 'assets/enemy-sheet-b.png', cols: 8, rows: 6, crop: 'row' },
    },
  },
  enemy: {
    grunt: 'assets/enemy-sheet.png',
    brute: 'assets/enemy-sheet.png',
    elite: 'assets/enemy-sheet.png',
    skeleton: 'assets/enemy-sheet-b.png',
    fishman: 'assets/enemy-sheet-b.png',
    medusa: 'assets/boss-sheet.png',
    slimeking: 'assets/boss-sheet.png',
    firedragon: 'assets/boss-sheet.png',
  },
};

const cache = new Map();

/** 切格手动覆盖（文件名 → 配置）；由 preload / 工具页写入 */
export const SHEET_CROP_OVERRIDES_PATH = 'assets/sheet-crop-overrides.json';
let sheetCropOverrides = {};
let sheetCropOverridesVersion = 0;

/** 从 img.src 或路径取出覆盖用的文件名键 */
export function sheetFileKey(srcOrPath) {
  if (!srcOrPath) return '';
  const raw = String(srcOrPath).split('?')[0];
  const parts = raw.replace(/\\/g, '/').split('/');
  return parts[parts.length - 1] || '';
}

export function getSheetCropOverrides() {
  return sheetCropOverrides;
}

export function setSheetCropOverrides(obj, { bump = true } = {}) {
  sheetCropOverrides = obj && typeof obj === 'object' ? obj : {};
  if (bump) sheetCropOverridesVersion += 1;
  return sheetCropOverrides;
}

export function getSheetCropOverridesVersion() {
  return sheetCropOverridesVersion;
}

async function loadSheetCropOverrides() {
  try {
    const res = await fetch(`${SHEET_CROP_OVERRIDES_PATH}?v=${Date.now()}`);
    if (!res.ok) {
      setSheetCropOverrides({}, { bump: false });
      return sheetCropOverrides;
    }
    const data = await res.json();
    setSheetCropOverrides(data && typeof data === 'object' ? data : {}, { bump: true });
  } catch {
    setSheetCropOverrides({}, { bump: false });
  }
  return sheetCropOverrides;
}

function loadOne(src) {
  if (cache.has(src)) return cache.get(src);
  const p = new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = `${src}?v=factionUi4`;
  });
  cache.set(src, p);
  return p;
}

export async function preloadAssets() {
  await loadSheetCropOverrides();
  const list = [
    ASSET_PATHS.arenaBg,
    ASSET_PATHS.titleBg,
    ASSET_PATHS.factionBg,
    ASSET_PATHS.factionCardSheet.path,
    ASSET_PATHS.pieceDetailDescSheet.path,
    ASSET_PATHS.titleBtnSheet.path,
    ASSET_PATHS.boardFrameSheet.path,
    ASSET_PATHS.boardCellSheet.path,
    ASSET_PATHS.ball,
    ASSET_PATHS.ballSplit,
    ASSET_PATHS.ballFxSheet.path,
    ASSET_PATHS.launchUiSheet.path,
    ASSET_PATHS.rogueBodySheet.path,
    ASSET_PATHS.rogueTitleSheet.path,
    ASSET_PATHS.rogueCardSheet.path,
    ASSET_PATHS.pieceDetailSheet.path,
    ASSET_PATHS.blademasterSheet.path,
    ASSET_PATHS.enemySheet.path,
    ASSET_PATHS.enemySheetB.path,
    ASSET_PATHS.bossSheet.path,
    ASSET_PATHS.deathSheet.path,
    ASSET_PATHS.mageFxSheet,
    ASSET_PATHS.mageSheet.path,
    ASSET_PATHS.chimeraSheet.path,
    ASSET_PATHS.chimeraParts.path,
    ASSET_PATHS.lichSheet.path,
    ASSET_PATHS.allySkeletonSheet.path,
    ASSET_PATHS.bigSkeletonSheet.path,
    ASSET_PATHS.corpseFxSheet.path,
    ASSET_PATHS.skelSlashSheet.path,
    ASSET_PATHS.lichOrbSheet.path,
  ];
  Object.values(ASSET_PATHS.baffle).forEach((p) => list.push(p));
  Object.values(ASSET_PATHS.unit).forEach((p) => list.push(p));
  Object.values(ASSET_PATHS.enemy).forEach((p) => list.push(p));
  const uniq = [...new Set(list)];
  const results = await Promise.all(uniq.map(loadOne));
  const map = {};
  uniq.forEach((src, i) => {
    map[src] = results[i];
  });
  return map;
}

/** 把覆盖帧/列缝应用到已算好的 prep */
function applySheetCropOverride(prep, img) {
  const key = sheetFileKey(typeof img?.src === 'string' ? img.src : '');
  const ov = key ? sheetCropOverrides[key] : null;
  if (!ov) return prep;
  if (Array.isArray(ov.rowCuts) && ov.rowCuts.length) {
    prep.rowCuts = ov.rowCuts.map((row) => (Array.isArray(row) ? row.slice() : row));
  }
  if (Array.isArray(ov.frames) && ov.frames.length) {
    for (let i = 0; i < prep.frames.length && i < ov.frames.length; i++) {
      const f = ov.frames[i];
      if (!f || typeof f !== 'object') continue;
      const base = prep.frames[i];
      const sw = f.sw != null ? f.sw : base.sw;
      const sh = f.sh != null ? f.sh : base.sh;
      prep.frames[i] = {
        sx: f.sx != null ? f.sx : base.sx,
        sy: f.sy != null ? f.sy : base.sy,
        sw,
        sh,
        bodySw: f.bodySw != null ? f.bodySw : sw,
        bodySh: f.bodySh != null ? f.bodySh : sh,
        padBottom: f.padBottom != null ? f.padBottom : (base.padBottom || 0),
      };
    }
  }
  return prep;
}

/**
 * 序列帧网格：
 * - 1024×576 → 4 行×8 列（小怪 / 剑圣旧表）
 * - 1024×768 → 6 行×8 列（Boss / 死亡表）
 * 切帧：名义网格只作引导，列缝找低密度点，每格按真实不透明包围盒裁切。
 * crop: sheet=全表统一脚底带；pair=每角色两行统一；row=每帧独立大小（死亡）
 */
function sheetGridMeta(img) {
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  const src = typeof img.src === 'string' ? img.src : '';
  // 同尺寸多表：靠路径区分裁切策略
  if (src.includes('death-sheet')) {
    return {
      cols: ASSET_PATHS.deathSheet.cols,
      rows: ASSET_PATHS.deathSheet.rows,
      crop: ASSET_PATHS.deathSheet.crop || 'row',
    };
  }
  if (src.includes('enemy-sheet.png')) {
    return {
      cols: ASSET_PATHS.enemySheet.cols,
      rows: ASSET_PATHS.enemySheet.rows,
      crop: ASSET_PATHS.enemySheet.crop || 'row',
    };
  }
  if (src.includes('enemy-sheet-b')) {
    return {
      cols: ASSET_PATHS.enemySheetB.cols,
      rows: ASSET_PATHS.enemySheetB.rows,
      crop: ASSET_PATHS.enemySheetB.crop || 'row',
    };
  }
  if (src.includes('unit-blademaster-sheet')) {
    return {
      cols: ASSET_PATHS.blademasterSheet.cols,
      rows: ASSET_PATHS.blademasterSheet.rows,
      crop: 'sheet',
    };
  }
  if (src.includes('fx-corpse-sheet')) {
    return { cols: 8, rows: 2, crop: 'row' };
  }
  if (src.includes('fx-skel-slash-sheet')) {
    return { cols: 4, rows: 1, crop: 'row' };
  }
  if (src.includes('fx-lich-orb-sheet')) {
    return { cols: 4, rows: 3, crop: 'row' };
  }
  if (src.includes('unit-bonedragon')) {
    const sheet = (ASSET_PATHS.boneDragonSheets || [])[0];
    return {
      cols: sheet?.cols || 8,
      rows: sheet?.rows || 3,
      crop: sheet?.crop || 'row',
    };
  }
  if (src.includes('unit-bigskeleton-sheet')) {
    return {
      cols: ASSET_PATHS.bigSkeletonSheet.cols,
      rows: ASSET_PATHS.bigSkeletonSheet.rows,
      crop: ASSET_PATHS.bigSkeletonSheet.crop || 'row',
    };
  }
  if (src.includes('unit-skeleton-sheet')) {
    return {
      cols: ASSET_PATHS.allySkeletonSheet.cols,
      rows: ASSET_PATHS.allySkeletonSheet.rows,
      crop: ASSET_PATHS.allySkeletonSheet.crop || 'row',
    };
  }
  if (src.includes('unit-lich-sheet')) {
    return {
      cols: ASSET_PATHS.lichSheet.cols,
      rows: ASSET_PATHS.lichSheet.rows,
      crop: ASSET_PATHS.lichSheet.crop || 'row',
    };
  }
  if (src.includes('unit-mage-sheet')) {
    return {
      cols: ASSET_PATHS.mageSheet.cols,
      rows: ASSET_PATHS.mageSheet.rows,
      crop: ASSET_PATHS.mageSheet.crop || 'row',
    };
  }
  if (src.includes('boss-sheet')) {
    return {
      cols: ASSET_PATHS.bossSheet.cols,
      rows: ASSET_PATHS.bossSheet.rows,
      crop: ASSET_PATHS.bossSheet.crop || 'pair',
    };
  }
  if (w === 1024 && h === 768) return { cols: 8, rows: 6, crop: 'pair' };
  if (w === 1024 && h === 576) return { cols: 8, rows: 4, crop: 'sheet' };
  return {
    cols: ASSET_PATHS.blademasterSheet.cols,
    rows: ASSET_PATHS.blademasterSheet.rows,
    crop: 'sheet',
  };
}

export function getImage(map, src) {
  return map?.[src] || null;
}

const preparedCache = new WeakMap();

function colorDist(r, g, b, kr, kg, kb) {
  const dr = r - kr;
  const dg = g - kg;
  const db = b - kb;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

/** 绿幕底（保留剑气青蓝：高 G+高 B 不抠） */
function isGreenScreen(r, g, b) {
  if (g > 90 && g >= r + 55 && g >= b + 55) return true;
  if (g > 180 && r < 90 && b < 90) return true;
  return false;
}

/** 品红 / 浅粉 / 亮粉 / 红粉底判定 */
function isPinkish(r, g, b) {
  // 经典品红 #FF00FF / #E21D7A 一带
  if (r > 170 && b > 170 && g < 150) return true;
  if (r > 200 && g < 100 && b > 200) return true;
  if (r > 200 && g < 80 && b > 100 && b < 180) return true; // 偏红粉底
  // 浅粉 / 亮粉方块
  if (r > 210 && b > 180 && g > 120 && g < 210 && r >= g + 20 && b >= g) return true;
  if (r > 230 && g > 140 && g < 220 && b > 190 && (r + b) / 2 > g + 25) return true;
  // 高饱和粉：R、B 都明显高于 G
  if (r > 180 && b > 140 && g < 160 && r - g > 40 && b - g > 20) return true;
  return false;
}

/**
 * 抠底 + 裁出主体包围盒，得到透明 PNG canvas
 */
function prepareSprite(img) {
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext('2d');
  c.drawImage(img, 0, 0);
  const data = c.getImageData(0, 0, w, h);
  const d = data.data;

  // 四角采样主色，扩大抠除
  const corners = [
    0,
    (w - 1) * 4,
    (h - 1) * w * 4,
    ((h - 1) * w + (w - 1)) * 4,
  ];
  const keys = corners.map((i) => [d[i], d[i + 1], d[i + 2]]);

  for (let i = 0; i < d.length; i += 4) {
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    let kill = isPinkish(r, g, b);
    if (!kill) {
      for (const [kr, kg, kb] of keys) {
        if (colorDist(r, g, b, kr, kg, kb) < 55 && isPinkish(kr, kg, kb)) {
          kill = true;
          break;
        }
        // 接近角点且偏粉
        if (colorDist(r, g, b, kr, kg, kb) < 42 && r > 180 && b > 160 && g < r) {
          kill = true;
          break;
        }
      }
    }
    if (kill) d[i + 3] = 0;
  }

  // 从边缘洪水填充：把连到边的近粉色也清掉
  const alpha = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) alpha[i] = d[i * 4 + 3];
  const stack = [];
  const push = (x, y) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const idx = y * w + x;
    if (alpha[idx] === 0) return;
    const i = idx * 4;
    if (!isPinkish(d[i], d[i + 1], d[i + 2]) && colorDist(d[i], d[i + 1], d[i + 2], keys[0][0], keys[0][1], keys[0][2]) > 48) return;
    alpha[idx] = 0;
    d[i + 3] = 0;
    stack.push(x, y);
  };
  for (let x = 0; x < w; x++) {
    push(x, 0);
    push(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    push(0, y);
    push(w - 1, y);
  }
  while (stack.length) {
    const y = stack.pop();
    const x = stack.pop();
    push(x + 1, y);
    push(x - 1, y);
    push(x, y + 1);
    push(x, y - 1);
  }

  c.putImageData(data, 0, 0);

  // 主体包围盒
  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (d[(y * w + x) * 4 + 3] > 10) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX) {
    return { canvas, sx: 0, sy: 0, sw: w, sh: h };
  }
  // 略扩边
  minX = Math.max(0, minX - 1);
  minY = Math.max(0, minY - 1);
  maxX = Math.min(w - 1, maxX + 1);
  maxY = Math.min(h - 1, maxY + 1);
  return {
    canvas,
    sx: minX,
    sy: minY,
    sw: maxX - minX + 1,
    sh: maxY - minY + 1,
  };
}

function getPrepared(img) {
  let prep = preparedCache.get(img);
  if (!prep) {
    prep = prepareSprite(img);
    preparedCache.set(img, prep);
  }
  return prep;
}

/**
 * 单位/弹珠：抠底后按主体包围盒绘制（contain）
 */
export function drawSprite(ctx, img, dx, dy, dw, dh, ghost = false, fit = 'fill') {
  if (!img) return false;
  const prep = getPrepared(img);
  ctx.save();
  if (ghost) ctx.globalAlpha = 0.35;
  ctx.imageSmoothingEnabled = false;
  let ox = dx;
  let oy = dy;
  let ow = dw;
  let oh = dh;
  if (fit === 'height') {
    const s = dh / Math.max(1, prep.sh);
    ow = prep.sw * s;
    oh = prep.sh * s;
    ox = dx + (dw - ow) / 2;
    oy = dy + (dh - oh);
  }
  ctx.drawImage(prep.canvas, prep.sx, prep.sy, prep.sw, prep.sh, ox, oy, ow, oh);
  ctx.restore();
  return true;
}

/**
 * 挡板：抠底后把主体**拉伸铺满**脚印矩形（cover 拉伸）
 */
/**
 * @param {boolean|number} [ghost=false] true≈0.35；传 0~1 为透明度
 */
export function drawBaffleSprite(ctx, img, dx, dy, dw, dh, ghost = false) {
  if (!img) return false;
  const prep = getPrepared(img);
  ctx.save();
  const alpha = typeof ghost === 'number' ? ghost : (ghost ? 0.35 : 1);
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.imageSmoothingEnabled = false;
  // 直接 stretch 铺满脚印
  ctx.drawImage(prep.canvas, prep.sx, prep.sy, prep.sw, prep.sh, dx, dy, dw, dh);
  ctx.restore();
  return true;
}

const greenSheetCache = new WeakMap();

/**
 * 绿幕序列帧表：抠绿 + 每格主体包围盒（避免透明边导致角色看起来偏小）
 * @param {{cols:number,rows:number,crop?:string}|null} [gridOverride]
 */
export function getGreenSheet(img, gridOverride = null) {
  if (!img) return null;
  const meta = gridOverride || sheetGridMeta(img);
  const cacheKey = `${meta.cols}x${meta.rows}:${meta.crop || 'sheet'}:body1:ov${sheetCropOverridesVersion}`;
  let byKey = greenSheetCache.get(img);
  if (!byKey) {
    byKey = new Map();
    greenSheetCache.set(img, byKey);
  }
  let prep = byKey.get(cacheKey);
  if (prep) return prep;
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext('2d');
  c.drawImage(img, 0, 0);
  const data = c.getImageData(0, 0, w, h);
  const d = data.data;
  for (let i = 0; i < d.length; i += 4) {
    if (isGreenScreen(d[i], d[i + 1], d[i + 2])) d[i + 3] = 0;
  }
  c.putImageData(data, 0, 0);
  const cols = meta.cols;
  const rows = meta.rows;
  const cropMode = meta.crop || 'sheet';
  const fw = w / cols;
  const fh = h / rows;

  /** 矩形内不透明包围盒（外扩 1px） */
  function opaqueIn(x0, x1, y0, y1) {
    let minX = x1;
    let minY = y1;
    let maxX = x0 - 1;
    let maxY = y0 - 1;
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        if (d[(y * w + x) * 4 + 3] > 12) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX < minX) return null;
    const sx = Math.max(0, minX - 1);
    const sy = Math.max(0, minY - 1);
    const ex = Math.min(w - 1, maxX + 1);
    const ey = Math.min(h - 1, maxY + 1);
    return { sx, sy, sw: ex - sx + 1, sh: ey - sy + 1 };
  }

  /**
   * 按内容切帧：行带按 rows 均分；列在名义缝附近找低密度切点，
   * 每格再用真实包围盒（避免统一固定格、喷火连片错切）。
   */
  /** @type {{cuts:number[], boxes:({sx:number,sy:number,sw:number,sh:number}|null)[], y0:number, y1:number}[]} */
  const staged = [];
  /** @type {(number|null)[]} */
  const rowContentTop = new Array(rows).fill(null);
  /** @type {(number|null)[]} */
  const rowContentFeet = new Array(rows).fill(null);

  for (let row = 0; row < rows; row++) {
    const y0 = Math.floor(row * fh);
    const y1 = Math.floor((row + 1) * fh);
    const dens = new Float64Array(w);
    for (let x = 0; x < w; x++) {
      let n = 0;
      for (let y = y0; y < y1; y++) {
        if (d[(y * w + x) * 4 + 3] > 12) n += 1;
      }
      dens[x] = n;
    }

    const cuts = [0];
    for (let c = 1; c < cols; c++) {
      const ideal = Math.round(c * fw);
      const prev = cuts[cuts.length - 1];
      const remain = cols - c;
      const lo = Math.max(prev + 6, ideal - Math.floor(fw * 0.38));
      const hi = Math.min(w - remain * 6, ideal + Math.floor(fw * 0.38));
      let best = Math.max(lo, Math.min(hi, ideal));
      let bestScore = Infinity;
      for (let x = lo; x <= hi; x++) {
        // 纯绿缝（dens≈0）优先，再贴近名义边界
        const score = dens[x] * 8 + Math.abs(x - ideal) * 0.02;
        if (score < bestScore) {
          bestScore = score;
          best = x;
        }
      }
      cuts.push(best);
    }
    cuts.push(w);

    /** @type {({sx:number,sy:number,sw:number,sh:number}|null)[]} */
    const boxes = [];
    let top = y1;
    let feet = y0;
    for (let c = 0; c < cols; c++) {
      const x0 = cuts[c];
      const x1 = Math.max(x0 + 1, cuts[c + 1]);
      const box = opaqueIn(x0, x1, y0, y1);
      boxes.push(box);
      if (box) {
        if (box.sy < top) top = box.sy;
        if (box.sy + box.sh > feet) feet = box.sy + box.sh;
      }
    }
    if (feet > top) {
      rowContentTop[row] = top - y0;
      rowContentFeet[row] = feet - y0;
    }
    staged.push({ cuts, boxes, y0, y1 });
  }

  /** @type {number[]} */
  const unifyTopRel = new Array(rows);
  /** @type {number[]} */
  const unifyFeetRel = new Array(rows);
  const cellH = Math.max(1, Math.floor(fh));
  if (cropMode === 'pair') {
    for (let pair = 0; pair < rows; pair += 2) {
      let top = cellH;
      let feet = 0;
      for (let r = pair; r < Math.min(rows, pair + 2); r++) {
        if (rowContentTop[r] != null && rowContentTop[r] < top) top = rowContentTop[r];
        if (rowContentFeet[r] != null && rowContentFeet[r] > feet) feet = rowContentFeet[r];
      }
      if (top >= cellH) top = 0;
      if (feet <= top) feet = cellH - 1;
      top = Math.max(0, top - 1);
      feet = Math.min(cellH - 1, feet + 1);
      for (let r = pair; r < Math.min(rows, pair + 2); r++) {
        unifyTopRel[r] = top;
        unifyFeetRel[r] = feet;
      }
    }
  } else if (cropMode === 'sheet') {
    let top = cellH;
    let feet = 0;
    for (let r = 0; r < rows; r++) {
      if (rowContentTop[r] != null && rowContentTop[r] < top) top = rowContentTop[r];
      if (rowContentFeet[r] != null && rowContentFeet[r] > feet) feet = rowContentFeet[r];
    }
    if (top >= cellH) top = 0;
    if (feet <= top) feet = cellH - 1;
    top = Math.max(0, top - 1);
    feet = Math.min(cellH - 1, feet + 1);
    for (let r = 0; r < rows; r++) {
      unifyTopRel[r] = top;
      unifyFeetRel[r] = feet;
    }
  }

  /** @type {{sx:number,sy:number,sw:number,sh:number,bodySw:number,bodySh:number}[]} */
  const frames = [];
  for (let row = 0; row < rows; row++) {
    const pack = staged[row];
    const y0 = pack.y0;
    const y1 = pack.y1;
    for (let c = 0; c < cols; c++) {
      const src = pack.boxes[c];
      const x0 = pack.cuts[c];
      const x1 = Math.max(x0 + 1, pack.cuts[c + 1]);
      if (cropMode === 'row') {
        // 死亡表：每帧独立真实大小
        if (src) {
          frames.push({ ...src, bodySw: src.sw, bodySh: src.sh, padBottom: 0 });
        } else {
          const sw = x1 - x0;
          const sh = Math.max(1, y1 - y0);
          frames.push({ sx: x0, sy: y0, sw, sh, bodySw: sw, bodySh: sh, padBottom: 0 });
        }
        continue;
      }
      // pair/sheet：纵向统一脚底带（sh 含透明），bodySh 是这帧真实身高
      // padBottom：身体脚底到带子底边的空隙，用来把行走脚底踩实、攻击下摆仍可探出
      const bandTop = y0 + unifyTopRel[row];
      const bandFeet = y0 + unifyFeetRel[row];
      const sh = Math.max(1, bandFeet - bandTop + 1);
      if (src) {
        const opaqueBottom = src.sy + src.sh - 1;
        frames.push({
          sx: src.sx,
          sy: bandTop,
          sw: src.sw,
          sh,
          bodySw: src.sw,
          bodySh: src.sh,
          padBottom: Math.max(0, bandFeet - opaqueBottom),
        });
      } else {
        const sw = Math.max(1, x1 - x0);
        frames.push({
          sx: x0, sy: bandTop, sw, sh, bodySw: sw, bodySh: sh, padBottom: 0,
        });
      }
    }
  }

  prep = {
    canvas,
    w,
    h,
    cols,
    rows,
    fw,
    fh,
    frames,
    rowCuts: staged.map((s) => s.cuts.slice()),
    crop: cropMode,
  };
  applySheetCropOverride(prep, img);
  byKey.set(cacheKey, prep);
  return prep;
}

/**
 * 画序列帧一格。
 * fitMode:
 * - walk：以行走帧尺度为准（攻击/特效可超出框，身体不突然变胖）
 * - contain：每帧按自身包围盒装进 dw×dh（死亡帧大小变化大时用）
 * - height：行走身体高等于 dh，宽按比例；攻击可高出框。dy 为框顶，身体脚底在 dy+dh
 * flipX 面向左时水平翻转。dx,dy 为左上角；脚底对齐。
 * @param {number} [walkRow=0]
 * @param {{cols:number,rows:number,crop?:string}|null} [gridOverride]
 * @param {'walk'|'contain'|'height'} [fitMode='walk']
 * @param {{sw:number,sh:number}|null} [scaleFrom] 指定缩放参照（死亡用活体行走帧，避免倒地小框被撑满放大）
 */
export function drawSheetFrame(
  ctx,
  sheetImg,
  col,
  row,
  dx,
  dy,
  dw,
  dh,
  flipX = false,
  walkRow = 0,
  gridOverride = null,
  fitMode = 'walk',
  scaleFrom = null,
) {
  const prep = getGreenSheet(sheetImg, gridOverride);
  if (!prep) return false;
  const c = ((col % prep.cols) + prep.cols) % prep.cols;
  const r = Math.max(0, Math.min(prep.rows - 1, row | 0));
  const fr = prep.frames[r * prep.cols + c] || {
    sx: c * prep.fw,
    sy: r * prep.fh,
    sw: prep.fw,
    sh: prep.fh,
  };
  const wr = Math.max(0, Math.min(prep.rows - 1, walkRow | 0));
  const walkRef = prep.frames[wr * prep.cols] || fr;
  const ref = scaleFrom || (fitMode === 'contain' ? fr : walkRef);
  const refBody = Math.max(1, ref.bodySh || ref.sh);
  const s = fitMode === 'height'
    ? dh / refBody
    : Math.min(dw / Math.max(1, ref.sw), dh / Math.max(1, ref.sh));
  const outW = fr.sw * s;
  const outH = fr.sh * s;
  const left = dx + (dw - outW) / 2;
  const refPad = fitMode === 'height' ? (ref.padBottom || 0) : 0;
  const top = dy + dh + refPad * s - outH;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (flipX) {
    ctx.translate(left + outW, top);
    ctx.scale(-1, 1);
    ctx.drawImage(prep.canvas, fr.sx, fr.sy, fr.sw, fr.sh, 0, 0, outW, outH);
  } else {
    ctx.drawImage(prep.canvas, fr.sx, fr.sy, fr.sw, fr.sh, left, top, outW, outH);
  }
  ctx.restore();
  return true;
}

/** 进度 0→1 映射到 0..cols-1 */
export function sheetFrameAt(progress, cols = 8) {
  const t = Math.max(0, Math.min(0.999, progress || 0));
  return Math.floor(t * cols);
}

const iconUrlCache = new WeakMap();

/**
 * 三选一 / DOM 用：抠底后的透明 PNG data URL（无品红底）
 */
export function preparedIconUrl(img) {
  if (!img) return null;
  let url = iconUrlCache.get(img);
  if (url) return url;
  // 8×4 序列帧表：默认图标用第 1 格主体
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if ((iw === 1024 && ih === 576) || (iw === 2048 && ih === 1152) || (iw === 2048 && ih === 1024) || (iw === 2048 && ih === 768)) {
    const sheet = getGreenSheet(img);
    const fr = sheet.frames[0];
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(fr.sw));
    c.height = Math.max(1, Math.round(fr.sh));
    const cctx = c.getContext('2d');
    cctx.drawImage(sheet.canvas, fr.sx, fr.sy, fr.sw, fr.sh, 0, 0, c.width, c.height);
    url = c.toDataURL('image/png');
    iconUrlCache.set(img, url);
    return url;
  }
  const prep = getPrepared(img);
  const c = document.createElement('canvas');
  c.width = Math.max(1, prep.sw);
  c.height = Math.max(1, prep.sh);
  const cctx = c.getContext('2d');
  cctx.drawImage(prep.canvas, prep.sx, prep.sy, prep.sw, prep.sh, 0, 0, prep.sw, prep.sh);
  url = c.toDataURL('image/png');
  iconUrlCache.set(img, url);
  return url;
}
