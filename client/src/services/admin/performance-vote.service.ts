import { api, getApiErrorMessage } from "@/lib/api";
import { getPerformanceVoteSocket } from "@/lib/socket";
import type {
  PerformanceResults,
  PerformanceVoteQr,
} from "@/types/performance-vote";
import { toastError, toastSuccess } from "@/utils/toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";

const RESULTS_KEY = ["admin", "performance-vote", "results"] as const;
const BASE_PATH = "/admin/performance-vote";

export const usePerformanceResults = () => {
  return useQuery({
    queryKey: RESULTS_KEY,
    queryFn: async (): Promise<PerformanceResults> => {
      const res = await api.get<PerformanceResults>(`${BASE_PATH}/results`);
      return res.data;
    },
  });
};

export function usePerformanceResultsRealtimeSync(): { isConnected: boolean } {
  const queryClient = useQueryClient();
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const socket = getPerformanceVoteSocket();

    const handleConnect = () => {
      setIsConnected(true);
      socket.emit("performance:admin_subscribe");
    };
    const handleDisconnect = () => setIsConnected(false);
    const handleResults = (results: PerformanceResults) => {
      queryClient.setQueryData(RESULTS_KEY, results);
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("performance:results", handleResults);

    if (socket.connected) {
      handleConnect();
    } else {
      socket.connect();
    }

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("performance:results", handleResults);
      if (socket.connected) {
        socket.emit("performance:admin_unsubscribe");
      }
    };
  }, [queryClient]);

  return { isConnected };
}

export const usePerformanceVoteQr = (baseUrl: string) => {
  return useQuery({
    queryKey: ["admin", "performance-vote", "qr", baseUrl],
    queryFn: async (): Promise<PerformanceVoteQr> => {
      const res = await api.get<PerformanceVoteQr>(`${BASE_PATH}/qr`, {
        params: { baseUrl },
      });
      return res.data;
    },
    staleTime: Infinity,
  });
};

function usePerformanceMutation<TVariables>(
  mutationFn: (variables: TVariables) => Promise<unknown>,
  successMessage: (variables: TVariables) => string,
  errorMessage: string,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: RESULTS_KEY });
      toastSuccess(successMessage(variables));
    },
    onError: (error) => {
      toastError(getApiErrorMessage(error, errorMessage));
    },
  });
}

export const useSetPerformanceVoteOpen = () =>
  usePerformanceMutation(
    (isOpen: boolean) => api.patch(`${BASE_PATH}/settings`, { isOpen }),
    (isOpen) => (isOpen ? "เปิดโหวตการแสดงแล้ว" : "ปิดโหวตการแสดงแล้ว"),
    "ไม่สามารถเปลี่ยนสถานะการโหวตได้",
  );

export const useSavePerformanceTeam = () =>
  usePerformanceMutation(
    ({ id, formData }: { id?: number; formData: FormData }) =>
      id === undefined
        ? api.post(`${BASE_PATH}/teams`, formData)
        : api.patch(`${BASE_PATH}/teams/${id}`, formData),
    ({ id }) => (id === undefined ? "เพิ่มทีมแล้ว" : "บันทึกการแก้ไขทีมแล้ว"),
    "ไม่สามารถบันทึกทีมได้",
  );

export const useDeletePerformanceTeam = () =>
  usePerformanceMutation(
    (id: number) => api.delete(`${BASE_PATH}/teams/${id}`),
    () => "ลบทีมแล้ว",
    "ไม่สามารถลบทีมได้",
  );

export const useResetPerformanceVotes = () =>
  usePerformanceMutation(
    () => api.post(`${BASE_PATH}/reset`),
    () => "ล้างคะแนนโหวตการแสดงแล้ว",
    "ไม่สามารถล้างคะแนนได้",
  );
