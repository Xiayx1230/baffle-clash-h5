/**
 * 序列帧切格微调：可视化 getGreenSheet 结果，手拖列缝/包围盒，导出覆盖 JSON。
 */
import {
  ASSET_PATHS,
  SHEET_CROP_OVERRIDES_PATH,
  getGreenSheet,
  getSheetCropOverrides,
  setSheetCropOverrides,
  sheetFileKey,
} from '../js/assets.js';

const LS_KEY = 'baffle-sheet-crop-overrides';

const PRESETS = [
  {
    id: 'death',
    label: '死亡表 death-sheet',
    path: ASSET_PATHS.deathSheet.path,
    cols: ASSET_PATHS.deathSheet.cols,
    rows: ASSET_PATHS.deathSheet.rows,
    crop: ASSET_PATHS.deathSheet.crop || 'row',
  },
  {
    id: 'enemy',
    label: '小怪表 enemy-sheet',
    path: ASSET_PATHS.enemySheet.path,
    cols: ASSET_PATHS.enemySheet.cols,
    rows: ASSET_PATHS.enemySheet.rows,
    crop: 'sheet',
  },
  {
    id: 'enemyB',
    label: '小怪表B enemy-sheet-b',
    path: ASSET_PATHS.enemySheetB.path,
    cols: ASSET_PATHS.enemySheetB.cols,
    rows: ASSET_PATHS.enemySheetB.rows,
    crop: ASSET_PATHS.enemySheetB.crop || 'row',
  },
  {
    id: 'boss',
    label: 'Boss 表 boss-sheet',
    path: ASSET_PATHS.bossSheet.path,
    cols: ASSET_PATHS.bossSheet.cols,
    rows: ASSET_PATHS.bossSheet.rows,
    crop: 'pair',
  },
  {
    id: 'blade',
    label: '剑圣 unit-blademaster-sheet',
    path: ASSET_PATHS.blademasterSheet.path,
    cols: ASSET_PATHS.blademasterSheet.cols,
    rows: ASSET_PATHS.blademasterSheet.rows,
    crop: 'sheet',
  },
];

const $ = (id) => document.getElementById(id);

const state = {
  img: null,
  key: '',
  path: '',
  cols: 8,
  rows: 6,
  crop: 'row',
  /** @type {number[][]|null} */
  rowCuts: null,
  /** @type {{sx:number,sy:number,sw:number,sh:number,bodySw?:number,bodySh?:number}[]|null} */
  frames: null,
  /** auto baseline (no override) for compare */
  autoCuts: null,
  autoFrames: null,
  prepCanvas: null,
  selRow: 0,
  selCol: 0,
  zoom: 1,
  drag: null,
  previewCol: 0,
  lastTick: 0,
};

function status(msg) {
  const el = $('status');
  if (el) el.textContent = msg || '';
}

function gridMeta() {
  return { cols: state.cols, rows: state.rows, crop: state.crop };
}

function loadOverridesBundle() {
  let fromLs = null;
  try {
    fromLs = JSON.parse(localStorage.getItem(LS_KEY) || 'null');
  } catch {
    fromLs = null;
  }
  return fetch(`${SHEET_CROP_OVERRIDES_PATH}?v=${Date.now()}`)
    .then((r) => (r.ok ? r.json() : {}))
    .catch(() => ({}))
    .then((fileObj) => {
      const merged = { ...(fileObj || {}), ...(fromLs || {}) };
      setSheetCropOverrides(merged, { bump: true });
      return merged;
    });
}

function persistLocal() {
  localStorage.setItem(LS_KEY, JSON.stringify(getSheetCropOverrides()));
}

function syncStateToOverride() {
  if (!state.key || !state.frames || !state.rowCuts) return;
  const all = { ...getSheetCropOverrides() };
  all[state.key] = {
    cols: state.cols,
    rows: state.rows,
    crop: state.crop,
    rowCuts: state.rowCuts.map((r) => r.slice()),
    frames: state.frames.map((f) => ({
      sx: f.sx,
      sy: f.sy,
      sw: f.sw,
      sh: f.sh,
      bodySw: f.bodySw ?? f.sw,
      bodySh: f.bodySh ?? f.sh,
    })),
  };
  setSheetCropOverrides(all, { bump: true });
  persistLocal();
}

