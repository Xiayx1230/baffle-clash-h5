/**
 * 挡板形状：绘制 + 圆碰撞 + 反射法线
 * hbar/vbar/block：矩形填满脚印格
 * wedges4：四块弓箭楔形拼成菱形
 */

import { pixelBounds } from './footprint.js';

export function cellRect(ox, oy, cell, cx, cy) {
  return {
    x: ox + cx * cell,
    y: oy + cy * cell,
    w: cell,
    h: cell,
  };
}

/** 填满脚印外接矩形（留 1px 缝） */
function fullRect(w, h) {
  const p = 1;
  return { kind: 'rect', x: p, y: p, w: w - p * 2, h: h - p * 2 };
}

/**
 * 四楔拼菱：中心 + 四边中点，构成上下左右四个三角形
 * 每个三角形用与弓箭相同的 wedge 碰撞
 */
export function wedges4List(w, h) {
  const p = 1;
  const cx = w / 2;
  const cy = h / 2;
  const top = { x: cx, y: p };
  const right = { x: w - p, y: cy };
  const bottom = { x: cx, y: h - p };
  const left = { x: p, y: cy };
  const mid = { x: cx, y: cy };
  return [
    // 上楔
    { kind: 'wedge', ax: left.x, ay: mid.y, bx: right.x, by: mid.y, cx: top.x, cy: top.y },
    // 右楔
    { kind: 'wedge', ax: mid.x, ay: top.y, bx: mid.x, by: bottom.y, cx: right.x, cy: right.y },
    // 下楔
    { kind: 'wedge', ax: left.x, ay: mid.y, bx: right.x, by: mid.y, cx: bottom.x, cy: bottom.y },
    // 左楔
    { kind: 'wedge', ax: mid.x, ay: top.y, bx: mid.x, by: bottom.y, cx: left.x, cy: left.y },
  ];
}

/** 形状几何：相对一块矩形区域左上角（单格或多格外接） */
export function shapeGeom(shape, w, h) {
  const p = Math.max(2, Math.floor(Math.min(w, h) * 0.08));
  const midX = w / 2;
  const midY = h / 2;
  switch (shape) {
    case 'hbar':
    case 'vbar':
    case 'block':
      return fullRect(w, h);
    case 'round':
      return { kind: 'circle', x: midX, y: midY, r: Math.min(w, h) * 0.46 };
    case 'wedges4':
      return { kind: 'wedges4', parts: wedges4List(w, h) };
    case 'diamond': // 兼容旧名 → 四楔
      return { kind: 'wedges4', parts: wedges4List(w, h) };
    case 'wedge':
      // 下三角：右下直角
      return {
        kind: 'wedge',
        ax: p,
        ay: h - p,
        bx: w - p,
        by: h - p,
        cx: w - p,
        cy: p,
      };
    case 'wedgeUp':
      // 上三角：左上直角（缺右下）
      return {
        kind: 'wedge',
        ax: p,
        ay: p,
        bx: w - p,
        by: p,
        cx: p,
        cy: h - p,
      };
    default:
      return fullRect(w, h);
  }
}

function reflect(vx, vy, nx, ny) {
  const dot = vx * nx + vy * ny;
  return {
    vx: vx - 2 * dot * nx,
    vy: vy - 2 * dot * ny,
  };
}

function normalize(x, y) {
  const len = Math.hypot(x, y) || 1;
  return { x: x / len, y: y / len };
}

/** 轴对齐矩形 vs 圆 */
function hitRect(bx, by, br, rx, ry, rw, rh) {
  const qx = Math.max(rx, Math.min(bx, rx + rw));
  const qy = Math.max(ry, Math.min(by, ry + rh));
  const dx = bx - qx;
  const dy = by - qy;
  const d2 = dx * dx + dy * dy;
  if (d2 > br * br) return null;
  let nx;
  let ny;
  if (d2 < 1e-6) {
    // 圆心在矩形内：推到最近边
    const left = bx - rx;
    const right = rx + rw - bx;
    const top = by - ry;
    const bottom = ry + rh - by;
    const m = Math.min(left, right, top, bottom);
    if (m === left) { nx = -1; ny = 0; }
    else if (m === right) { nx = 1; ny = 0; }
    else if (m === top) { nx = 0; ny = -1; }
    else { nx = 0; ny = 1; }
  } else {
    ({ x: nx, y: ny } = normalize(dx, dy));
  }
  const dist = Math.sqrt(d2);
  const push = br - dist + 0.5;
  return { nx, ny, push };
}

