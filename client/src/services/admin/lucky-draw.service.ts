import { api, getApiErrorMessage } from "@/lib/api";
import { getGameSocket, getSeatingSocket } from "@/lib/socket";
import type {
  CreateLuckyParticipantPayload,
  CreateLuckyPrizePayload,
  ExecuteLuckyDrawPayload,
  ExecuteLuckyDrawResponse,
  LuckyEligibilityMode,
  LuckyEligibleResponse,
  LuckyParticipantRecord,
  LuckyPrize,
  LuckySelectableUsersResponse,
  LuckyWinner,
  UpdateLuckyParticipantPayload,
  UpdateLuckyPrizePayload,
} from "@/types/admin";
import { toastError, toastSuccess } from "@/utils/toast";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useEffect } from "react";

export const ADMIN_LUCKY_ELIGIBLE_KEY = [
  "admin",
  "lucky-draw",
  "eligible",
] as const;
export const ADMIN_LUCKY_PRIZES_KEY = [
  "admin",
  "lucky-draw",
  "prizes",
] as const;
export const ADMIN_LUCKY_WINNERS_KEY = [
  "admin",
  "lucky-draw",
  "winners",
] as const;
export const ADMIN_LUCKY_USERS_KEY = [
  "admin",
  "lucky-draw",
  "users",
] as const;

export interface GetLuckyEligibleParams {
  mode?: LuckyEligibilityMode;
  includeAllUsers?: boolean;
  roomId?: number | null;
  excludeAdmins?: boolean;
  excludePreviousWinners?: boolean;
  department?: string;
  search?: string;
  excludedUserIds?: number[];
  includedUserIds?: number[];
}

export const getLuckyEligible = async (
  params: GetLuckyEligibleParams = {},
): Promise<LuckyEligibleResponse> => {
  const res = await api.get<LuckyEligibleResponse>(
    "/admin/lucky-draw/eligible",
    {
      params: {
        mode: params.mode ?? "checked_in",
        excludeAdmins: params.excludeAdmins ?? true,
        excludePreviousWinners: params.excludePreviousWinners ?? true,
        ...(params.department && params.department !== "all"
          ? { department: params.department }
          : {}),
        ...(params.search?.trim() ? { search: params.search.trim() } : {}),
        ...(params.excludedUserIds && params.excludedUserIds.length > 0
          ? { excludedUserIds: params.excludedUserIds.join(",") }
          : {}),
        ...(params.includedUserIds && params.includedUserIds.length > 0
          ? { includedUserIds: params.includedUserIds.join(",") }
          : {}),
      },
    },
  );
  return res.data;
};

export interface GetLuckySelectableUsersParams {
  search?: string;
  department?: string;
}

export const getLuckySelectableUsers = async (
  params: GetLuckySelectableUsersParams = {},
): Promise<LuckySelectableUsersResponse> => {
  const res = await api.get<LuckySelectableUsersResponse>(
    "/admin/lucky-draw/users",
    {
      params: {
        ...(params.search?.trim() ? { search: params.search.trim() } : {}),
        ...(params.department && params.department !== "all"
          ? { department: params.department }
          : {}),
      },
    },
  );
  return res.data;
};

export const createLuckyParticipant = async (
  payload: CreateLuckyParticipantPayload,
): Promise<{ data: LuckyParticipantRecord; message: string }> => {
  const res = await api.post<{ data: LuckyParticipantRecord; message: string }>(
    "/admin/lucky-draw/participants",
    payload,
  );
  return res.data;
};

export const updateLuckyParticipant = async (params: {
  id: number;
  payload: UpdateLuckyParticipantPayload;
}): Promise<{ data: LuckyParticipantRecord; message: string }> => {
  const res = await api.patch<{
    data: LuckyParticipantRecord;
    message: string;
  }>(`/admin/lucky-draw/participants/${params.id}`, params.payload);
  return res.data;
};

export const deleteLuckyParticipant = async (
  id: number,
): Promise<{ data: { id: number }; message: string }> => {
  const res = await api.delete<{ data: { id: number }; message: string }>(
    `/admin/lucky-draw/participants/${id}`,
  );
  return res.data;
};

export const getLuckyPrizes = async (): Promise<LuckyPrize[]> => {
  const res = await api.get<{ data: LuckyPrize[] }>("/admin/lucky-draw/prizes");
  return res.data.data;
};

