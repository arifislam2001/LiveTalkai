"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { CURRENT_USER_ID, DEFAULT_AUTH_USER } from "@/lib/mockData";
import { AuthUser } from "@/lib/types";

type Theme = "light" | "dark";

interface AppContextValue {
  /** Currently signed-in mock user stored in React state */
  user: AuthUser;
  isAuthenticated: boolean;
  login: (email: string) => void;
  register: (name: string, email: string) => void;
  logout: () => void;
  /** Light / dark theme state */
  theme: Theme;
  toggleTheme: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);
const THEME_STORAGE_KEY = "adda-theme";
const THEME_EVENT = "adda-theme-change";

function getClientTheme(): Theme {
  const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (saved === "dark" || saved === "light") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function subscribeTheme(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener(THEME_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(THEME_EVENT, callback);
  };
}

export function Providers({ children }: { children: ReactNode }) {
  // Store mock auth user in React state (defaults to Arif so /chat works directly too)
  const [user, setUser] = useState<AuthUser>(DEFAULT_AUTH_USER);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Sync theme with localStorage / system preference without cascading effect renders
  const theme = useSyncExternalStore<Theme>(
    subscribeTheme,
    getClientTheme,
    () => "light"
  );

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  function toggleTheme() {
    const next: Theme = theme === "light" ? "dark" : "light";
    window.localStorage.setItem(THEME_STORAGE_KEY, next);
    window.dispatchEvent(new Event(THEME_EVENT));
  }

  function login(email: string) {
    // Derive a friendly display name from the email prefix for mock login
    const rawName = email.split("@")[0]?.replace(/[._-]+/g, " ") || "User";
    const formattedName = rawName
      .split(" ")
      .filter(Boolean)
      .map((word) => word[0].toUpperCase() + word.slice(1))
      .join(" ");

    setUser({
      id: CURRENT_USER_ID,
      name: formattedName || DEFAULT_AUTH_USER.name,
      email: email.trim(),
    });
    setIsAuthenticated(true);
  }

  function register(name: string, email: string) {
    setUser({
      id: CURRENT_USER_ID,
      name: name.trim(),
      email: email.trim(),
    });
    setIsAuthenticated(true);
  }

  function logout() {
    setUser(DEFAULT_AUTH_USER);
    setIsAuthenticated(false);
  }

  return (
    <AppContext.Provider
      value={{
        user,
        isAuthenticated,
        login,
        register,
        logout,
        theme,
        toggleTheme,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

/** Custom hook to read auth & theme state anywhere in client components */
export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside <Providers>");
  }
  return ctx;
}