function hitCircle(bx, by, br, cx, cy, r) {
  const dx = bx - cx;
  const dy = by - cy;
  const dist = Math.hypot(dx, dy);
  const lim = br + r;
  if (dist > lim) return null;
  const n = dist < 1e-6 ? { x: 0, y: -1 } : normalize(dx, dy);
  return { nx: n.x, ny: n.y, push: lim - dist + 0.5 };
}

function hitDiamond(bx, by, br, cx, cy, hw, hh) {
  // 近似：先按菱形方程，再用局部梯度作法线
  const dx = (bx - cx) / hw;
  const dy = (by - cy) / hh;
  const m = Math.abs(dx) + Math.abs(dy);
  // 圆膨胀：用到边界距离近似
  const edge = 1 - br / Math.min(hw, hh);
  if (m > Math.max(0.05, edge) && m > 1) {
    // 再精确：采样最近边
  }
  // 圆 vs 菱形：把球心缩到菱形坐标系，若 m <= 1+eps 则碰撞
  const expand = br / ((hw + hh) * 0.5);
  if (m > 1 + expand) return null;
  const sx = Math.sign(dx) || 1;
  const sy = Math.sign(dy) || 1;
  // 菱形边法线（归一化后的对角方向）
  const n = normalize(sx / hw, sy / hh);
  const push = Math.max(0.5, (1 + expand - m) * Math.min(hw, hh) * 0.5);
  return { nx: n.x, ny: n.y, push };
}

function pointInTri(px, py, ax, ay, bx, by, cx, cy) {
  const v0x = cx - ax; const v0y = cy - ay;
  const v1x = bx - ax; const v1y = by - ay;
  const v2x = px - ax; const v2y = py - ay;
  const dot00 = v0x * v0x + v0y * v0y;
  const dot01 = v0x * v1x + v0y * v1y;
  const dot02 = v0x * v2x + v0y * v2y;
  const dot11 = v1x * v1x + v1y * v1y;
  const dot12 = v1x * v2x + v1y * v2y;
  const inv = 1 / (dot00 * dot11 - dot01 * dot01 || 1);
  const u = (dot11 * dot02 - dot01 * dot12) * inv;
  const v = (dot00 * dot12 - dot01 * dot02) * inv;
  return u >= 0 && v >= 0 && u + v <= 1;
}

function hitWedge(bx, by, br, ax, ay, bx2, by2, cx, cy) {
  // 圆 vs 三角：圆心在内，或到任一边距离 < r
  if (pointInTri(bx, by, ax, ay, bx2, by2, cx, cy)) {
    // 推离斜边（主作用面 A-C）
    const n = normalize(-(cy - ay), cx - ax); // 斜边法线朝外（大致左上）
    // 保证朝外：相对质心
    const mx = (ax + bx2 + cx) / 3;
    const my = (ay + by2 + cy) / 3;
    const outward = (bx - mx) * n.x + (by - my) * n.y;
    const nx = outward >= 0 ? n.x : -n.x;
    const ny = outward >= 0 ? n.y : -n.y;
    return { nx, ny, push: br + 1 };
  }
  const edges = [
    [ax, ay, bx2, by2],
    [bx2, by2, cx, cy],
    [cx, cy, ax, ay],
  ];
  let best = null;
  for (const [x1, y1, x2, y2] of edges) {
    const ex = x2 - x1;
    const ey = y2 - y1;
    const len2 = ex * ex + ey * ey || 1;
    let t = ((bx - x1) * ex + (by - y1) * ey) / len2;
    t = Math.max(0, Math.min(1, t));
    const qx = x1 + t * ex;
    const qy = y1 + t * ey;
    const dx = bx - qx;
    const dy = by - qy;
    const d = Math.hypot(dx, dy);
    if (d <= br) {
      const n = d < 1e-6 ? normalize(-(y2 - y1), x2 - x1) : normalize(dx, dy);
      const cand = { nx: n.x, ny: n.y, push: br - d + 0.5, d };
      if (!best || cand.d < best.d) best = cand;
    }
  }
  return best ? { nx: best.nx, ny: best.ny, push: best.push } : null;
}

