import { useCallback, useEffect, useRef, useState } from "react";
import { useMinesweeper } from "./game/useMinesweeper.js";
import { getNeighbors } from "./game/board.js";
import { useSound } from "./audio.js";
import { useTheme } from "./theme.js";
import Header from "./components/Header.jsx";
import GameConsole from "./components/GameConsole.jsx";
import Footer from "./components/Footer.jsx";

export default function App() {
  const { state, newGame, revealCell, flagCell, chordCell } = useMinesweeper();
  const { muted, toggle, sound } = useSound();
  const { theme, toggleTheme } = useTheme();
  const [flagMode, setFlagMode] = useState(false);

  const handleToggleTheme = useCallback(() => {
    toggleTheme();
    sound.tick();
  }, [toggleTheme, sound]);

  const toggleFlagMode = useCallback(() => {
    if (flagMode) sound.unflag();
    else sound.flag();
    if (navigator.vibrate) navigator.vibrate(10);
    setFlagMode(!flagMode);
  }, [flagMode, sound]);

  // 胜利 / 失败音效
  const statusRef = useRef(state.status);
  useEffect(() => {
    if (statusRef.current === state.status) return;
    if (state.status === "won") sound.chime();
    else if (state.status === "lost") sound.blast();
    statusRef.current = state.status;
  }, [state.status, sound]);

  // 全局快捷键：R 重开，1/2/3 切难度
  useEffect(() => {
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target.closest?.("input, textarea, select")) return;
      if (e.key === "r" || e.key === "R") newGame();
      else if (e.key === "m" || e.key === "M") toggleFlagMode();
      else if (e.key === "1") newGame("beginner");
      else if (e.key === "2") newGame("intermediate");
      else if (e.key === "3") newGame("expert");
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [newGame, toggleFlagMode]);

  const handleReveal = useCallback(
    (index) => {
      const cell = state.cells[index];
      if (!cell || cell.state !== "hidden") return;
      if (state.status === "won" || state.status === "lost") return;
      sound.tick();
      revealCell(index);
    },
    [state, sound, revealCell]
  );

  const handleFlag = useCallback(
    (index) => {
      const cell = state.cells[index];
      if (!cell || cell.state === "revealed") return;
      if (state.status === "won" || state.status === "lost") return;

      if (cell.state === "hidden") {
        if (state.flags >= state.mines) {
          sound.error();
        } else {
          sound.flag();
          if (navigator.vibrate) navigator.vibrate(12);
        }
      } else {
        sound.unflag();
      }
      flagCell(index);
    },
    [state, sound, flagCell]
  );

  const handleChord = useCallback(
    (index) => {
      if (state.status !== "playing") return;
      const cell = state.cells[index];
      if (!cell || cell.state !== "revealed" || cell.adj === 0) return;

      const around = getNeighbors(index, state.rows, state.cols);
      const flags = around.filter(
        (j) => state.cells[j].state === "flag"
      ).length;
      if (flags !== cell.adj) return;

      sound.tick();
      chordCell(index);
    },
    [state, sound, chordCell]
  );

  const handleReset = useCallback(() => {
    sound.reset();
    newGame();
  }, [sound, newGame]);

  return (
    <>
      <div className="noise" aria-hidden="true" />
      <div className="rings" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>

      <main className="shell">
        <Header theme={theme} onToggleTheme={handleToggleTheme} />

        <GameConsole
          state={state}
          flagMode={flagMode}
          onToggleFlagMode={toggleFlagMode}
          onReveal={handleReveal}
          onFlag={handleFlag}
          onChord={handleChord}
          onReset={handleReset}
        />

        <Footer
          level={state.level}
          best={state.best}
          muted={muted}
          onLevelChange={newGame}
          onToggleSound={toggle}
        />

        <p className="hint">
          点击揭开 · 右键 / 长按标旗 · 点数字快速排雷 · 触屏可开启「标旗」模式
          <span className="hint-keys">
            &nbsp;·&nbsp; <kbd>R</kbd> 重开
          </span>
        </p>
      </main>
    </>
  );
}