function cloneFrames(frames) {
  return frames.map((f) => ({
    sx: f.sx,
    sy: f.sy,
    sw: f.sw,
    sh: f.sh,
    bodySw: f.bodySw ?? f.sw,
    bodySh: f.bodySh ?? f.sh,
  }));
}

function computeAuto() {
  if (!state.img) return null;
  // 临时清掉本表覆盖，拿纯自动结果
  const all = { ...getSheetCropOverrides() };
  const saved = all[state.key];
  delete all[state.key];
  setSheetCropOverrides(all, { bump: true });
  const prep = getGreenSheet(state.img, gridMeta());
  if (saved) {
    all[state.key] = saved;
    setSheetCropOverrides(all, { bump: true });
  } else {
    setSheetCropOverrides(all, { bump: true });
  }
  return prep;
}

function applyWorkingFromPrep(prep, asWorking) {
  if (!prep) return;
  state.prepCanvas = prep.canvas;
  state.autoCuts = prep.rowCuts ? prep.rowCuts.map((r) => r.slice()) : null;
  state.autoFrames = cloneFrames(prep.frames);
  if (asWorking) {
    const ov = getSheetCropOverrides()[state.key];
    if (ov?.rowCuts?.length) {
      state.rowCuts = ov.rowCuts.map((r) => r.slice());
    } else {
      state.rowCuts = prep.rowCuts.map((r) => r.slice());
    }
    if (ov?.frames?.length) {
      state.frames = cloneFrames(ov.frames);
      while (state.frames.length < prep.frames.length) {
        const i = state.frames.length;
        state.frames.push({ ...prep.frames[i] });
      }
    } else {
      state.frames = cloneFrames(prep.frames);
    }
  }
}

function reloadSheet() {
  if (!state.img) return;
  const prepAuto = computeAuto();
  if (!prepAuto) {
    status('切格失败');
    return;
  }
  applyWorkingFromPrep(prepAuto, true);
  // 若本表已有覆盖，刷新模块缓存供预览；否则保持纯自动
  if (getSheetCropOverrides()[state.key]) {
    syncStateToOverride();
  }
  const prep = getGreenSheet(state.img, gridMeta());
  if (prep) state.prepCanvas = prep.canvas;
  fillFrameInputs();
  drawMain();
  status(`${state.key} · ${state.cols}×${state.rows} · ${state.crop}`);
}

function loadImage(src, keyHint) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('图片加载失败'));
    img.src = src.includes('?') ? src : `${src}?v=${Date.now()}`;
  }).then((img) => {
    state.img = img;
    state.path = src.split('?')[0];
    state.key = keyHint || sheetFileKey(state.path) || 'local-sheet.png';
    $('metaLabel').textContent = `${state.key} ${img.naturalWidth}×${img.naturalHeight}`;
    reloadSheet();
  });
}

function frameIndex(row, col) {
  return row * state.cols + col;
}

function fillFrameInputs() {
  if (!state.frames) return;
  const fr = state.frames[frameIndex(state.selRow, state.selCol)];
  if (!fr) return;
  $('fx').value = String(fr.sx);
  $('fy').value = String(fr.sy);
  $('fw').value = String(fr.sw);
  $('fh').value = String(fr.sh);
}

function canvasScale() {
  return state.zoom;
}