export const createLuckyPrize = async (
  payload: CreateLuckyPrizePayload,
): Promise<{ data: LuckyPrize; message: string }> => {
  const res = await api.post<{ data: LuckyPrize; message: string }>(
    "/admin/lucky-draw/prizes",
    payload,
  );
  return res.data;
};

export const updateLuckyPrize = async (params: {
  id: number;
  payload: UpdateLuckyPrizePayload;
}): Promise<{ data: LuckyPrize; message: string }> => {
  const res = await api.patch<{ data: LuckyPrize; message: string }>(
    `/admin/lucky-draw/prizes/${params.id}`,
    params.payload,
  );
  return res.data;
};

export const deleteLuckyPrize = async (
  id: number,
): Promise<{ data: { id: number }; message: string }> => {
  const res = await api.delete<{ data: { id: number }; message: string }>(
    `/admin/lucky-draw/prizes/${id}`,
  );
  return res.data;
};

export const executeLuckyDraw = async (
  payload: ExecuteLuckyDrawPayload,
): Promise<ExecuteLuckyDrawResponse> => {
  const res = await api.post<ExecuteLuckyDrawResponse>(
    "/admin/lucky-draw/draw",
    payload,
  );
  return res.data;
};

export const getLuckyWinners = async (
  prizeId?: number,
): Promise<LuckyWinner[]> => {
  const res = await api.get<{ data: LuckyWinner[] }>(
    "/admin/lucky-draw/winners",
    {
      params: prizeId ? { prizeId } : undefined,
    },
  );
  return res.data.data;
};

export const cancelLuckyWinner = async (
  drawId: number,
): Promise<{
  data: { drawId: number; status: "cancelled" };
  message: string;
}> => {
  const res = await api.patch<{
    data: { drawId: number; status: "cancelled" };
    message: string;
  }>(`/admin/lucky-draw/winners/${drawId}/cancel`);
  return res.data;
};

export const cancelLuckyWinnersBatch = async (
  drawIds: number[],
): Promise<{
  data: { cancelledCount: number; drawIds: number[] };
  message: string;
}> => {
  const res = await api.post<{
    data: { cancelledCount: number; drawIds: number[] };
    message: string;
  }>("/admin/lucky-draw/winners/cancel-batch", { drawIds });
  return res.data;
};

export const resetLuckyDraws = async (
  prizeId?: number,
): Promise<{ data: { deletedCount: number }; message: string }> => {
  const res = await api.post<{
    data: { deletedCount: number };
    message: string;
  }>("/admin/lucky-draw/reset", prizeId ? { prizeId } : {});
  return res.data;
};

export const useLuckyEligible = (params: GetLuckyEligibleParams = {}) => {
  const mode = params.mode ?? "checked_in";
  const excludeAdmins = params.excludeAdmins ?? true;
  const excludePreviousWinners = params.excludePreviousWinners ?? true;
  const department = params.department ?? "all";
  const search = params.search?.trim() ?? "";
  const excludedKey = (params.excludedUserIds ?? []).join(",");
  const includedKey = (params.includedUserIds ?? []).join(",");

  return useQuery({
    queryKey: [
      ...ADMIN_LUCKY_ELIGIBLE_KEY,
      {
        mode,
        excludeAdmins,
        excludePreviousWinners,
        department,
        search,
        excludedKey,
        includedKey,
      },
    ],
    queryFn: () =>
      getLuckyEligible({
        mode,
        excludeAdmins,
        excludePreviousWinners,
        department,
        search,
        excludedUserIds: params.excludedUserIds,
        includedUserIds: params.includedUserIds,
      }),
    placeholderData: keepPreviousData,
    refetchInterval: 15_000,
  });
};

export const useLuckySelectableUsers = (
  params: GetLuckySelectableUsersParams & { enabled?: boolean } = {},
) => {
  const search = params.search?.trim() ?? "";
  const department = params.department ?? "all";
  const enabled = params.enabled ?? true;

  return useQuery({
    queryKey: [...ADMIN_LUCKY_USERS_KEY, { search, department }],
    queryFn: () => getLuckySelectableUsers({ search, department }),
    placeholderData: keepPreviousData,
    enabled,
  });
};

export const useLuckyPrizes = () =>
  useQuery({
    queryKey: ADMIN_LUCKY_PRIZES_KEY,
    queryFn: getLuckyPrizes,
  });

