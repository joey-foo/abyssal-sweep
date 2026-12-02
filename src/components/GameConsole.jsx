import { useEffect, useRef, useState } from "react";
import Board from "./Board.jsx";
import Hud from "./Hud.jsx";
import { FlagIcon } from "./icons.jsx";

export default function GameConsole({
  state,
  flagMode,
  onToggleFlagMode,
  onReveal,
  onFlag,
  onChord,
  onReset,
}) {
  const [scrollable, setScrollable] = useState(false);
  const consoleRef = useRef(null);

  useEffect(() => {
    if (state.status !== "lost" || !consoleRef.current) return;
    consoleRef.current.animate(
      [
        { transform: "translateX(0)" },
        { transform: "translateX(-5px)" },
        { transform: "translateX(4px)" },
        { transform: "translateX(-2px)" },
        { transform: "translateX(0)" },
      ],
      { duration: 320, easing: "ease-out" }
    );
  }, [state.status]);

  const tone =
    state.status === "won"
      ? "win"
      : state.status === "lost"
        ? "lose"
        : state.alert
          ? "lose"
          : state.status === "playing"
            ? "live"
            : "idle";

  const statusText =
    state.message +
    (scrollable && state.status === "idle" ? " · 左右滑动查看棋盘" : "");

  return (
    <section className="console" aria-label="扫雷游戏" ref={consoleRef}>
      <Hud
        mineLeft={state.mines - state.flags}
        time={state.time}
        onReset={onReset}
      />

      <Board
        state={state}
        flagMode={flagMode}
        onReveal={onReveal}
        onFlag={onFlag}
        onChord={onChord}
        onScrollableChange={setScrollable}
      />

      <div className="status-row">
        <div className="status" data-tone={tone} role="status" aria-live="polite">
          {statusText}
        </div>
        <button
          type="button"
          className="mode-toggle"
          data-active={flagMode ? "true" : "false"}
          aria-pressed={flagMode}
          aria-label={flagMode ? "关闭标旗模式" : "开启标旗模式，点击格子直接标旗"}
          onClick={onToggleFlagMode}
        >
          <FlagIcon />
          <span>标旗</span>
        </button>
      </div>
    </section>
  );
}