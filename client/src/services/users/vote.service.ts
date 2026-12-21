import { api, getApiErrorMessage, resolveUploadImageUrl } from "@/lib/api";
import { getVoteSocket } from "@/lib/socket";
import type { MyVoteRecord, UserVoteStateResponse } from "@/types/vote";
import { toastError, toastSuccess } from "@/utils/toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";

export const USER_VOTE_KEY = ["users", "vote"] as const;

export const resolveVoteImageUrl = resolveUploadImageUrl;

export const getUserVoteState = async (): Promise<UserVoteStateResponse> => {
  const res = await api.get<UserVoteStateResponse>("/vote");
  return res.data;
};

export const useUserVoteState = () => {
  return useQuery({
    queryKey: USER_VOTE_KEY,
    queryFn: getUserVoteState,
    staleTime: 10_000,
  });
};

export function useUserVoteRealtimeSync(): { isConnected: boolean } {
  const queryClient = useQueryClient();
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const socket = getVoteSocket();

    const handleConnect = () => {
      setIsConnected(true);
      socket.emit("vote:subscribe");
    };

    const handleDisconnect = () => {
      setIsConnected(false);
    };

    const handleStateUpdated = () => {
      void queryClient.invalidateQueries({ queryKey: USER_VOTE_KEY });
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("vote:state_updated", handleStateUpdated);

    if (socket.connected) {
      handleConnect();
    } else {
      socket.connect();
    }

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("vote:state_updated", handleStateUpdated);
      if (socket.connected) {
        socket.emit("vote:unsubscribe");
      }
    };
  }, [queryClient]);

  return { isConnected };
}

interface CastVoteAck {
  ok: boolean;
  myVote?: MyVoteRecord;
  message?: string;
}

const castVoteViaSocketOrRest = async (
  candidateId: number,
): Promise<MyVoteRecord> => {
  const socket = getVoteSocket();

  if (socket.connected) {
    return await new Promise<MyVoteRecord>((resolve, reject) => {
      const timeout = window.setTimeout(() => {
        void api
          .post<{ myVote: MyVoteRecord }>("/vote/cast", { candidateId })
          .then((res) => resolve(res.data.myVote))
          .catch((err) => reject(err));
      }, 4000);

      socket.emit(
        "vote:cast",
        { candidateId },
        (ack: CastVoteAck | undefined) => {
          window.clearTimeout(timeout);
          if (ack?.ok && ack.myVote) {
            resolve(ack.myVote);
          } else {
            reject(
              new Error(ack?.message || "ไม่สามารถบันทึกคะแนนโหวตได้"),
            );
          }
        },
      );
    });
  }

  const res = await api.post<{ myVote: MyVoteRecord }>("/vote/cast", {
    candidateId,
  });
  return res.data.myVote;
};

export const useCastVote = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: castVoteViaSocketOrRest,
    onSuccess: (myVote) => {
      queryClient.setQueryData<UserVoteStateResponse | undefined>(
        USER_VOTE_KEY,
        (prev) => (prev ? { ...prev, myVote } : prev),
      );
      void queryClient.invalidateQueries({ queryKey: USER_VOTE_KEY });
      toastSuccess("บันทึกคะแนนโหวตของคุณเรียบร้อยแล้ว");
    },
    onError: (error) => {
      toastError(getApiErrorMessage(error, "ไม่สามารถบันทึกคะแนนโหวตได้"));
      void queryClient.invalidateQueries({ queryKey: USER_VOTE_KEY });
    },
  });
};