function drawMain() {
  const canvas = $('sheetCanvas');
  if (!canvas || !state.img || !state.frames) return;
  const w = state.img.naturalWidth;
  const h = state.img.naturalHeight;
  const z = canvasScale();
  canvas.width = Math.round(w * z);
  canvas.height = Math.round(h * z);
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (state.prepCanvas) {
    ctx.drawImage(state.prepCanvas, 0, 0, w, h, 0, 0, canvas.width, canvas.height);
  } else {
    ctx.drawImage(state.img, 0, 0, w, h, 0, 0, canvas.width, canvas.height);
  }

  const fw = w / state.cols;
  const fh = h / state.rows;

  if ($('showGrid').checked) {
    ctx.strokeStyle = 'rgba(106,115,128,0.55)';
    ctx.lineWidth = 1;
    for (let c = 0; c <= state.cols; c++) {
      const x = Math.round(c * fw * z) + 0.5;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let r = 0; r <= state.rows; r++) {
      const y = Math.round(r * fh * z) + 0.5;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }
  }

  if ($('showBoxes').checked) {
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const fr = state.frames[frameIndex(r, c)];
        if (!fr) continue;
        const sel = r === state.selRow && c === state.selCol;
        ctx.strokeStyle = sel ? '#ff6b8a' : 'rgba(102,224,163,0.85)';
        ctx.lineWidth = sel ? 2 : 1;
        ctx.strokeRect(fr.sx * z + 0.5, fr.sy * z + 0.5, fr.sw * z, fr.sh * z);
        if (sel) {
          const hs = 5;
          const pts = [
            [fr.sx, fr.sy + fr.sh / 2],
            [fr.sx + fr.sw, fr.sy + fr.sh / 2],
            [fr.sx + fr.sw / 2, fr.sy],
            [fr.sx + fr.sw / 2, fr.sy + fr.sh],
          ];
          ctx.fillStyle = '#ff6b8a';
          for (const [px, py] of pts) {
            ctx.fillRect(px * z - hs / 2, py * z - hs / 2, hs, hs);
          }
        }
      }
    }
  }

  if ($('showCuts').checked && state.rowCuts) {
    ctx.strokeStyle = 'rgba(255,204,102,0.9)';
    ctx.lineWidth = 1.5;
    for (let r = 0; r < state.rows; r++) {
      const cuts = state.rowCuts[r];
      if (!cuts) continue;
      const y0 = r * fh * z;
      const y1 = (r + 1) * fh * z;
      for (let i = 1; i < cuts.length - 1; i++) {
        const x = cuts[i] * z + 0.5;
        ctx.beginPath();
        ctx.moveTo(x, y0);
        ctx.lineTo(x, y1);
        ctx.stroke();
      }
    }
  }
}

function hitTest(mx, my) {
  const z = canvasScale();
  const x = mx / z;
  const y = my / z;
  const fh = (state.img.naturalHeight || 1) / state.rows;
  const row = Math.max(0, Math.min(state.rows - 1, Math.floor(y / fh)));
  const fr = state.frames[frameIndex(state.selRow, state.selCol)];
  const handleR = 6 / z;

  if (fr && state.selRow === row) {
    const handles = [
      { edge: 'l', px: fr.sx, py: fr.sy + fr.sh / 2 },
      { edge: 'r', px: fr.sx + fr.sw, py: fr.sy + fr.sh / 2 },
      { edge: 't', px: fr.sx + fr.sw / 2, py: fr.sy },
      { edge: 'b', px: fr.sx + fr.sw / 2, py: fr.sy + fr.sh },
    ];
    for (const h of handles) {
      if (Math.abs(x - h.px) <= handleR + 2 && Math.abs(y - h.py) <= handleR + 2) {
        return { type: 'box', edge: h.edge, row: state.selRow, col: state.selCol };
      }
    }
  }

  if (state.rowCuts) {
    const cuts = state.rowCuts[row];
    const tol = 4 / z;
    if (cuts) {
      for (let i = 1; i < cuts.length - 1; i++) {
        if (Math.abs(x - cuts[i]) <= tol) {
          return { type: 'cut', row, cutIndex: i };
        }
      }
    }
  }

  // select cell
  const fw = (state.img.naturalWidth || 1) / state.cols;
  const col = Math.max(0, Math.min(state.cols - 1, Math.floor(x / fw)));
  return { type: 'select', row, col };
}

function onPointerDown(e) {
  const canvas = $('sheetCanvas');
  const rect = canvas.getBoundingClientRect();
  const mx = (e.clientX - rect.left) * (canvas.width / rect.width);
  const my = (e.clientY - rect.top) * (canvas.height / rect.height);
  const hit = hitTest(mx, my);
  if (!hit) return;
  if (hit.type === 'select') {
    state.selRow = hit.row;
    state.selCol = hit.col;
    $('selRow').value = String(hit.row);
    $('selCol').value = String(hit.col);
    fillFrameInputs();
    drawMain();
    return;
  }
  state.drag = {
    ...hit,
    startX: mx / canvasScale(),
    originCuts: state.rowCuts ? state.rowCuts.map((r) => r.slice()) : null,
    originFrame: state.frames
      ? { ...state.frames[frameIndex(hit.row ?? state.selRow, hit.col ?? state.selCol)] }
      : null,
  };
  canvas.setPointerCapture?.(e.pointerId);
}

