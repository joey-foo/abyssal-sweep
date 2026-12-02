import { useCallback, useEffect, useRef, useState } from "react";

const STORAGE_KEY = "abyss-theme";
const THEME_COLORS = { dark: "#04121a", light: "#e6efee" };

function readTheme() {
  const attr = document.documentElement.dataset.theme;
  if (attr === "light" || attr === "dark") return attr;
  return window.matchMedia?.("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
}

export function useTheme() {
  const [theme, setTheme] = useState(readTheme);
  const chosenRef = useRef(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    if (chosenRef.current) {
      try {
        localStorage.setItem(STORAGE_KEY, theme);
      } catch {
        /* 隐私模式下忽略 */
      }
    }
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", THEME_COLORS[theme]);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    chosenRef.current = true;
    setTheme((current) => (current === "light" ? "dark" : "light"));
  }, []);

  return { theme, toggleTheme };
}