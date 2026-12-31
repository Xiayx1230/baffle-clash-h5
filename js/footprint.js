/** 多格脚印：旋转、占格、外接矩形 */

export function rotateOffset(x, y, rot) {
  const r = ((rot % 4) + 4) % 4;
  if (r === 0) return { x, y };
  if (r === 1) return { x: -y, y: x };
  if (r === 2) return { x: -x, y: -y };
  return { x: y, y: -x };
}

/** 旋转后归一：让最小 x/y 归零，便于以原点放置 */
export function footprintCells(footprint, rot = 0) {
  const raw = footprint.map(([x, y]) => rotateOffset(x, y, rot));
  let minX = Infinity;
  let minY = Infinity;
  for (const p of raw) {
    minX = Math.min(minX, p.x);
    minY = Math.min(minY, p.y);
  }
  return raw.map((p) => ({ x: p.x - minX, y: p.y - minY }));
}

export function worldCells(ox, oy, footprint, rot = 0) {
  return footprintCells(footprint, rot).map((p) => ({ x: ox + p.x, y: oy + p.y }));
}

export function cellsInBounds(cells, cols, rows) {
  return cells.every((c) => c.x >= 0 && c.y >= 0 && c.x < cols && c.y < rows);
}

/** 脚印外接矩形（格坐标） */
export function cellsAABB(cells) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const c of cells) {
    minX = Math.min(minX, c.x);
    minY = Math.min(minY, c.y);
    maxX = Math.max(maxX, c.x);
    maxY = Math.max(maxY, c.y);
  }
  return { minX, minY, maxX, maxY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

/** 像素外接框 */
export function pixelBounds(cells, gridOx, gridOy, cell) {
  const a = cellsAABB(cells);
  return {
    x: gridOx + a.minX * cell,
    y: gridOy + a.minY * cell,
    w: a.w * cell,
    h: a.h * cell,
    cols: a.w,
    rows: a.h,
  };
}

export function occupyCount(footprint) {
  return footprint.length;
}