function onPointerMove(e) {
  if (!state.drag || !state.img) return;
  const canvas = $('sheetCanvas');
  const rect = canvas.getBoundingClientRect();
  const mx = (e.clientX - rect.left) * (canvas.width / rect.width);
  const my = (e.clientY - rect.top) * (canvas.height / rect.height);
  const x = mx / canvasScale();
  const y = my / canvasScale();
  const d = state.drag;

  if (d.type === 'cut' && state.rowCuts) {
    const syncAll = $('cutSync').value === 'all';
    const rows = syncAll ? [...Array(state.rows).keys()] : [d.row];
    for (const r of rows) {
      const cuts = state.rowCuts[r];
      if (!cuts) continue;
      const prev = cuts[d.cutIndex - 1] + 4;
      const next = cuts[d.cutIndex + 1] - 4;
      cuts[d.cutIndex] = Math.max(prev, Math.min(next, Math.round(x)));
    }
    // 按列缝更新该行各格水平范围（保留 sy/sh）
    for (const r of rows) {
      const cuts = state.rowCuts[r];
      for (let c = 0; c < state.cols; c++) {
        const fr = state.frames[frameIndex(r, c)];
        if (!fr) continue;
        const x0 = cuts[c];
        const x1 = cuts[c + 1];
        fr.sx = x0;
        fr.sw = Math.max(1, x1 - x0);
        fr.bodySw = fr.sw;
      }
    }
    drawMain();
    fillFrameInputs();
    return;
  }

  if (d.type === 'box' && d.originFrame) {
    const fr = state.frames[frameIndex(d.row, d.col)];
    const o = d.originFrame;
    if (d.edge === 'l') {
      const nx = Math.min(Math.round(x), o.sx + o.sw - 2);
      fr.sx = nx;
      fr.sw = o.sx + o.sw - nx;
    } else if (d.edge === 'r') {
      fr.sw = Math.max(2, Math.round(x) - o.sx);
    } else if (d.edge === 't') {
      const ny = Math.min(Math.round(y), o.sy + o.sh - 2);
      fr.sy = ny;
      fr.sh = o.sy + o.sh - ny;
    } else if (d.edge === 'b') {
      fr.sh = Math.max(2, Math.round(y) - o.sy);
    }
    fr.bodySw = fr.sw;
    fr.bodySh = fr.sh;
    drawMain();
    fillFrameInputs();
  }
}

function onPointerUp() {
  if (!state.drag) return;
  state.drag = null;
  syncStateToOverride();
  status(`已写入覆盖 · ${state.key}`);
}

function drawPreview(now) {
  const canvas = $('previewCanvas');
  if (!canvas || !state.prepCanvas || !state.frames) return;
  const ms = Number($('frameMs').value) || 100;
  if ($('play').checked) {
    if (!state.lastTick) state.lastTick = now;
    if (now - state.lastTick >= ms) {
      state.previewCol = (state.previewCol + 1) % state.cols;
      state.lastTick = now;
    }
  }
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  ctx.fillStyle = '#0c0e10';
  ctx.fillRect(0, 0, W, H);
  const footY = H - 28;
  ctx.strokeStyle = 'rgba(255,204,102,0.4)';
  ctx.beginPath();
  ctx.moveTo(8, footY);
  ctx.lineTo(W - 8, footY);
  ctx.stroke();

  const compare = $('compareAuto').checked && state.autoFrames;
  const slots = compare ? 2 : 1;

  const drawOne = (frames, slot) => {
    const fr = frames[frameIndex(state.selRow, state.previewCol)] || frames[frameIndex(state.selRow, 0)];
    if (!fr) return;
    const maxW = (W / slots) - 16;
    const maxH = footY - 12;
    const s = Math.min(maxW / Math.max(1, fr.sw), maxH / Math.max(1, fr.sh));
    const outW = fr.sw * s;
    const outH = fr.sh * s;
    const baseX = slot * (W / slots) + ((W / slots) - outW) / 2;
    const baseY = footY - outH;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(state.prepCanvas, fr.sx, fr.sy, fr.sw, fr.sh, baseX, baseY, outW, outH);
  };

  if (compare) {
    drawOne(state.autoFrames, 0);
    drawOne(state.frames, 1);
  } else {
    drawOne(state.frames, 0);
  }
  requestAnimationFrame(drawPreview);
}

