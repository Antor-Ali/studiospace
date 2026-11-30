
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";

type Theme = "light" | "dark";

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const STORAGE_KEY = "studiospace-theme";

/**
 * The persisted theme lives in an external store (localStorage) instead of
 * React state, so we never need to call setState inside an effect.
 */
const listeners = new Set<() => void>();

function readStoredTheme(): Theme | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === "dark" || saved === "light" ? saved : null;
  } catch {
    return null;
  }
}

// Read once when the client bundle loads (never on the server).
let storedTheme: Theme =
  typeof window === "undefined" ? "light" : readStoredTheme() ?? "light";

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): Theme {
  return storedTheme;
}

// During SSR and the hydration pass React uses this value so the first
// client render matches the server HTML (always "light").
function getServerSnapshot(): Theme {
  return "light";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  // Effects may update external systems (the DOM); only setState is banned.
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const toggleTheme = () => {
    storedTheme = storedTheme === "light" ? "dark" : "light";

    try {
      localStorage.setItem(STORAGE_KEY, storedTheme);
    } catch {
      // Ignore storage failures (private mode, quota, etc.).
    }

    listeners.forEach((listener) => listener());
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }

  return context;
}
