/** 纯游戏逻辑：不依赖 React，便于单测 */

export function createCells(count) {
  return Array.from({ length: count }, () => ({
    mine: false,
    adj: 0,
    state: "hidden", // hidden | flag | revealed
  }));
}

export function getNeighbors(index, rows, cols) {
  const r = Math.floor(index / cols);
  const c = index % cols;
  const out = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
        out.push(nr * cols + nc);
      }
    }
  }
  return out;
}

/** 首点安全：排除首点及其相邻格后随机布雷，返回新的 cells 数组 */
export function placeMines(cells, rows, cols, mineCount, safeIndex) {
  const next = cells.map((c) => ({ ...c }));
  const forbidden = new Set([safeIndex, ...getNeighbors(safeIndex, rows, cols)]);
  const pool = [];
  for (let i = 0; i < next.length; i++) {
    if (!forbidden.has(i)) pool.push(i);
  }
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const count = Math.min(mineCount, pool.length);
  for (let k = 0; k < count; k++) next[pool[k]].mine = true;

  for (let i = 0; i < next.length; i++) {
    if (next[i].mine) continue;
    next[i].adj = getNeighbors(i, rows, cols).reduce(
      (n, j) => n + (next[j].mine ? 1 : 0),
      0
    );
  }
  return next;
}

/** 洪泛展开；cells 会被就地修改，返回新增揭开的数量 */
export function floodReveal(cells, rows, cols, origin) {
  const queue = [origin];
  const seen = new Set(queue);
  let revealed = 0;
  while (queue.length) {
    const i = queue.shift();
    const cell = cells[i];
    if (cell.state !== "hidden") continue;
    cell.state = "revealed";
    revealed++;
    if (cell.adj === 0 && !cell.mine) {
      for (const n of getNeighbors(i, rows, cols)) {
        if (!seen.has(n) && cells[n].state === "hidden") {
          seen.add(n);
          queue.push(n);
        }
      }
    }
  }
  return revealed;
}