export const useLuckyWinners = (prizeId?: number) =>
  useQuery({
    queryKey: [...ADMIN_LUCKY_WINNERS_KEY, { prizeId: prizeId ?? "all" }],
    queryFn: () => getLuckyWinners(prizeId),
  });

export const useCreateLuckyPrize = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createLuckyPrize,
    onSuccess: (res) => {
      toastSuccess(res.message || "เพิ่มของรางวัลสำเร็จ");
      void queryClient.invalidateQueries({ queryKey: ADMIN_LUCKY_PRIZES_KEY });
    },
    onError: (error) => {
      toastError(getApiErrorMessage(error, "ไม่สามารถเพิ่มของรางวัลได้"));
    },
  });
};

export const useUpdateLuckyPrize = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateLuckyPrize,
    onSuccess: (res) => {
      toastSuccess(res.message || "อัปเดตของรางวัลสำเร็จ");
      void queryClient.invalidateQueries({ queryKey: ADMIN_LUCKY_PRIZES_KEY });
    },
    onError: (error) => {
      toastError(getApiErrorMessage(error, "ไม่สามารถอัปเดตของรางวัลได้"));
    },
  });
};

export const useDeleteLuckyPrize = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteLuckyPrize,
    onSuccess: (res) => {
      toastSuccess(res.message || "ลบของรางวัลสำเร็จ");
      void queryClient.invalidateQueries({ queryKey: ADMIN_LUCKY_PRIZES_KEY });
      void queryClient.invalidateQueries({ queryKey: ADMIN_LUCKY_WINNERS_KEY });
    },
    onError: (error) => {
      toastError(getApiErrorMessage(error, "ไม่สามารถลบของรางวัลได้"));
    },
  });
};

export const useExecuteLuckyDraw = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: executeLuckyDraw,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ADMIN_LUCKY_ELIGIBLE_KEY,
      });
      void queryClient.invalidateQueries({ queryKey: ADMIN_LUCKY_USERS_KEY });
      void queryClient.invalidateQueries({ queryKey: ADMIN_LUCKY_PRIZES_KEY });
      void queryClient.invalidateQueries({ queryKey: ADMIN_LUCKY_WINNERS_KEY });
    },
    onError: (error) => {
      toastError(getApiErrorMessage(error, "ไม่สามารถสุ่มรางวัลได้"));
    },
  });
};

export const useCancelLuckyWinner = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cancelLuckyWinner,
    onSuccess: (res) => {
      toastSuccess(res.message || "ยกเลิกผลรางวัลสำเร็จ");
      void queryClient.invalidateQueries({
        queryKey: ADMIN_LUCKY_ELIGIBLE_KEY,
      });
      void queryClient.invalidateQueries({ queryKey: ADMIN_LUCKY_USERS_KEY });
      void queryClient.invalidateQueries({ queryKey: ADMIN_LUCKY_PRIZES_KEY });
      void queryClient.invalidateQueries({ queryKey: ADMIN_LUCKY_WINNERS_KEY });
    },
    onError: (error) => {
      toastError(getApiErrorMessage(error, "ไม่สามารถยกเลิกผลรางวัลได้"));
    },
  });
};

export const useCancelLuckyWinnersBatch = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cancelLuckyWinnersBatch,
    onSuccess: (res) => {
      toastSuccess(res.message || "ยกเลิกและคืนสิทธิ์รางวัลสำเร็จ");
      void queryClient.invalidateQueries({
        queryKey: ADMIN_LUCKY_ELIGIBLE_KEY,
      });
      void queryClient.invalidateQueries({ queryKey: ADMIN_LUCKY_USERS_KEY });
      void queryClient.invalidateQueries({ queryKey: ADMIN_LUCKY_PRIZES_KEY });
      void queryClient.invalidateQueries({ queryKey: ADMIN_LUCKY_WINNERS_KEY });
    },
    onError: (error) => {
      toastError(getApiErrorMessage(error, "ไม่สามารถยกเลิกผลรางวัลได้"));
    },
  });
};