function finishHit(ball, hit) {
  if (!hit) return null;
  let { nx, ny, push } = hit;
  const into = ball.vx * nx + ball.vy * ny;
  if (into > 0) {
    nx = -nx;
    ny = -ny;
  }
  const ref = reflect(ball.vx, ball.vy, nx, ny);
  return { nx, ny, push, vx: ref.vx, vy: ref.vy };
}

function resolveGeomHit(ball, g, originX, originY) {
  const bx = ball.x;
  const by = ball.y;
  const br = ball.r;
  let hit = null;

  if (g.kind === 'rect') {
    hit = hitRect(bx, by, br, originX + g.x, originY + g.y, g.w, g.h);
  } else if (g.kind === 'circle') {
    hit = hitCircle(bx, by, br, originX + g.x, originY + g.y, g.r);
  } else if (g.kind === 'diamond') {
    hit = hitDiamond(bx, by, br, originX + g.x, originY + g.y, g.hw, g.hh);
  } else if (g.kind === 'wedge') {
    hit = hitWedge(
      bx, by, br,
      originX + g.ax, originY + g.ay,
      originX + g.bx, originY + g.by,
      originX + g.cx, originY + g.cy,
    );
  } else if (g.kind === 'wedges4') {
    let best = null;
    for (const part of g.parts) {
      const h = hitWedge(
        bx, by, br,
        originX + part.ax, originY + part.ay,
        originX + part.bx, originY + part.by,
        originX + part.cx, originY + part.cy,
      );
      if (!h) continue;
      const score = h.push;
      if (!best || score > best.push) best = h;
    }
    hit = best;
  }

  return finishHit(ball, hit);
}

/**
 * 球 vs 多格挡板整块外形
 * cells: 世界格坐标列表
 */
export function collideBallWithPiece(ball, shape, cells, gridOx, gridOy, cell) {
  if (shape === 'cellfill') {
    let best = null;
    for (const c of cells) {
      const hit = resolveGeomHit(
        ball,
        { kind: 'rect', x: 1, y: 1, w: Math.max(2, cell - 2), h: Math.max(2, cell - 2) },
        gridOx + c.x * cell,
        gridOy + c.y * cell,
      );
      if (!hit) continue;
      if (!best || hit.push > best.push) best = hit;
    }
    return best;
  }
  const bounds = pixelBounds(cells, gridOx, gridOy, cell);
  const g = shapeGeom(shape, bounds.w, bounds.h);
  return resolveGeomHit(ball, g, bounds.x, bounds.y);
}

/** 兼容：单格 */
export function collideBallWithShape(ball, shape, ox, oy, cell, cx, cy) {
  return collideBallWithPiece(
    ball,
    shape,
    [{ x: cx, y: cy }],
    ox,
    oy,
    cell,
  );
}

/** 扫描球附近格，收集涉及的 piece uid */
export function resolveNearbyUids(ball, grid, ox, oy, cell, cols, rows) {
  const minCx = Math.max(0, Math.floor((ball.x - ball.r - ox) / cell) - 1);
  const maxCx = Math.min(cols - 1, Math.floor((ball.x + ball.r - ox) / cell) + 1);
  const minCy = Math.max(0, Math.floor((ball.y - ball.r - oy) / cell) - 1);
  const maxCy = Math.min(rows - 1, Math.floor((ball.y + ball.r - oy) / cell) + 1);
  const set = new Set();
  for (let cy = minCy; cy <= maxCy; cy++) {
    for (let cx = minCx; cx <= maxCx; cx++) {
      const uid = grid[cy][cx];
      if (uid != null) set.add(uid);
    }
  }
  return [...set];
}