function exportJson() {
  syncStateToOverride();
  const data = JSON.stringify(getSheetCropOverrides(), null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'sheet-crop-overrides.json';
  a.click();
  URL.revokeObjectURL(a.href);
  status('已下载 sheet-crop-overrides.json');
}

async function copyJson() {
  syncStateToOverride();
  const data = JSON.stringify(getSheetCropOverrides(), null, 2);
  try {
    await navigator.clipboard.writeText(data);
    status('已复制到剪贴板');
  } catch {
    status('复制失败，请用导出');
  }
}

function resetCurrent() {
  if (!state.key) return;
  const all = { ...getSheetCropOverrides() };
  delete all[state.key];
  setSheetCropOverrides(all, { bump: true });
  persistLocal();
  reloadSheet();
  status(`已重置 ${state.key}`);
}

function bindUi() {
  const preset = $('preset');
  for (const p of PRESETS) {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = p.label;
    preset.appendChild(opt);
  }

  preset.addEventListener('change', () => {
    const p = PRESETS.find((x) => x.id === preset.value);
    if (!p) return;
    state.cols = p.cols;
    state.rows = p.rows;
    state.crop = p.crop;
    $('cols').value = String(p.cols);
    $('rows').value = String(p.rows);
    $('crop').value = p.crop;
    loadImage(`../${p.path}`, sheetFileKey(p.path)).catch((e) => status(String(e.message || e)));
  });

  $('fileIn').addEventListener('change', (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const url = URL.createObjectURL(f);
    state.cols = Number($('cols').value) || 8;
    state.rows = Number($('rows').value) || 6;
    state.crop = $('crop').value || 'row';
    loadImage(url, f.name || 'local-sheet.png').catch((err) => status(String(err.message || err)));
  });

  const regrid = () => {
    state.cols = Math.max(1, Number($('cols').value) || 8);
    state.rows = Math.max(1, Number($('rows').value) || 6);
    state.crop = $('crop').value || 'row';
    $('selRow').max = String(state.rows - 1);
    $('selCol').max = String(state.cols - 1);
    reloadSheet();
  };
  $('cols').addEventListener('change', regrid);
  $('rows').addEventListener('change', regrid);
  $('crop').addEventListener('change', regrid);

  $('selRow').addEventListener('change', () => {
    state.selRow = Math.max(0, Math.min(state.rows - 1, Number($('selRow').value) || 0));
    state.previewCol = 0;
    fillFrameInputs();
    drawMain();
  });
  $('selCol').addEventListener('change', () => {
    state.selCol = Math.max(0, Math.min(state.cols - 1, Number($('selCol').value) || 0));
    fillFrameInputs();
    drawMain();
  });

  for (const id of ['showGrid', 'showCuts', 'showBoxes']) {
    $(id).addEventListener('change', drawMain);
  }
  $('zoom').addEventListener('change', () => {
    state.zoom = Math.max(0.25, (Number($('zoom').value) || 100) / 100);
    drawMain();
  });

  $('btnApplyFrame').addEventListener('click', () => {
    const fr = state.frames[frameIndex(state.selRow, state.selCol)];
    if (!fr) return;
    fr.sx = Number($('fx').value) || 0;
    fr.sy = Number($('fy').value) || 0;
    fr.sw = Math.max(1, Number($('fw').value) || 1);
    fr.sh = Math.max(1, Number($('fh').value) || 1);
    fr.bodySw = fr.sw;
    fr.bodySh = fr.sh;
    syncStateToOverride();
    drawMain();
    status('已更新选中格');
  });

  $('btnReset').addEventListener('click', resetCurrent);
  $('btnExport').addEventListener('click', exportJson);
  $('btnCopy').addEventListener('click', copyJson);
  $('importIn').addEventListener('change', async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const text = await f.text();
      const obj = JSON.parse(text);
      setSheetCropOverrides(obj, { bump: true });
      persistLocal();
      reloadSheet();
      status('已导入覆盖');
    } catch (err) {
      status(`导入失败：${err.message || err}`);
    }
  });

  const canvas = $('sheetCanvas');
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
}

async function main() {
  bindUi();
  await loadOverridesBundle();
  state.zoom = (Number($('zoom').value) || 100) / 100;
  $('preset').value = 'death';
  $('preset').dispatchEvent(new Event('change'));
  requestAnimationFrame(drawPreview);
}

main().catch((e) => {
  console.error(e);
  status(String(e.message || e));
});