export const useResetLuckyDraws = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: resetLuckyDraws,
    onSuccess: (res) => {
      toastSuccess(res.message || "รีเซ็ตประวัติการสุ่มสำเร็จ");
      void queryClient.invalidateQueries({
        queryKey: ADMIN_LUCKY_ELIGIBLE_KEY,
      });
      void queryClient.invalidateQueries({ queryKey: ADMIN_LUCKY_USERS_KEY });
      void queryClient.invalidateQueries({ queryKey: ADMIN_LUCKY_PRIZES_KEY });
      void queryClient.invalidateQueries({ queryKey: ADMIN_LUCKY_WINNERS_KEY });
    },
    onError: (error) => {
      toastError(getApiErrorMessage(error, "ไม่สามารถรีเซ็ตประวัติการสุ่มได้"));
    },
  });
};

export const useCreateLuckyParticipant = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createLuckyParticipant,
    onSuccess: (res) => {
      toastSuccess(res.message || "เพิ่มรายชื่อผู้มีสิทธิ์สำเร็จ");
      void queryClient.invalidateQueries({
        queryKey: ADMIN_LUCKY_ELIGIBLE_KEY,
      });
      void queryClient.invalidateQueries({ queryKey: ["admin", "employees"] });
    },
    onError: (error) => {
      toastError(getApiErrorMessage(error, "ไม่สามารถเพิ่มรายชื่อได้"));
    },
  });
};

export const useUpdateLuckyParticipant = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateLuckyParticipant,
    onSuccess: (res) => {
      toastSuccess(res.message || "อัปเดตข้อมูลรายชื่อสำเร็จ");
      void queryClient.invalidateQueries({
        queryKey: ADMIN_LUCKY_ELIGIBLE_KEY,
      });
      void queryClient.invalidateQueries({ queryKey: ADMIN_LUCKY_WINNERS_KEY });
      void queryClient.invalidateQueries({ queryKey: ["admin", "employees"] });
    },
    onError: (error) => {
      toastError(getApiErrorMessage(error, "ไม่สามารถอัปเดตข้อมูลรายชื่อได้"));
    },
  });
};

export const useDeleteLuckyParticipant = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteLuckyParticipant,
    onSuccess: (res) => {
      toastSuccess(res.message || "ลบรายชื่อสำเร็จ");
      void queryClient.invalidateQueries({
        queryKey: ADMIN_LUCKY_ELIGIBLE_KEY,
      });
      void queryClient.invalidateQueries({ queryKey: ADMIN_LUCKY_WINNERS_KEY });
      void queryClient.invalidateQueries({ queryKey: ["admin", "employees"] });
    },
    onError: (error) => {
      toastError(getApiErrorMessage(error, "ไม่สามารถลบรายชื่อได้"));
    },
  });
};

export function useAdminPresenceSync() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const gameSocket = getGameSocket();
    const seatingSocket = getSeatingSocket();

    const subscribeGame = () => {
      gameSocket.emit("admin:presence_subscribe");
    };

    const subscribeSeating = () => {
      seatingSocket.emit("seating:admin_subscribe");
    };

    const handlePoolUpdated = () => {
      void queryClient.invalidateQueries({
        queryKey: ADMIN_LUCKY_ELIGIBLE_KEY,
      });
      void queryClient.invalidateQueries({
        queryKey: ADMIN_LUCKY_USERS_KEY,
      });
    };

    gameSocket.on("connect", subscribeGame);
    gameSocket.on("presence:updated", handlePoolUpdated);
    gameSocket.on("rooms:updated", handlePoolUpdated);

    seatingSocket.on("connect", subscribeSeating);
    seatingSocket.on("seating:overview_updated", handlePoolUpdated);
    seatingSocket.on("seating:all_updated", handlePoolUpdated);

    if (gameSocket.connected) {
      subscribeGame();
    } else {
      gameSocket.connect();
    }

    if (seatingSocket.connected) {
      subscribeSeating();
    } else {
      seatingSocket.connect();
    }

    return () => {
      gameSocket.off("connect", subscribeGame);
      gameSocket.off("presence:updated", handlePoolUpdated);
      gameSocket.off("rooms:updated", handlePoolUpdated);
      if (gameSocket.connected) {
        gameSocket.emit("admin:presence_unsubscribe");
      }

      seatingSocket.off("connect", subscribeSeating);
      seatingSocket.off("seating:overview_updated", handlePoolUpdated);
      seatingSocket.off("seating:all_updated", handlePoolUpdated);
      if (seatingSocket.connected) {
        seatingSocket.emit("seating:admin_unsubscribe");
      }
    };
  }, [queryClient]);
}
