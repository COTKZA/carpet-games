import { api, getApiErrorMessage } from "@/lib/api";
import type {
  AdminRoom,
  CreateAdminRoomPayload,
  PaginatedResponse,
  RoomJoinQr,
  RoomStatus,
  UpdateAdminRoomPayload,
} from "@/types/admin";
import { toastError, toastSuccess } from "@/utils/toast";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { ADMIN_DASHBOARD_KEY } from "./dashboard.service";

export const ADMIN_ROOMS_KEY = ["admin", "rooms"] as const;

export interface GetAdminRoomsParams {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export const getAdminRooms = async (
  params: GetAdminRoomsParams = {},
): Promise<PaginatedResponse<AdminRoom>> => {
  const { status, search, page = 1, limit = 10 } = params;
  const res = await api.get<PaginatedResponse<AdminRoom>>("/admin/rooms", {
    params: {
      page,
      limit,
      ...(status && status !== "all" ? { status } : {}),
      ...(search?.trim() ? { search: search.trim() } : {}),
    },
  });
  return res.data;
};

export const getAdminRoomQr = async (
  id: number,
  baseUrl: string,
): Promise<RoomJoinQr> => {
  const res = await api.get<{ data: RoomJoinQr }>(`/admin/rooms/${id}/qr`, {
    params: { baseUrl },
  });
  return res.data.data;
};

export const createAdminRoom = async (
  payload: CreateAdminRoomPayload,
): Promise<{ data: AdminRoom; message: string }> => {
  const res = await api.post<{ data: AdminRoom; message: string }>(
    "/admin/rooms",
    payload,
  );
  return res.data;
};

export const updateAdminRoom = async (params: {
  id: number;
  payload: UpdateAdminRoomPayload;
}): Promise<{ data: AdminRoom; message: string }> => {
  const res = await api.patch<{ data: AdminRoom; message: string }>(
    `/admin/rooms/${params.id}`,
    params.payload,
  );
  return res.data;
};

export const updateAdminRoomStatus = async (params: {
  id: number;
  status: RoomStatus;
}): Promise<{ data: AdminRoom; message: string }> => {
  const res = await api.patch<{ data: AdminRoom; message: string }>(
    `/admin/rooms/${params.id}/status`,
    { status: params.status },
  );
  return res.data;
};

export const deleteAdminRoom = async (
  id: number,
): Promise<{ data: { id: number }; message: string }> => {
  const res = await api.delete<{ data: { id: number }; message: string }>(
    `/admin/rooms/${id}`,
  );
  return res.data;
};

export const useAdminRooms = (params: GetAdminRoomsParams = {}) => {
  const page = params.page ?? 1;
  const limit = params.limit ?? 10;
  const status = params.status ?? "all";
  const search = params.search?.trim() ?? "";

  return useQuery({
    queryKey: [...ADMIN_ROOMS_KEY, { page, limit, status, search }],
    queryFn: () => getAdminRooms({ page, limit, status, search }),
    placeholderData: keepPreviousData,
  });
};

export const useAdminRoomQr = (id: number, baseUrl: string) => {
  return useQuery({
    queryKey: ["admin", "room-qr", id, baseUrl],
    queryFn: () => getAdminRoomQr(id, baseUrl),
    staleTime: Infinity,
  });
};

export const useCreateAdminRoom = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createAdminRoom,
    onSuccess: (res) => {
      toastSuccess(res.message || "สร้างห้องเล่นเกมสำเร็จ");
      void queryClient.invalidateQueries({ queryKey: ADMIN_ROOMS_KEY });
      void queryClient.invalidateQueries({ queryKey: ADMIN_DASHBOARD_KEY });
    },
    onError: (error) => {
      toastError(getApiErrorMessage(error, "ไม่สามารถสร้างห้องเล่นเกมได้"));
    },
  });
};

export const useUpdateAdminRoom = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateAdminRoom,
    onSuccess: (res) => {
      toastSuccess(res.message || "บันทึกการแก้ไขห้องสำเร็จ");
      void queryClient.invalidateQueries({ queryKey: ADMIN_DASHBOARD_KEY });
    },
    onError: (error) => {
      toastError(getApiErrorMessage(error, "ไม่สามารถแก้ไขห้องเล่นเกมได้"));
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ADMIN_ROOMS_KEY });
    },
  });
};

export const useToggleAdminRoomStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateAdminRoomStatus,
    onSuccess: (res) => {
      toastSuccess(res.message || "อัปเดตสถานะห้องสำเร็จ");
      void queryClient.invalidateQueries({ queryKey: ADMIN_ROOMS_KEY });
      void queryClient.invalidateQueries({ queryKey: ADMIN_DASHBOARD_KEY });
    },
    onError: (error) => {
      toastError(getApiErrorMessage(error, "ไม่สามารถอัปเดตสถานะห้องได้"));
    },
  });
};

export const useDeleteAdminRoom = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteAdminRoom,
    onSuccess: (res) => {
      toastSuccess(res.message || "ลบห้องเล่นเกมสำเร็จ");
      void queryClient.invalidateQueries({ queryKey: ADMIN_ROOMS_KEY });
      void queryClient.invalidateQueries({ queryKey: ADMIN_DASHBOARD_KEY });
    },
    onError: (error) => {
      toastError(getApiErrorMessage(error, "ไม่สามารถลบห้องเล่นเกมได้"));
    },
  });
};
