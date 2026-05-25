import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import toast from "react-hot-toast";
import { AuthService } from "@/utils/services";
import type { User } from "@/utils/types";

interface AuthContextValue {
  user: User | null;
  token: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string) => Promise<User>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const STORAGE_KEY = "toytreasure.user";
const TOKEN_KEY = "toytreasure.token";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const tk = localStorage.getItem(TOKEN_KEY);
      if (raw) setUser(JSON.parse(raw));
      if (tk) setToken(tk);
    } catch {}
  }, []);

  const persist = (u: User | null, t: string | null) => {
    if (typeof window === "undefined") return;
    if (u && t) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
      localStorage.setItem(TOKEN_KEY, t);
    } else {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(TOKEN_KEY);
    }
  };

  const login = useCallback(async (email: string, password: string) => {
    setLoading(true);
    try {
      const { user: u, token: t } = await AuthService.login(email, password);
      setUser(u); setToken(t); persist(u, t);
      toast.success(`Welcome back, ${u.name.split(" ")[0]}!`);
      return u;
    } finally { setLoading(false); }
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    setLoading(true);
    try {
      const { user: u, token: t } = await AuthService.register(name, email, password);
      setUser(u); setToken(t); persist(u, t);
      toast.success("Account created. Happy shopping!");
      return u;
    } finally { setLoading(false); }
  }, []);

  const logout = useCallback(() => {
    setUser(null); setToken(null); persist(null, null);
    toast.success("Logged out.");
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    user, token, loading,
    isAuthenticated: !!user,
    isAdmin: user?.role === "admin",
    login, register, logout,
  }), [user, token, loading, login, register, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
