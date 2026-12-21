import { api, getApiErrorMessage } from "@/lib/api";
import { getSeatingSocket } from "@/lib/socket";
import { MY_SEATING_KEY } from "@/services/users/seating.service";
import type {
  AdminSeatingOverview,
  AdminSeatingTable,
  AssignableUserOption,
  CreateTableInput,
  SeatItem,
  TableQrBatchResponse,
} from "@/types/seating";
import { toastError, toastSuccess } from "@/utils/toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";

export const ADMIN_SEATING_OVERVIEW_KEY = [
  "admin",
  "seating",
  "overview",
] as const;
export const ADMIN_SEATING_QRS_KEY = ["admin", "seating", "qr-codes"] as const;
export const ADMIN_SEATING_USERS_KEY = ["admin", "seating", "users"] as const;

export const getAdminSeatingOverview =
  async (): Promise<AdminSeatingOverview> => {
    const res = await api.get<AdminSeatingOverview>("/admin/seating");
    return res.data;
  };

export const useAdminSeatingOverview = () => {
  return useQuery({
    queryKey: ADMIN_SEATING_OVERVIEW_KEY,
    queryFn: getAdminSeatingOverview,
    staleTime: 5_000,
  });
};

export const getAdminTableQrs = async (
  baseUrl?: string,
): Promise<TableQrBatchResponse> => {
  const res = await api.get<TableQrBatchResponse>("/admin/seating/qr-codes", {
    params: baseUrl?.trim() ? { baseUrl: baseUrl.trim() } : undefined,
  });
  return res.data;
};

export const useAdminTableQrs = (baseUrl: string) => {
  return useQuery({
    queryKey: [...ADMIN_SEATING_QRS_KEY, baseUrl],
    queryFn: () => getAdminTableQrs(baseUrl),
    staleTime: 5 * 60_000,
    gcTime: 10 * 60_000,
  });
};

export const useAssignableUsers = (
  search: string,
  onlyUnassigned: boolean,
  enabled: boolean,
) => {
  return useQuery({
    queryKey: [...ADMIN_SEATING_USERS_KEY, search, onlyUnassigned],
    queryFn: async () => {
      const res = await api.get<{ data: AssignableUserOption[] }>(
        "/admin/seating/users",
        {
          params: {
            search: search.trim() || undefined,
            onlyUnassigned: onlyUnassigned ? "true" : "false",
          },
        },
      );
      return res.data.data;
    },
    enabled,
    staleTime: 5_000,
  });
};

export function useAdminSeatingRealtimeSync(): { isConnected: boolean } {
  const queryClient = useQueryClient();
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const socket = getSeatingSocket();

    const handleConnect = () => {
      setIsConnected(true);
      socket.emit("seating:admin_subscribe");
    };

    const handleDisconnect = () => {
      setIsConnected(false);
    };

    const handleOverviewUpdated = (payload: AdminSeatingOverview) => {
      queryClient.setQueryData(ADMIN_SEATING_OVERVIEW_KEY, payload);
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("seating:overview_updated", handleOverviewUpdated);

    if (socket.connected) {
      handleConnect();
    } else {
      socket.connect();
    }

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("seating:overview_updated", handleOverviewUpdated);
      if (socket.connected) {
        socket.emit("seating:admin_unsubscribe");
      }
    };
  }, [queryClient]);

  return { isConnected };
}

export const useCreateTable = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateTableInput): Promise<AdminSeatingTable> => {
      const res = await api.post<AdminSeatingTable>(
        "/admin/seating/tables",
        input,
      );
      return res.data;
    },
    onSuccess: (table) => {
      void queryClient.invalidateQueries({
        queryKey: ADMIN_SEATING_OVERVIEW_KEY,
      });
      void queryClient.invalidateQueries({ queryKey: ADMIN_SEATING_QRS_KEY });
      toastSuccess(
        `สร้างโต๊ะ ${table.code} (${table.capacity} ที่นั่ง) สำเร็จแล้ว`,
      );
    },
    onError: (error) => {
      toastError(getApiErrorMessage(error, "ไม่สามารถสร้างโต๊ะใหม่ได้"));
    },
  });
};

