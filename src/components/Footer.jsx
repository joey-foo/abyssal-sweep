import { LEVELS, pad3 } from "../game/constants.js";
import { SoundIcon } from "./icons.jsx";

export default function Footer({
  level,
  best,
  muted,
  onLevelChange,
  onToggleSound,
}) {
  const bestTime = best[level];

  return (
    <footer>
      <div className="levels" role="group" aria-label="难度选择">
        {Object.entries(LEVELS).map(([key, cfg]) => (
          <button
            key={key}
            type="button"
            data-level={key}
            aria-pressed={key === level}
            onClick={() => onLevelChange(key)}
          >
            <b>{cfg.name}</b>
            <span>
              {cfg.cols} × {cfg.rows} · {cfg.mines} 雷
            </span>
          </button>
        ))}
      </div>

      <div className="meta">
        <div className="best">
          <span>Best · 本难度最佳</span>
          <b>{Number.isFinite(bestTime) ? `${pad3(bestTime)} 秒` : "--"}</b>
        </div>

        <button
          type="button"
          className="sound"
          data-muted={muted}
          aria-label="切换音效"
          title="音效开关"
          onClick={onToggleSound}
        >
          <SoundIcon />
        </button>
      </div>
    </footer>
  );
}