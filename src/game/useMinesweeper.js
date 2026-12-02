import { useCallback, useEffect, useReducer } from "react";
import { BEST_KEY, LEVELS } from "./constants";
import { createCells, floodReveal, getNeighbors, placeMines } from "./board";

function loadBest() {
  try {
    const raw = JSON.parse(localStorage.getItem(BEST_KEY));
    return raw && typeof raw === "object" ? raw : {};
  } catch {
    return {};
  }
}

export function createInitialState(level = "beginner", best = {}) {
  const cfg = LEVELS[level];
  return {
    level,
    rows: cfg.rows,
    cols: cfg.cols,
    mines: cfg.mines,
    cells: createCells(cfg.rows * cfg.cols),
    status: "idle", // idle | playing | won | lost
    flags: 0,
    revealed: 0,
    time: 0,
    boomIndex: null,
    best,
    isNewBest: false,
    alert: false,
    message:
      level === "expert"
        ? "深渊模式 · 长按或右键标旗，谨慎下潜"
        : "声呐待命 · 点击任意坐标开始探测",
  };
}

function finishIfWon(state) {
  if (state.revealed !== state.rows * state.cols - state.mines) return state;

  let flags = state.flags;
  const cells = state.cells.map((cell) => {
    if (cell.mine && cell.state !== "flag") {
      flags++;
      return { ...cell, state: "flag" };
    }
    return cell;
  });

  const prev = state.best[state.level];
  const isNewBest = !Number.isFinite(prev) || state.time < prev;
  const best = isNewBest
    ? { ...state.best, [state.level]: state.time }
    : state.best;

  return {
    ...state,
    cells,
    flags,
    best,
    isNewBest,
    status: "won",
    alert: false,
    message: `航道已肃清 · 用时 ${state.time} 秒${isNewBest ? " · 新纪录" : ""}`,
  };
}

function reveal(state, index) {
  if (state.status === "won" || state.status === "lost") return state;
  const origin = state.cells[index];
  if (!origin || origin.state !== "hidden") return state;

  const firstMove = state.status === "idle";
  const cells = firstMove
    ? placeMines(state.cells, state.rows, state.cols, state.mines, index)
    : state.cells.map((cell) => ({ ...cell }));

  const base = {
    ...state,
    cells,
    status: "playing",
    alert: false,
    message: firstMove
      ? "声呐扫描中 · 已标记回波将显示在深度读数"
      : state.message,
  };

  const target = cells[index];
  if (target.mine) {
    target.state = "revealed";
    return {
      ...base,
      status: "lost",
      revealed: state.revealed + 1,
      boomIndex: index,
      isNewBest: false,
      message: "触发水雷 · 探测终止，重新下潜",
    };
  }

  const added = floodReveal(cells, state.rows, state.cols, index);
  return finishIfWon({ ...base, revealed: state.revealed + added });
}

function toggleFlag(state, index) {
  if (state.status === "won" || state.status === "lost") return state;
  const cell = state.cells[index];
  if (!cell || cell.state === "revealed") return state;

  if (cell.state === "hidden" && state.flags >= state.mines) {
    return {
      ...state,
      alert: true,
      message: "标旗已用尽 · 先取消一枚已有标记",
    };
  }

  const cells = state.cells.map((c) => ({ ...c }));
  const target = cells[index];

  if (target.state === "hidden") {
    target.state = "flag";
    const flags = state.flags + 1;
    return {
      ...state,
      cells,
      flags,
      alert: false,
      message:
        state.status === "playing"
          ? `已标记 ${flags} 处回波 · 剩余 ${state.mines - flags} 枚水雷`
          : state.message,
    };
  }

  target.state = "hidden";
  return { ...state, cells, flags: state.flags - 1, alert: false };
}

function chord(state, index) {
  if (state.status !== "playing") return state;
  const cell = state.cells[index];
  if (!cell || cell.state !== "revealed" || cell.adj === 0) return state;

  const around = getNeighbors(index, state.rows, state.cols);
  const flags = around.filter((j) => state.cells[j].state === "flag").length;
  if (flags !== cell.adj) return state;

  let next = state;
  for (const j of around) {
    if (next.status === "lost" || next.status === "won") break;
    if (next.cells[j].state === "hidden") next = reveal(next, j);
  }
  return next === state ? state : { ...next, alert: false };
}

export function reducer(state, action) {
  switch (action.type) {
    case "NEW_GAME":
      return createInitialState(action.level ?? state.level, state.best);
    case "TICK":
      return state.status === "playing"
        ? { ...state, time: Math.min(999, state.time + 1) }
        : state;
    case "REVEAL":
      return reveal(state, action.index);
    case "FLAG":
      return toggleFlag(state, action.index);
    case "CHORD":
      return chord(state, action.index);
    default:
      return state;
  }
}

export function useMinesweeper() {
  const [state, dispatch] = useReducer(
    reducer,
    undefined,
    () => createInitialState("beginner", loadBest())
  );

  useEffect(() => {
    document.body.dataset.level = state.level;
  }, [state.level]);

  useEffect(() => {
    try {
      localStorage.setItem(BEST_KEY, JSON.stringify(state.best));
    } catch {
      /* localStorage 不可用时忽略 */
    }
  }, [state.best]);

  useEffect(() => {
    if (state.status !== "playing") return undefined;
    const id = setInterval(() => dispatch({ type: "TICK" }), 1000);
    return () => clearInterval(id);
  }, [state.status]);

  const newGame = useCallback(
    (level) => dispatch({ type: "NEW_GAME", level }),
    []
  );
  const revealCell = useCallback(
    (index) => dispatch({ type: "REVEAL", index }),
    []
  );
  const flagCell = useCallback(
    (index) => dispatch({ type: "FLAG", index }),
    []
  );
  const chordCell = useCallback(
    (index) => dispatch({ type: "CHORD", index }),
    []
  );

  return { state, newGame, revealCell, flagCell, chordCell };
}