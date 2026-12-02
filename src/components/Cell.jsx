import { forwardRef, memo } from "react";
import { FlagIcon, MineIcon } from "./icons.jsx";

const Cell = forwardRef(function Cell(
  { cell, index, cols, lost, boom, focusable },
  ref
) {
  const revealed = cell.state === "revealed";
  const flagged = cell.state === "flag";
  const ghost = lost && !revealed && !flagged && cell.mine;
  const wrong = lost && flagged && !cell.mine;
  const exploded = revealed && cell.mine && boom;

  const classes = ["cell"];
  if (revealed) {
    classes.push("open");
    if (cell.mine) classes.push("mine");
    else if (cell.adj > 0) classes.push(`n${cell.adj}`);
    if (exploded) classes.push("boom");
  } else if (flagged) {
    classes.push("flag");
    if (wrong) classes.push("wrong");
  } else if (ghost) {
    classes.push("open", "mine", "ghost");
  }

  const row = Math.floor(index / cols) + 1;
  const col = (index % cols) + 1;
  let label = "未揭开";
  if (revealed) {
    label = cell.mine
      ? "水雷"
      : cell.adj > 0
        ? `已揭开，周围 ${cell.adj} 枚水雷`
        : "已揭开，安全";
  } else if (flagged) {
    label = wrong ? "标记错误" : "已标旗";
  } else if (ghost) {
    label = "水雷";
  }

  return (
    <button
      type="button"
      ref={ref}
      className={classes.join(" ")}
      data-i={index}
      role="gridcell"
      aria-label={`第 ${row} 行第 ${col} 列，${label}`}
      tabIndex={focusable ? 0 : -1}
    >
      {revealed && cell.mine ? (
        <MineIcon />
      ) : revealed && cell.adj > 0 ? (
        cell.adj
      ) : flagged ? (
        <FlagIcon />
      ) : ghost ? (
        <MineIcon />
      ) : null}
    </button>
  );
});

export default memo(Cell);