import { Navigate, Outlet } from "react-router";
import { useAuth } from "@/contexts/AuthProvider";

const GuestGuard = () => {
  const { isAuthenticated } = useAuth();

  // redirect to home
  if (isAuthenticated) {
    return <Navigate to={"/"} replace />;
  }

  return <Outlet />;
};

export default GuestGuard;