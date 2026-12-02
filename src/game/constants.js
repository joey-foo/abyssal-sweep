export const LEVELS = {
  beginner: { rows: 9, cols: 9, mines: 10, name: "初级", label: "浅滩" },
  intermediate: { rows: 16, cols: 16, mines: 40, name: "中级", label: "海沟" },
  expert: { rows: 16, cols: 30, mines: 99, name: "高级", label: "深渊" },
};

export const BEST_KEY = "abyssal-sweep-best";
export const MUTE_KEY = "abyssal-sweep-muted";
export const LONG_PRESS_MS = 420;

export const pad3 = (n) =>
  String(Math.max(0, Math.min(999, n))).padStart(3, "0");

export const levelSize = (cfg) => `${cfg.cols} × ${cfg.rows}`;