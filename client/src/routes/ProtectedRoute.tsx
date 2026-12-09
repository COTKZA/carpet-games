import { useAuth } from "@/contexts/AuthProvider";
import { getGameSocket } from "@/lib/socket";
import { useEffect } from "react";
import { Navigate, Outlet } from "react-router";

interface ProtectedRouteProps {
  requiredRole?: "user" | "admin";
}

const ProtectedRoute = ({ requiredRole }: ProtectedRouteProps) => {
  const { isAuthenticated, user, isAuthLoading } = useAuth();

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
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;