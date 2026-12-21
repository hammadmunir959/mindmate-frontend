import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { configureApiClient } from "../api/client";
import { adminsApi, authApi } from "../api/endpoints";
import type { AdminRole, LoginRequest, UserType } from "../api/types";

export interface SessionState {
  accessToken: string;
  userType: UserType;
  userId: string;
  adminRole: AdminRole | null;
}

interface AuthContextValue {
  session: SessionState | null;
  isAuthenticated: boolean;
  isSuperAdmin: boolean;
  login: (payload: LoginRequest) => Promise<SessionState>;
  logout: () => void;
  sessionExpiredMessage: string | null;
  clearSessionExpiredMessage: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const SESSION_KEY = "mindmate_session_v1";

/**
 * Tab-scoped session storage (NEVER localStorage):
 * - Survives F5 page reloads inside the same tab for calm UX.
 * - Cleared immediately on logout, 401 expiry, or closing the tab.
 * - Production hardening target: HttpOnly refresh cookie (backend G-04).
 */
function readStoredSession(): SessionState | null {
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SessionState>;
    if (!parsed.accessToken || !parsed.userType || !parsed.userId) return null;
    return {
      accessToken: parsed.accessToken,
      userType: parsed.userType,
      userId: parsed.userId,
      adminRole: parsed.adminRole ?? null,
    };
  } catch {
    return null;
  }
}

function writeStoredSession(session: SessionState | null): void {
  try {
    if (session) {
      window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      window.sessionStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // Ignore storage errors (private mode restrictions)
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<SessionState | null>(() => readStoredSession());
  const [sessionExpiredMessage, setSessionExpiredMessage] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const clearSession = useCallback(
    (expiredMsg: string | null = null) => {
      writeStoredSession(null);
      setSession(null);
      setSessionExpiredMessage(expiredMsg);
      queryClient.clear();
    },
    [queryClient],
  );

  // Synchronously wire token getter before child queries fire on initial mount/reload.
  configureApiClient({
    getToken: () => session?.accessToken ?? null,
    onUnauthorized: () => {
      clearSession("Your session expired. Please sign in again.");
    },
  });

  useEffect(() => {
    configureApiClient({
      getToken: () => session?.accessToken ?? null,
      onUnauthorized: () => {
        clearSession("Your session expired. Please sign in again.");
      },
    });
  }, [session, clearSession]);

  const login = useCallback(
    async (payload: LoginRequest): Promise<SessionState> => {
      queryClient.clear();
      setSessionExpiredMessage(null);
      const tokenResp = await authApi.login(payload);
      const nextSession: SessionState = {
        accessToken: tokenResp.access_token,
        userType: tokenResp.user_type,
        userId: tokenResp.user_id,
        adminRole: null,
      };

      configureApiClient({
        getToken: () => nextSession.accessToken,
        onUnauthorized: () => clearSession("Your session expired. Please sign in again."),
      });

      if (tokenResp.user_type === "admin") {
        if (tokenResp.admin_role) {
          nextSession.adminRole = tokenResp.admin_role;
        } else {
          try {
            const adminProfile = await adminsApi.me();
            nextSession.adminRole = adminProfile.role;
          } catch {
            nextSession.adminRole = "admin";
          }
        }
      }

      writeStoredSession(nextSession);
      setSession(nextSession);
      return nextSession;
    },
    [queryClient, clearSession],
  );

  const logout = useCallback(() => {
    clearSession(null);
  }, [clearSession]);

  const value: AuthContextValue = {
    session,
    isAuthenticated: session !== null,
    isSuperAdmin: session?.userType === "admin" && session.adminRole === "super_admin",
    login,
    logout,
    sessionExpiredMessage,
    clearSessionExpiredMessage: () => setSessionExpiredMessage(null),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
