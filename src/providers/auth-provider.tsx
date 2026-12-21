"use client";

import { useQueryClient } from "@tanstack/react-query";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { readAuthToken, saveAuthToken } from "@/lib/api/client";
import { authLogin, authMe, authRegister } from "@/lib/api/endpoints";
import type { AuthUser, PaymentRequestItem } from "@/lib/api/types";

interface AuthContextValue {
  user: AuthUser | null;
  latestPayment: PaymentRequestItem | null;
  token: string;
  loading: boolean;
  isPro: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (name: string, email: string, password: string) => Promise<AuthUser>;
  logout: () => void;
  refresh: () => Promise<void>;
  upgradeModalTitle: string | null;
  openUpgradeModal: (title?: string) => void;
  closeUpgradeModal: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [token, setToken] = useState("");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [latestPayment, setLatestPayment] = useState<PaymentRequestItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [upgradeModalTitle, setUpgradeModalTitle] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const stored = readAuthToken();
    if (!stored) {
      setToken("");
      setUser(null);
      setLatestPayment(null);
      setLoading(false);
      return;
    }
    setToken(stored);
    try {
      const me = await authMe();
      setUser(me.user);
      setLatestPayment(me.latestPayment);
    } catch {
      saveAuthToken(null);
      setToken("");
      setUser(null);
      setLatestPayment(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
  }, [refresh]);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await authLogin({ email, password });
      saveAuthToken(res.accessToken);
      setToken(res.accessToken);
      setUser(res.user);
      await queryClient.invalidateQueries();
      // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
      return res.user;
    },
    [queryClient, refresh],
  );

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const res = await authRegister({ name, email, password });
      saveAuthToken(res.accessToken);
      setToken(res.accessToken);
      setUser(res.user);
      await queryClient.invalidateQueries();
      // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
      return res.user;
    },
    [queryClient, refresh],
  );

  const logout = useCallback(() => {
    saveAuthToken(null);
    setToken("");
    setUser(null);
    setLatestPayment(null);
    void queryClient.invalidateQueries();
  }, [queryClient]);

  const openUpgradeModal = useCallback((title?: string) => {
    setUpgradeModalTitle(title?.trim() || "Pro Content");
  }, []);

  const closeUpgradeModal = useCallback(() => {
    setUpgradeModalTitle(null);
  }, []);

  const isPro = Boolean(user?.isProActive || user?.role === "ADMIN");
  const isAdmin = user?.role === "ADMIN";

  return (
    <AuthContext.Provider
      value={{
        user,
        latestPayment,
        token,
        loading,
        isPro,
        isAdmin,
        login,
        register,
        logout,
        refresh,
        upgradeModalTitle,
        openUpgradeModal,
        closeUpgradeModal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
