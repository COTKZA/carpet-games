import { api, getApiErrorMessage } from "@/lib/api";
import type {
  CreateEmployeePayload,
  DepartmentOption,
  EmployeeRecord,
  EmployeeSeatingFilter,
  PaginatedResponse,
  UpdateEmployeePayload,
} from "@/types/admin";
import { toastError, toastSuccess } from "@/utils/toast";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { ADMIN_DASHBOARD_KEY } from "./dashboard.service";
import { ADMIN_LUCKY_ELIGIBLE_KEY } from "./lucky-draw.service";

export const ADMIN_EMPLOYEES_KEY = ["admin", "employees"] as const;
export const ADMIN_DEPARTMENTS_KEY = [
  "admin",
  "employees",
  "departments",
] as const;

export interface GetAdminEmployeesParams {
  search?: string;
  department?: string;
  seating?: EmployeeSeatingFilter;
  page?: number;
  limit?: number;
}

export const getAdminEmployees = async (
  params: GetAdminEmployeesParams = {},
): Promise<PaginatedResponse<EmployeeRecord>> => {
  const { search, department, seating = "all", page = 1, limit = 10 } = params;
  const trimmedDepartment = department?.trim();
  const res = await api.get<PaginatedResponse<EmployeeRecord>>(
    "/admin/employees",
    {
      params: {
        page,
        limit,
        ...(search?.trim() ? { search: search.trim() } : {}),
        ...(trimmedDepartment && trimmedDepartment !== "all"
          ? { department: trimmedDepartment }
          : {}),
        ...(seating !== "all" ? { seating } : {}),
      },
    },
  );
  return res.data;
};

export const getAdminDepartments = async (): Promise<DepartmentOption[]> => {
  const res = await api.get<{ data: DepartmentOption[] }>(
    "/admin/employees/departments",
  );
  return res.data.data;
};

export const createAdminEmployee = async (
  payload: CreateEmployeePayload,
): Promise<{ data: EmployeeRecord; message: string }> => {
  const res = await api.post<{ data: EmployeeRecord; message: string }>(
    "/admin/employees",
    payload,
  );
  return res.data;
};

export const updateAdminEmployee = async (params: {
  id: number;
  payload: UpdateEmployeePayload;
}): Promise<{ data: EmployeeRecord; message: string }> => {
  const res = await api.patch<{ data: EmployeeRecord; message: string }>(
    `/admin/employees/${params.id}`,
    params.payload,
  );
  return res.data;
};

export const deleteAdminEmployee = async (
  id: number,
): Promise<{ data: { id: number }; message: string }> => {
  const res = await api.delete<{ data: { id: number }; message: string }>(
    `/admin/employees/${id}`,
  );
  return res.data;
};

export const useAdminEmployees = (params: GetAdminEmployeesParams = {}) => {
  const page = params.page ?? 1;
  const limit = params.limit ?? 10;
  const search = params.search?.trim() ?? "";
  const department = params.department?.trim() || "all";
  const seating: EmployeeSeatingFilter = params.seating ?? "all";

  return useQuery({
    queryKey: [
      ...ADMIN_EMPLOYEES_KEY,
      { page, limit, search, department, seating },
    ],
    queryFn: () =>
      getAdminEmployees({ page, limit, search, department, seating }),
    placeholderData: keepPreviousData,
  });
};

export const useAdminDepartments = () => {
  return useQuery({
    queryKey: ADMIN_DEPARTMENTS_KEY,
    queryFn: getAdminDepartments,
  });
};

export const useCreateAdminEmployee = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createAdminEmployee,
    onSuccess: (res) => {
      toastSuccess(res.message || "เพิ่มพนักงานสำเร็จ");
      void queryClient.invalidateQueries({ queryKey: ADMIN_EMPLOYEES_KEY });
      void queryClient.invalidateQueries({ queryKey: ADMIN_DEPARTMENTS_KEY });
      void queryClient.invalidateQueries({ queryKey: ADMIN_DASHBOARD_KEY });
      void queryClient.invalidateQueries({ queryKey: ADMIN_LUCKY_ELIGIBLE_KEY });
    },
    onError: (error) => {
      toastError(getApiErrorMessage(error, "ไม่สามารถเพิ่มพนักงานได้"));
    },
  });
};

export const useUpdateAdminEmployee = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateAdminEmployee,
    onSuccess: (res) => {
      toastSuccess(res.message || "แก้ไขข้อมูลพนักงานสำเร็จ");
      void queryClient.invalidateQueries({ queryKey: ADMIN_EMPLOYEES_KEY });
      void queryClient.invalidateQueries({ queryKey: ADMIN_DEPARTMENTS_KEY });
      void queryClient.invalidateQueries({ queryKey: ADMIN_DASHBOARD_KEY });
      void queryClient.invalidateQueries({ queryKey: ADMIN_LUCKY_ELIGIBLE_KEY });
    },
    onError: (error) => {
      toastError(getApiErrorMessage(error, "ไม่สามารถแก้ไขข้อมูลพนักงานได้"));
    },
  });
};

export const useDeleteAdminEmployee = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteAdminEmployee,
    onSuccess: (res) => {
      toastSuccess(res.message || "ลบพนักงานสำเร็จ");
      void queryClient.invalidateQueries({ queryKey: ADMIN_EMPLOYEES_KEY });
      void queryClient.invalidateQueries({ queryKey: ADMIN_DEPARTMENTS_KEY });
      void queryClient.invalidateQueries({ queryKey: ADMIN_DASHBOARD_KEY });
      void queryClient.invalidateQueries({ queryKey: ADMIN_LUCKY_ELIGIBLE_KEY });
    },
    onError: (error) => {
      toastError(getApiErrorMessage(error, "ไม่สามารถลบพนักงานได้"));
    },
  });
};
