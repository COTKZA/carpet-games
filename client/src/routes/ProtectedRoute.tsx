import { useAuth } from "@/contexts/AuthProvider";
import { getGameSocket } from "@/lib/socket";
import { useEffect } from "react";
import { Navigate, Outlet, useLocation } from "react-router";

interface ProtectedRouteProps {
  requiredRole?: "user" | "admin";
}

const ProtectedRoute = ({ requiredRole }: ProtectedRouteProps) => {
  const { isAuthenticated, user, isAuthLoading } = useAuth();
  const location = useLocation();

  useEffect(() => {
    if (!isAuthenticated || !user) return;
    const socket = getGameSocket();
    if (!socket.connected) {
      socket.connect();
    }
  }, [isAuthenticated, user]);

  if (isAuthLoading) {
    return null;
  }

  if (!isAuthenticated || !user) {
    const targetPath = `${location.pathname}${location.search}`;
    const loginUrl =
      targetPath && targetPath !== "/"
        ? `/login?redirect=${encodeURIComponent(targetPath)}`
        : "/login";
    return <Navigate to={loginUrl} replace />;
  }

  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
