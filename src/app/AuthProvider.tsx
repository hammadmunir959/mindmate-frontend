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

/**
 * In-memory JWT session manager:
 * - Access tokens are NEVER written to localStorage.
 * - Logout and 401 wipe TanStack Query cache so no prior user's PHI remains in memory.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<SessionState | null>(null);
  const [sessionExpiredMessage, setSessionExpiredMessage] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const clearSession = useCallback(
    (expiredMsg: string | null = null) => {
      setSession(null);
      setSessionExpiredMessage(expiredMsg);
      queryClient.clear();
    },
    [queryClient],
  );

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

      // Configure token immediately so admin role probe can authenticate.
      configureApiClient({
        getToken: () => nextSession.accessToken,
        onUnauthorized: () => clearSession("Your session expired. Please sign in again."),
      });

      if (tokenResp.user_type === "admin") {
        try {
          const adminProfile = await adminsApi.getById(tokenResp.user_id);
          nextSession.adminRole = adminProfile.role;
        } catch {
          // Standard admins receive 403 on get_current_superadmin endpoints
          nextSession.adminRole = "admin";
        }
      }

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

