import { api } from "@/lib/api";
import type { EmployeeRecord, PaginatedResponse } from "@/types/admin";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export const ADMIN_EMPLOYEES_KEY = ["admin", "employees"] as const;

export interface GetAdminEmployeesParams {
  search?: string;
  page?: number;
  limit?: number;
}

export const getAdminEmployees = async (
  params: GetAdminEmployeesParams = {},
): Promise<PaginatedResponse<EmployeeRecord>> => {
  const { search, page = 1, limit = 10 } = params;
  const res = await api.get<PaginatedResponse<EmployeeRecord>>(
    "/admin/employees",
    {
      params: {
        page,
        limit,
        ...(search?.trim() ? { search: search.trim() } : {}),
      },
    },
  );
  return res.data;
};

export const useAdminEmployees = (params: GetAdminEmployeesParams = {}) => {
  const page = params.page ?? 1;
  const limit = params.limit ?? 10;
  const search = params.search?.trim() ?? "";

  return useQuery({
    queryKey: [...ADMIN_EMPLOYEES_KEY, { page, limit, search }],
    queryFn: () => getAdminEmployees({ page, limit, search }),
    placeholderData: keepPreviousData,
  });
};
