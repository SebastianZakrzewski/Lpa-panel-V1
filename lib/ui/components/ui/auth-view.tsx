"use client";

import { createContext, useContext, type ReactNode } from "react";

export type AuthView = "login" | "signup" | "forgot-password";

const AuthViewContext = createContext<(view: AuthView) => void>(() => {});

export function AuthViewProvider({
  value,
  children,
}: {
  value: (view: AuthView) => void;
  children: ReactNode;
}) {
  return <AuthViewContext.Provider value={value}>{children}</AuthViewContext.Provider>;
}

export function useAuthViewSwitch() {
  return useContext(AuthViewContext);
}
