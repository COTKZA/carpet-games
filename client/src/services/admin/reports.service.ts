import { api } from "@/lib/api";
import type { DepartmentScore } from "@/types/admin";
import { useQuery } from "@tanstack/react-query";

export const ADMIN_REPORTS_KEY = ["admin", "reports", "departments"] as const;

export const getAdminDepartmentScores = async (): Promise<
  DepartmentScore[]
> => {
  const res = await api.get<{ data: DepartmentScore[] }>(
    "/admin/reports/departments",
  );
  return res.data.data;
};

export const useAdminDepartmentScores = () => {
  return useQuery({
    queryKey: ADMIN_REPORTS_KEY,
    queryFn: getAdminDepartmentScores,
  });
};