/** 追加一段楔形到当前 path（不 beginPath，便于四楔并集裁切） */
function appendWedgePath(ctx, originX, originY, part) {
  ctx.moveTo(originX + part.ax, originY + part.ay);
  ctx.lineTo(originX + part.bx, originY + part.by);
  ctx.lineTo(originX + part.cx, originY + part.cy);
  ctx.closePath();
}

function drawWedgePath(ctx, originX, originY, part) {
  ctx.beginPath();
  appendWedgePath(ctx, originX, originY, part);
}

/** 把几何轮廓写入当前 path（不 fill/stroke；调用方负责 beginPath） */
export function addGeomPath(ctx, g, originX, originY) {
  if (g.kind === 'rect') {
    ctx.rect(originX + g.x, originY + g.y, g.w, g.h);
  } else if (g.kind === 'circle') {
    ctx.moveTo(originX + g.x + g.r, originY + g.y);
    ctx.arc(originX + g.x, originY + g.y, g.r, 0, Math.PI * 2);
  } else if (g.kind === 'diamond') {
    ctx.moveTo(originX + g.x, originY + g.y - g.hh);
    ctx.lineTo(originX + g.x + g.hw, originY + g.y);
    ctx.lineTo(originX + g.x, originY + g.y + g.hh);
    ctx.lineTo(originX + g.x - g.hw, originY + g.y);
    ctx.closePath();
  } else if (g.kind === 'wedge') {
    appendWedgePath(ctx, originX, originY, g);
  } else if (g.kind === 'wedges4') {
    // 只描外圈菱形，不画十字内缝
    const p = g.parts?.[0];
    if (p) {
      // parts: 上/右/下/左楔；外顶点取各楔的 tip(c)
      const tips = g.parts.map((part) => ({ x: part.cx, y: part.cy }));
      // 上、右、下、左
      ctx.moveTo(originX + tips[0].x, originY + tips[0].y);
      ctx.lineTo(originX + tips[1].x, originY + tips[1].y);
      ctx.lineTo(originX + tips[2].x, originY + tips[2].y);
      ctx.lineTo(originX + tips[3].x, originY + tips[3].y);
      ctx.closePath();
    }
  }
}

