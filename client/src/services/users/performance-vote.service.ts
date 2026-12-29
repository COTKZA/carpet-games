import { api, getApiErrorMessage } from "@/lib/api";
import { getPerformanceVoteSocket } from "@/lib/socket";
import type {
  MyPerformanceVote,
  PerformancePublicState,
  PerformanceVoterState,
} from "@/types/performance-vote";
import { toastError } from "@/utils/toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

const VOTER_STATE_KEY = ["performance-vote"] as const;

export const usePerformanceVoterState = () => {
  return useQuery({
    queryKey: VOTER_STATE_KEY,
    queryFn: async (): Promise<PerformanceVoterState> => {
      const res = await api.get<PerformanceVoterState>("/performance-vote");
      return res.data;
    },
  });
};

/**
 * เริ่มเชื่อมต่อหลังโหลดสถานะครั้งแรกแล้ว เพื่อให้ได้คุกกี้ประจำเครื่องก่อน
 * และโหลดซ้ำทุกครั้งที่ต่อใหม่ เผื่อพลาดข้อความตอนมือถือหลุด
 */
export function usePerformanceVoterRealtimeSync(enabled: boolean) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!enabled) return;
    const socket = getPerformanceVoteSocket();

    const reload = () => {
      void queryClient.invalidateQueries({ queryKey: VOTER_STATE_KEY });
    };
    const handleState = (state: PerformancePublicState) => {
      queryClient.setQueryData<PerformanceVoterState>(
        VOTER_STATE_KEY,
        (prev) => (prev ? { ...prev, ...state } : prev),
      );
    };

    socket.on("connect", reload);
    socket.on("performance:state", handleState);
    socket.on("performance:votes_reset", reload);
    socket.connect();

    return () => {
      socket.off("connect", reload);
      socket.off("performance:state", handleState);
      socket.off("performance:votes_reset", reload);
    };
  }, [enabled, queryClient]);
}

export const useSubmitPerformanceVote = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (vote: MyPerformanceVote): Promise<MyPerformanceVote> => {
      const res = await api.post<{ myVote: MyPerformanceVote }>(
        "/performance-vote",
        vote,
      );
      return res.data.myVote;
    },
    onSuccess: (myVote) => {
      queryClient.setQueryData<PerformanceVoterState>(
        VOTER_STATE_KEY,
        (prev) => (prev ? { ...prev, myVote } : prev),
      );
    },
    onError: (error) => {
      toastError(getApiErrorMessage(error, "ส่งโหวตไม่สำเร็จ กรุณาลองใหม่"));
      // ถ้าโหวตเข้าไปแล้วแต่คำตอบหาย หน้าจอจะเปลี่ยนเป็นโหวตแล้วเอง
      void queryClient.invalidateQueries({ queryKey: VOTER_STATE_KEY });
    },
  });
};
