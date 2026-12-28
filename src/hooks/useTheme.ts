import { useEffect } from "react";
import { useWorkspace } from "../store/workspace";
import type { ThemeMode } from "../types/models";

function resolvedTheme(mode: ThemeMode): "light" | "dark" {
  if (mode === "system") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  return mode;
}

export function applyTheme(mode: ThemeMode): void {
  const resolved = resolvedTheme(mode);
  document.documentElement.classList.toggle("dark", resolved === "dark");
  document.documentElement.style.colorScheme = resolved;
}

export function useTheme(): {
  theme: ThemeMode;
  resolved: "light" | "dark";
  setTheme: (theme: ThemeMode) => void;
  toggle: () => void;
} {
  const theme = useWorkspace((state) => state.settings.theme);
  const persistSettings = useWorkspace((state) => state.persistSettings);
  const resolved = typeof window === "undefined" ? "light" : resolvedTheme(theme);

  useEffect(() => {
    applyTheme(theme);
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if (theme === "system") {
        applyTheme("system");
      }
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [theme]);

  return {
    theme,
    resolved,
    setTheme: (next) => {
      void persistSettings({ theme: next });
    },
    toggle: () => {
      const next = resolvedTheme(theme) === "dark" ? "light" : "dark";
      void persistSettings({ theme: next });
    },
  };
}
