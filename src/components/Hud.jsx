import { pad3 } from "../game/constants.js";
import { ResetIcon } from "./icons.jsx";

export default function Hud({ mineLeft, time, onReset }) {
  return (
    <div className="hud">
      <div className="gauge">
        <label><span className="gauge-en">Depth · </span>剩余水雷</label>
        <output aria-live="off">{pad3(mineLeft)}</output>
      </div>

      <button
        type="button"
        className="reset"
        aria-label="重新开始"
        title="重新开始 (R)"
        onClick={onReset}
      >
        <ResetIcon />
      </button>

      <div className="gauge right">
        <label><span className="gauge-en">Time · </span>探测用时</label>
        <output aria-live="off">{pad3(time)}</output>
      </div>
    </div>
  );
}