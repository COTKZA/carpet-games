import { api, getApiErrorMessage } from "@/lib/api";
import type {
  AdminRoom,
  CreateAdminRoomPayload,
  RoomStatus,
} from "@/types/admin";
import { toastError, toastSuccess } from "@/utils/toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ADMIN_DASHBOARD_KEY } from "./dashboard.service";

export const ADMIN_ROOMS_KEY = ["admin", "rooms"] as const;

export const getAdminRooms = async (params?: {
  status?: string;
  search?: string;
}): Promise<AdminRoom[]> => {
  const res = await api.get<{ data: AdminRoom[] }>("/admin/rooms", { params });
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

export const useAdminRooms = (params?: {
  status?: string;
  search?: string;
}) => {
  return useQuery({
    queryKey: [...ADMIN_ROOMS_KEY, params ?? {}],
    queryFn: () => getAdminRooms(params),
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
