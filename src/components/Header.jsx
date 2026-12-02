import { MoonIcon, SunIcon } from "./icons.jsx";

export default function Header({ theme, onToggleTheme }) {
  const nextTheme = theme === "light" ? "暗色" : "亮色";

  return (
    <header>
      <div className="header-top">
        <div className="eyebrow">Deep-sea mine detection · 深潜排雷终端</div>
        <button
          type="button"
          className="sound theme-toggle header-theme"
          aria-label={`切换到${nextTheme}模式`}
          title={`切换到${nextTheme}模式`}
          onClick={onToggleTheme}
        >
          {theme === "light" ? <MoonIcon /> : <SunIcon />}
        </button>
      </div>
      <h1>
        ABYSSAL
        <br />
        <span className="outline">SWEEP</span>
      </h1>
      <p className="sub">
        声呐已接入。在 <b>30 米</b> 以下的黑暗海床中，标记每一枚水雷，清出安全航道。
        <br />
        每揭开的方格都是一次回波——小心，别让爆炸惊动深渊。
      </p>
    </header>
  );
}