export const useDeleteTable = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (tableId: number) => {
      const res = await api.delete<{
        deleted: boolean;
        id: number;
        code: string;
      }>(`/admin/seating/tables/${tableId}`);
      return res.data;
    },
    onSuccess: (res) => {
      void queryClient.invalidateQueries({
        queryKey: ADMIN_SEATING_OVERVIEW_KEY,
      });
      void queryClient.invalidateQueries({ queryKey: ADMIN_SEATING_QRS_KEY });
      void queryClient.invalidateQueries({ queryKey: ["admin", "employees"] });
      toastSuccess(`ลบโต๊ะ ${res.code} เรียบร้อยแล้ว`);
    },
    onError: (error) => {
      toastError(getApiErrorMessage(error, "ไม่สามารถลบโต๊ะได้"));
    },
  });
};

export const useRegenerateTableToken = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (tableId: number) => {
      const res = await api.post<{ id: number; code: string; qrToken: string }>(
        `/admin/seating/tables/${tableId}/regenerate-token`,
      );
      return res.data;
    },
    onSuccess: (res) => {
      void queryClient.invalidateQueries({
        queryKey: ADMIN_SEATING_OVERVIEW_KEY,
      });
      void queryClient.invalidateQueries({ queryKey: ADMIN_SEATING_QRS_KEY });
      toastSuccess(`สร้างรหัส QR ใหม่สำหรับโต๊ะ ${res.code} เรียบร้อยแล้ว`);
    },
    onError: (error) => {
      toastError(getApiErrorMessage(error, "ไม่สามารถสร้าง QR ใหม่ได้"));
    },
  });
};

export const useAssignSeat = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      seatId,
      userId,
      forceMove,
    }: {
      seatId: number;
      userId: number | null;
      forceMove?: boolean;
    }): Promise<SeatItem> => {
      const res = await api.patch<SeatItem>(
        `/admin/seating/seats/${seatId}/assign`,
        { userId, forceMove },
      );
      return res.data;
    },
    onSuccess: (_seat, variables) => {
      void queryClient.invalidateQueries({
        queryKey: ADMIN_SEATING_OVERVIEW_KEY,
      });
      void queryClient.invalidateQueries({ queryKey: ADMIN_SEATING_USERS_KEY });
      void queryClient.invalidateQueries({ queryKey: ADMIN_SEATING_QRS_KEY });
      void queryClient.invalidateQueries({ queryKey: ["admin", "employees"] });
      toastSuccess(
        variables.userId === null
          ? "ล้างรายชื่อออกจากเก้าอี้แล้ว"
          : "บันทึกผู้เข้าประจำเก้าอี้เรียบร้อยแล้ว",
      );
    },
    onError: (error) => {
      toastError(getApiErrorMessage(error, "ไม่สามารถแก้ไขผู้ประจำเก้าอี้ได้"));
    },
  });
};

export const useAdminToggleCheckIn = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      seatId,
      checkedIn,
    }: {
      seatId: number;
      checkedIn: boolean;
    }): Promise<SeatItem> => {
      const res = await api.patch<SeatItem>(
        `/admin/seating/seats/${seatId}/checkin`,
        { checkedIn },
      );
      return res.data;
    },
    onSuccess: (_seat, variables) => {
      void queryClient.invalidateQueries({
        queryKey: ADMIN_SEATING_OVERVIEW_KEY,
      });
      void queryClient.invalidateQueries({ queryKey: ["admin", "employees"] });
      toastSuccess(
        variables.checkedIn
          ? "เช็คอินพนักงานเรียบร้อยแล้ว"
          : "ยกเลิกสถานะเช็คอินแล้ว",
      );
    },
    onError: (error) => {
      toastError(getApiErrorMessage(error, "ไม่สามารถอัปเดตสถานะเช็คอินได้"));
    },
  });
};

export const useResetAllCheckIns = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const res = await api.post<{ reset: boolean; resetCount: number }>(
        "/admin/seating/reset-checkins",
      );
      return res.data;
    },
    onSuccess: (res) => {
      void queryClient.invalidateQueries({
        queryKey: ADMIN_SEATING_OVERVIEW_KEY,
      });
      void queryClient.invalidateQueries({ queryKey: MY_SEATING_KEY });
      void queryClient.invalidateQueries({ queryKey: ["admin", "employees"] });
      toastSuccess(`รีเซ็ตสถานะเช็คอินทั้งหมดแล้ว (${res.resetCount} ที่นั่ง)`);
    },
    onError: (error) => {
      toastError(getApiErrorMessage(error, "ไม่สามารถรีเซ็ตสถานะเช็คอินได้"));
    },
  });
};
