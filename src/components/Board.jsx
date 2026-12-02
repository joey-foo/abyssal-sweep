import { useCallback, useEffect, useRef, useState } from "react";
import Cell from "./Cell.jsx";
import { LONG_PRESS_MS } from "../game/constants.js";

export default function Board({
  state,
  flagMode,
  onReveal,
  onFlag,
  onChord,
  onScrollableChange,
}) {
  const { rows, cols, cells, status, boomIndex } = state;
  const boardRef = useRef(null);
  const wrapRef = useRef(null);
  const cellRefs = useRef([]);
  const pressRef = useRef(null);
  const [focusIndex, setFocusIndex] = useState(0);

  const lost = status === "lost";

  useEffect(() => {
    setFocusIndex(0);
  }, [rows, cols]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return undefined;
    const check = () =>
      onScrollableChange?.(wrap.scrollWidth > wrap.clientWidth + 2);
    check();
    const observer = new ResizeObserver(check);
    observer.observe(wrap);
    return () => observer.disconnect();
  }, [rows, cols, onScrollableChange]);

  const cancelPress = useCallback(() => {
    if (pressRef.current?.timer) clearTimeout(pressRef.current.timer);
    pressRef.current = null;
  }, []);

  const handlePointerDown = (e) => {
    const el = e.target.closest(".cell");
    if (!el) return;
    const index = Number(el.dataset.i);

    if (e.pointerType === "mouse") {
      if (e.button === 2) {
        e.preventDefault();
        onFlag(index);
        return;
      }
      if (e.button === 1) {
        e.preventDefault();
        onChord(index);
        return;
      }
      if (e.button !== 0) return;
      setFocusIndex(index);
      pressRef.current = {
        index,
        mouse: true,
        x: e.clientX,
        y: e.clientY,
        long: false,
        timer: null,
      };
      return;
    }

    // 触摸 / 触控笔：长按标旗
    setFocusIndex(index);
    pressRef.current = {
      index,
      mouse: false,
      x: e.clientX,
      y: e.clientY,
      long: false,
      timer: setTimeout(() => {
        if (!pressRef.current) return;
        pressRef.current.long = true;
        onFlag(pressRef.current.index);
      }, LONG_PRESS_MS),
    };
  };

  const handlePointerMove = (e) => {
    const press = pressRef.current;
    if (!press || press.mouse) return;
    if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > 10) {
      cancelPress();
    }
  };

  const handlePointerUp = () => {
    const press = pressRef.current;
    cancelPress();
    if (!press || press.long) return;
    if (status === "won" || status === "lost") return;

    const cell = cells[press.index];
    if (!cell) return;
    if (cell.state === "revealed") onChord(press.index);
    else if (flagMode) onFlag(press.index);
    else onReveal(press.index);
  };

  const handleKeyDown = (e) => {
    const el = e.target.closest(".cell");
    if (!el) return;
    const index = Number(el.dataset.i);
    const row = Math.floor(index / cols);
    const col = index % cols;
    let nextRow = row;
    let nextCol = col;

    if (e.key === "ArrowUp") nextRow--;
    else if (e.key === "ArrowDown") nextRow++;
    else if (e.key === "ArrowLeft") nextCol--;
    else if (e.key === "ArrowRight") nextCol++;
    else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (flagMode) onFlag(index);
      else onReveal(index);
      return;
    } else if (e.key === "f" || e.key === "F") {
      e.preventDefault();
      onFlag(index);
      return;
    } else return;

    e.preventDefault();
    nextRow = Math.max(0, Math.min(rows - 1, nextRow));
    nextCol = Math.max(0, Math.min(cols - 1, nextCol));
    if (nextRow === row && nextCol === col) return;

    const next = nextRow * cols + nextCol;
    setFocusIndex(next);
    cellRefs.current[next]?.focus();
  };

  const handleFocus = (e) => {
    const el = e.target.closest(".cell");
    const wrap = wrapRef.current;
    if (!el || !wrap) return;
    const rect = el.getBoundingClientRect();
    const wrapRect = wrap.getBoundingClientRect();
    if (rect.left < wrapRect.left) {
      wrap.scrollLeft -= wrapRect.left - rect.left + 20;
    } else if (rect.right > wrapRect.right) {
      wrap.scrollLeft += rect.right - wrapRect.right + 20;
    }
  };

  return (
    <div className="board-wrap" ref={wrapRef}>
      <div
        ref={boardRef}
        className={`board${status === "won" ? " win" : ""}`}
        role="grid"
        aria-label="扫雷棋盘"
        aria-rowcount={rows}
        aria-colcount={cols}
        data-size={cols <= 9 ? "sm" : cols <= 16 ? "md" : "lg"}
        style={{ "--cols": cols }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={cancelPress}
        onPointerLeave={cancelPress}
        onContextMenu={(e) => e.preventDefault()}
        onDragStart={(e) => e.preventDefault()}
        onKeyDown={handleKeyDown}
        onFocus={handleFocus}
      >
        {cells.map((cell, index) => (
          <Cell
            key={index}
            ref={(el) => {
              cellRefs.current[index] = el;
            }}
            cell={cell}
            index={index}
            cols={cols}
            lost={lost}
            boom={index === boomIndex}
            focusable={index === focusIndex}
          />
        ))}
      </div>
    </div>
  );
}