export function drawGeom(ctx, g, originX, originY, color, ghost = false) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = ghost ? '#ffffff' : '#0d141c';
  ctx.lineWidth = 2;

  if (g.kind === 'rect') {
    ctx.fillRect(originX + g.x, originY + g.y, g.w, g.h);
    ctx.strokeRect(originX + g.x + 0.5, originY + g.y + 0.5, g.w - 1, g.h - 1);
  } else if (g.kind === 'circle') {
    ctx.beginPath();
    ctx.arc(originX + g.x, originY + g.y, g.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (g.kind === 'diamond') {
    ctx.beginPath();
    ctx.moveTo(originX + g.x, originY + g.y - g.hh);
    ctx.lineTo(originX + g.x + g.hw, originY + g.y);
    ctx.lineTo(originX + g.x, originY + g.y + g.hh);
    ctx.lineTo(originX + g.x - g.hw, originY + g.y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (g.kind === 'wedge') {
    drawWedgePath(ctx, originX, originY, g);
    ctx.fill();
    ctx.stroke();
  } else if (g.kind === 'wedges4') {
    // 先铺四楔填色（可不描边），再只描完整外菱
    for (let i = 0; i < g.parts.length; i++) {
      const part = g.parts[i];
      const shade = i % 2 === 0 ? color : shadeColor(color, 0.88);
      ctx.fillStyle = shade;
      drawWedgePath(ctx, originX, originY, part);
      ctx.fill();
    }
    ctx.beginPath();
    addGeomPath(ctx, g, originX, originY);
    ctx.strokeStyle = ghost ? '#ffffff' : '#0d141c';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

/** 简单加深/提亮 #rrggbb 或 rgba 色；失败则回原色 */
function shadeColor(color, mul) {
  if (typeof color !== 'string') return color;
  const hex = color.match(/^#([0-9a-f]{6})([0-9a-f]{2})?$/i);
  if (hex) {
    const n = parseInt(hex[1], 16);
    const r = Math.max(0, Math.min(255, Math.round(((n >> 16) & 255) * mul)));
    const g = Math.max(0, Math.min(255, Math.round(((n >> 8) & 255) * mul)));
    const b = Math.max(0, Math.min(255, Math.round((n & 255) * mul)));
    const a = hex[2] || '';
    return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}${a}`;
  }
  return color;
}

/** 仅描边外形（贴图后用，避免色块露边） */
export function strokePieceShape(ctx, shape, cells, gridOx, gridOy, cell, ghost = false) {
  const bounds = pixelBounds(cells, gridOx, gridOy, cell);
  if (shape === 'cellfill') {
    ctx.save();
    ctx.strokeStyle = ghost ? '#ffffffaa' : '#0d141c';
    ctx.lineWidth = 2;
    for (const c of cells) {
      ctx.strokeRect(gridOx + c.x * cell + 1.5, gridOy + c.y * cell + 1.5, cell - 3, cell - 3);
    }
    ctx.restore();
    return bounds;
  }
  const g = shapeGeom(shape, bounds.w, bounds.h);
  ctx.save();
  ctx.strokeStyle = ghost ? '#ffffffaa' : '#0d141c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  addGeomPath(ctx, g, bounds.x, bounds.y);
  ctx.stroke();
  ctx.restore();
  return bounds;
}

/**
 * 按碰撞外形裁切后绘制（回调里画 sprite）
 * 保证画面轮廓 = 物理脚印，不再露色块底
 */
export function withPieceClip(ctx, shape, cells, gridOx, gridOy, cell, drawFn) {
  const bounds = pixelBounds(cells, gridOx, gridOy, cell);
  if (shape === 'cellfill') {
    ctx.save();
    ctx.beginPath();
    for (const c of cells) ctx.rect(gridOx + c.x * cell, gridOy + c.y * cell, cell, cell);
    ctx.clip();
    drawFn(bounds);
    ctx.restore();
    return bounds;
  }
  const g = shapeGeom(shape, bounds.w, bounds.h);
  ctx.save();
  ctx.beginPath();
  addGeomPath(ctx, g, bounds.x, bounds.y);
  ctx.clip();
  drawFn(bounds);
  ctx.restore();
  return bounds;
}

export function drawPieceShape(ctx, shape, cells, gridOx, gridOy, cell, color, ghost = false) {
  const bounds = pixelBounds(cells, gridOx, gridOy, cell);
  if (shape === 'cellfill') {
    ctx.save();
    ctx.fillStyle = color;
    ctx.strokeStyle = ghost ? '#ffffff' : '#0d141c';
    ctx.lineWidth = 2;
    for (const c of cells) {
      const x = gridOx + c.x * cell + 1;
      const y = gridOy + c.y * cell + 1;
      ctx.fillRect(x, y, cell - 2, cell - 2);
      ctx.strokeRect(x + 0.5, y + 0.5, cell - 3, cell - 3);
    }
    ctx.restore();
    return bounds;
  }
  const g = shapeGeom(shape, bounds.w, bounds.h);
  drawGeom(ctx, g, bounds.x, bounds.y, color, ghost);
  return bounds;
}

/** 单格预览兼容 */
export function drawShape(ctx, shape, color, px, py, cell, ghost = false) {
  const g = shapeGeom(shape, cell, cell);
  drawGeom(ctx, g, px, py, color, ghost);
}

// cellRect retained for callers
void cellRect;

export const SHAPE_LABEL = {
  hbar: '横条填满·直角弹',
  vbar: '竖条填满·直角弹',
  wedge: '下三角斜楔·侧向折',
  wedgeUp: '上三角斜楔·侧向折',
  wedges4: '四楔拼菱·斜面弹',
  diamond: '四楔拼菱·斜面弹',
  round: '圆盾·顺滑弹',
  block: '厚方填满·直角弹',
  cellfill: '按脚印填格·直角弹',
};
