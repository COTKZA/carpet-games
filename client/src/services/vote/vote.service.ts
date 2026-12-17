import { api, getApiErrorMessage } from "@/lib/api";
import { getVoteSocket } from "@/lib/socket";
import type {
  AdminVoteResultsResponse,
  MyVoteRecord,
  UpdateVoteSettingsPayload,
  UserVoteStateResponse,
  VoteCandidatePublic,
  VoteSettings,
} from "@/types/vote";
import { toastError, toastSuccess } from "@/utils/toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL ?? "";

export const USER_VOTE_KEY = ["users", "vote"] as const;
export const ADMIN_VOTE_RESULTS_KEY = ["admin", "vote", "results"] as const;

export function resolveVoteImageUrl(imageUrl: string): string {
  if (
    imageUrl.startsWith("http://") ||
    imageUrl.startsWith("https://") ||
    imageUrl.startsWith("blob:") ||
    imageUrl.startsWith("data:")
  ) {
    return imageUrl;
  }
  return `${API_URL}${imageUrl}`;
}

export const getUserVoteState = async (): Promise<UserVoteStateResponse> => {
  const res = await api.get<UserVoteStateResponse>("/vote");
  return res.data;
};

export const getAdminVoteResults =
  async (): Promise<AdminVoteResultsResponse> => {
    const res = await api.get<AdminVoteResultsResponse>("/admin/vote/results");
    return res.data;
  };

export const useUserVoteState = () => {
  return useQuery({
    queryKey: USER_VOTE_KEY,
    queryFn: getUserVoteState,
    staleTime: 10_000,
  });
};

export const useAdminVoteResults = () => {
  return useQuery({
    queryKey: ADMIN_VOTE_RESULTS_KEY,
    queryFn: getAdminVoteResults,
    staleTime: 5_000,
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

export function useAdminVoteRealtimeSync(): { isConnected: boolean } {
  const queryClient = useQueryClient();
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const socket = getVoteSocket();

    const handleConnect = () => {
      setIsConnected(true);
      socket.emit("vote:admin_subscribe");
    };

    const handleDisconnect = () => {
      setIsConnected(false);
    };

    const handleResultsUpdated = (payload: AdminVoteResultsResponse) => {
      queryClient.setQueryData(ADMIN_VOTE_RESULTS_KEY, payload);
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("vote:results_updated", handleResultsUpdated);

    if (socket.connected) {
      handleConnect();
    } else {
      socket.connect();
    }

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("vote:results_updated", handleResultsUpdated);
      if (socket.connected) {
        socket.emit("vote:admin_unsubscribe");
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

export const useUpdateVoteSettings = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (
      payload: UpdateVoteSettingsPayload,
    ): Promise<VoteSettings> => {
      const res = await api.patch<VoteSettings>(
        "/admin/vote/settings",
        payload,
      );
      return res.data;
    },
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: ADMIN_VOTE_RESULTS_KEY });
      void queryClient.invalidateQueries({ queryKey: USER_VOTE_KEY });
      if (variables.isOpen !== undefined && variables.title === undefined) {
        toastSuccess(
          variables.isOpen ? "เปิดรับโหวตเรียบร้อยแล้ว" : "ปิดรับโหวตเรียบร้อยแล้ว",
        );
      } else {
        toastSuccess("บันทึกการตั้งค่าการโหวตเรียบร้อยแล้ว");
      }
    },
    onError: (error) => {
      toastError(
        getApiErrorMessage(error, "ไม่สามารถบันทึกการตั้งค่าการโหวตได้"),
      );
    },
  });
};

export const useCreateVoteCandidate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (formData: FormData): Promise<VoteCandidatePublic> => {
      const res = await api.post<VoteCandidatePublic>(
        "/admin/vote/candidates",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        },
      );
      return res.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ADMIN_VOTE_RESULTS_KEY });
      void queryClient.invalidateQueries({ queryKey: USER_VOTE_KEY });
      toastSuccess("เพิ่มผู้เข้าโหวตและอัปโหลดรูป (.webp) เรียบร้อยแล้ว");
    },
    onError: (error) => {
      toastError(getApiErrorMessage(error, "ไม่สามารถเพิ่มผู้เข้าโหวตได้"));
    },
  });
};

export const useUpdateVoteCandidate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      formData,
    }: {
      id: number;
      formData: FormData;
    }): Promise<VoteCandidatePublic> => {
      const res = await api.patch<VoteCandidatePublic>(
        `/admin/vote/candidates/${id}`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        },
      );
      return res.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ADMIN_VOTE_RESULTS_KEY });
      void queryClient.invalidateQueries({ queryKey: USER_VOTE_KEY });
      toastSuccess("อัปเดตข้อมูลผู้เข้าโหวตเรียบร้อยแล้ว");
    },
    onError: (error) => {
      toastError(getApiErrorMessage(error, "ไม่สามารถแก้ไขผู้เข้าโหวตได้"));
    },
  });
};

export const useDeleteVoteCandidate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number): Promise<{ deleted: boolean; id: number }> => {
      const res = await api.delete<{ deleted: boolean; id: number }>(
        `/admin/vote/candidates/${id}`,
      );
      return res.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ADMIN_VOTE_RESULTS_KEY });
      void queryClient.invalidateQueries({ queryKey: USER_VOTE_KEY });
      toastSuccess("ลบผู้เข้าโหวตเรียบร้อยแล้ว");
    },
    onError: (error) => {
      toastError(getApiErrorMessage(error, "ไม่สามารถลบผู้เข้าโหวตได้"));
    },
  });
};

export const useResetVotes = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (): Promise<{ reset: boolean; deletedCount: number }> => {
      const res = await api.post<{ reset: boolean; deletedCount: number }>(
        "/admin/vote/reset",
      );
      return res.data;
    },
    onSuccess: (res) => {
      void queryClient.invalidateQueries({ queryKey: ADMIN_VOTE_RESULTS_KEY });
      void queryClient.invalidateQueries({ queryKey: USER_VOTE_KEY });
      toastSuccess(`รีเซ็ตผลโหวตทั้งหมดเรียบร้อยแล้ว (${res.deletedCount} คะแนน)`);
    },
    onError: (error) => {
      toastError(getApiErrorMessage(error, "ไม่สามารถรีเซ็ตผลโหวตได้"));
    },
  });
};
