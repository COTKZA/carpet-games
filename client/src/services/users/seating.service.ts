import { api, getApiErrorMessage } from "@/lib/api";
import { getSeatingSocket } from "@/lib/socket";
import type {
  CheckInResult,
  MySeatingResponse,
  PublicTablePreview,
} from "@/types/seating";
import { toastError, toastSuccess } from "@/utils/toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";

export const MY_SEATING_KEY = ["users", "seating", "me"] as const;

export const getPublicTablePreview = async (
  code: string,
  token?: string,
): Promise<PublicTablePreview> => {
  const res = await api.get<PublicTablePreview>(
    `/seating/preview/${encodeURIComponent(code)}`,
    {
      params: token ? { t: token } : undefined,
    },
  );
  return res.data;
};

export const usePublicTablePreview = (
  code: string | null | undefined,
  token?: string,
) => {
  return useQuery({
    queryKey: ["users", "seating", "preview", code ?? "", token ?? ""],
    queryFn: () => getPublicTablePreview(code!, token),
    enabled: Boolean(code),
    retry: false,
    staleTime: 30_000,
  });
};

export const getMySeating = async (): Promise<MySeatingResponse> => {
  const res = await api.get<MySeatingResponse>("/seating/me");
  return res.data;
};

export const useMySeating = () => {
  return useQuery({
    queryKey: MY_SEATING_KEY,
    queryFn: getMySeating,
    staleTime: 5_000,
  });
};

export const checkInByQr = async (payload: {
  tableCode: string;
  token: string;
}): Promise<CheckInResult> => {
  const res = await api.post<CheckInResult>("/seating/checkin", payload);
  return res.data;
};

export const useCheckInByQr = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: checkInByQr,
    onSuccess: (result) => {
      void queryClient.invalidateQueries({ queryKey: MY_SEATING_KEY });
      void queryClient.invalidateQueries({
        queryKey: ["admin", "seating", "overview"],
      });
      if (result.status === "checked_in") {
        toastSuccess(result.message);
      }
    },
    onError: (error) => {
      toastError(getApiErrorMessage(error, "ไม่สามารถเช็คอินได้ กรุณาลองใหม่"));
    },
  });
};

export function useTableRealtimeSync(
  tableCode: string | null | undefined,
  onUpdated?: () => void,
): { isConnected: boolean } {
  const queryClient = useQueryClient();
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!tableCode) return;
    const normalized = tableCode.trim().toUpperCase();
    const socket = getSeatingSocket();

    const handleConnect = () => {
      setIsConnected(true);
      socket.emit("seating:table_subscribe", { tableCode: normalized });
    };

    const handleDisconnect = () => {
      setIsConnected(false);
    };

    const handleTableUpdated = () => {
      void queryClient.invalidateQueries({ queryKey: MY_SEATING_KEY });
      onUpdated?.();
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("seating:table_updated", handleTableUpdated);
    socket.on("seating:all_updated", handleTableUpdated);

    if (socket.connected) {
      handleConnect();
    } else {
      socket.connect();
    }

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("seating:table_updated", handleTableUpdated);
      socket.off("seating:all_updated", handleTableUpdated);
      if (socket.connected) {
        socket.emit("seating:table_unsubscribe", { tableCode: normalized });
      }
    };
  }, [queryClient, tableCode, onUpdated]);

  return { isConnected };
}
