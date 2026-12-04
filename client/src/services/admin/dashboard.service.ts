import { api } from "@/lib/api";
import type { AdminDashboardSummary } from "@/types/admin";
import { useQuery } from "@tanstack/react-query";

export const ADMIN_DASHBOARD_KEY = ["admin", "dashboard"] as const;

export const getAdminDashboard = async (): Promise<AdminDashboardSummary> => {
  const res = await api.get<{ data: AdminDashboardSummary }>(
    "/admin/reports/dashboard",
  );
  return res.data.data;
};

export const useAdminDashboard = () => {
  return useQuery({
    queryKey: ADMIN_DASHBOARD_KEY,
    queryFn: getAdminDashboard,
    refetchInterval: 15000,
  });
};
