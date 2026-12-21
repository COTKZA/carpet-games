import { useAuth } from "@/contexts/AuthProvider";
import { getSafeRedirectPath } from "@/utils/seatingHelpers";
import { Navigate, Outlet, useSearchParams } from "react-router";

const GuestGuard = () => {
  const { isAuthenticated } = useAuth();
  const [searchParams] = useSearchParams();

  if (isAuthenticated) {
    const safeRedirect = getSafeRedirectPath(searchParams.get("redirect"));
    return <Navigate to={safeRedirect ?? "/"} replace />;
  }

  return <Outlet />;
};

export default GuestGuard;
