import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import type { UserType } from "../api/types";
import { useAuth } from "./AuthProvider";
import { ForbiddenPage } from "../features/system/SystemPages";

export function RequireRole({
  roles,
  children,
}: {
  roles: UserType[];
  children: ReactNode;
}) {
  const { session } = useAuth();
  const location = useLocation();

  if (!session) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  if (!roles.includes(session.userType)) {
    return <ForbiddenPage reason="This section belongs to a different account role." />;
  }
  return <>{children}</>;
}

export function RequireSuperAdmin({ children }: { children: ReactNode }) {
  const { session, isSuperAdmin } = useAuth();
  const location = useLocation();

  if (!session) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  if (!isSuperAdmin) {
    return <ForbiddenPage reason="Only SuperAdmin accounts can access this area." />;
  }
  return <>{children}</>;
}

