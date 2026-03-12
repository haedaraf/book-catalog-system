"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import api from "@/lib/axios";
import { getToken, getUser, removeToken, setToken, setUser } from "@/lib/auth";
import type { User } from "@/types";

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUserState]   = useState<User | null>(null);
  const [token, setTokenState] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedToken = getToken();
    if (!savedToken) {
      setIsLoading(false);
      return;
    }

    setTokenState(savedToken);

    api.get<User>("/v1/auth/me")
      .then(({ data }) => {
        setUser(data);
        setUserState(data);
      })
      .catch(() => {
        removeToken();
        setTokenState(null);
      })
      .finally(() => setIsLoading(false));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const { data } = await api.post("/v1/auth/login", { email, password });
    const { access_token } = data;
    setToken(access_token);
    setTokenState(access_token);
    // respondWithToken doesn't include user — fetch it separately
    const { data: userData } = await api.get<User>("/v1/auth/me");
    setUser(userData);
    setUserState(userData);
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const { data } = await api.post("/v1/auth/register", { name, email, password });
    const { access_token, user: userData } = data;
    setToken(access_token);
    setUser(userData);
    setTokenState(access_token);
    setUserState(userData);
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post("/v1/auth/logout");
    } catch {
      // ignore errors on logout
    } finally {
      removeToken();
      setTokenState(null);
      setUserState(null);
      window.location.href = "/login";
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
