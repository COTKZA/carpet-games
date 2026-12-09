import {
  LuckyDrawStageContext,
  type LuckyDrawStageContextValue,
} from "@/contexts/luckyDrawStageStore";
import { useFullscreen } from "@/hooks/useFullscreen";
import { soundManager } from "@/lib/lucky-draw/sound";
import type { LuckyStageSettings, PrizeTier } from "@/types/lucky-draw";
import {
  inferDefaultPrizeTier,
  toStageParticipant,
} from "@/utils/luckyDrawHelpers";
import {
  useAdminPresenceSync,
  useCancelLuckyWinner,
  useCancelLuckyWinnersBatch,
  useCreateLuckyParticipant,
  useCreateLuckyPrize,
  useDeleteLuckyParticipant,
  useDeleteLuckyPrize,
  useExecuteLuckyDraw,
  useLuckyEligible,
  useLuckyPrizes,
  useLuckyWinners,
  useResetLuckyDraws,
  useUpdateLuckyParticipant,
  useUpdateLuckyPrize,
} from "@/services/admin/lucky-draw.service";
import type {
  AdminRoom,
  CreateLuckyParticipantPayload,
  CreateLuckyPrizePayload,
  LuckyEligibilityMode,
  LuckyEligibleSummary,
  LuckyParticipantRecord,
  LuckyPrize,
  LuckyWinner,
  UpdateLuckyParticipantPayload,
  UpdateLuckyPrizePayload,
} from "@/types/admin";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

const STORAGE_KEY = "cmt_lucky_draw_stage_settings_v1";

const DEFAULT_SETTINGS: LuckyStageSettings = {
  themeMode: "dark",
  muted: false,
  volume: 0.85,
  windDurationSec: 6,
  batchSize: 1,
  claimCountdownSec: 10,
  prizeTiers: {},
};

interface PersistedPreferences {
  settings: LuckyStageSettings;
  disqualifiedUserIds: number[];
  manualIncludedUserIds: number[];
}

function loadPreferences(): PersistedPreferences {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        settings: { ...DEFAULT_SETTINGS },
        disqualifiedUserIds: [],
        manualIncludedUserIds: [],
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedPreferences>;
    return {
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings ?? {}),
        prizeTiers: { ...(parsed.settings?.prizeTiers ?? {}) },
      },
      disqualifiedUserIds: Array.isArray(parsed.disqualifiedUserIds)
        ? parsed.disqualifiedUserIds.filter(
            (id): id is number => typeof id === "number" && Number.isFinite(id),
          )
        : [],
      manualIncludedUserIds: Array.isArray(parsed.manualIncludedUserIds)
        ? parsed.manualIncludedUserIds.filter(
            (id): id is number => typeof id === "number" && Number.isFinite(id),
          )
        : [],
    };
  } catch {
    return {
      settings: { ...DEFAULT_SETTINGS },
      disqualifiedUserIds: [],
      manualIncludedUserIds: [],
    };
  }
}

interface LuckyDrawStageProviderProps {
  rooms: AdminRoom[];
  children: ReactNode;
}

export function LuckyDrawStageProvider({
  rooms,
  children,
}: LuckyDrawStageProviderProps) {
  useAdminPresenceSync();

  const [initialPrefs] = useState<PersistedPreferences>(() => loadPreferences());
  const [settings, setSettings] = useState<LuckyStageSettings>(
    initialPrefs.settings,
  );
  const [disqualifiedUserIds, setDisqualifiedUserIds] = useState<number[]>(
    initialPrefs.disqualifiedUserIds,
  );
  const [manualIncludedUserIds, setManualIncludedUserIds] = useState<number[]>(
    initialPrefs.manualIncludedUserIds,
  );

  const [mode, setMode] = useState<LuckyEligibilityMode>("both");
  const [includeAllUsers, setIncludeAllUsers] = useState<boolean>(false);
  const [roomId, setRoomId] = useState<number | null>(null);
  const [department, setDepartment] = useState<string>("all");
  const [excludeAdmins, setExcludeAdmins] = useState<boolean>(true);
  const [excludePreviousWinners, setExcludePreviousWinners] =
    useState<boolean>(true);
  const [selectedPrizeId, setSelectedPrizeId] = useState<number | null>(null);
  const [bigScreenMode, setBigScreenMode] = useState<boolean>(false);

  const { isFullscreen, toggleFullscreen } = useFullscreen();

  // Persist stage settings & disqualified/manual lists to localStorage
  useEffect(() => {
    try {
      const payload: PersistedPreferences = {
        settings,
        disqualifiedUserIds,
        manualIncludedUserIds,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings, disqualifiedUserIds, manualIncludedUserIds]);

  // Sync Howler audio mute & volume
  useEffect(() => {
    soundManager.setMuted(settings.muted);
    soundManager.setVolume(settings.volume);
  }, [settings.muted, settings.volume]);

  const { data: eligibleRes, isLoading: isEligibleLoading } = useLuckyEligible({
    mode,
    includeAllUsers,
    roomId: includeAllUsers || mode === "online" ? null : roomId,
    excludeAdmins,
    excludePreviousWinners,
    department,
    excludedUserIds: disqualifiedUserIds,
    includedUserIds: manualIncludedUserIds,
  });

  const { data: prizes = [], isLoading: isPrizesLoading } = useLuckyPrizes();
  const { data: winners = [], isLoading: isWinnersLoading } = useLuckyWinners();

  const executeDrawMutation = useExecuteLuckyDraw();
  const createPrizeMutation = useCreateLuckyPrize();
  const updatePrizeMutation = useUpdateLuckyPrize();
  const deletePrizeMutation = useDeleteLuckyPrize();
  const cancelWinnerMutation = useCancelLuckyWinner();
  const cancelBatchMutation = useCancelLuckyWinnersBatch();
  const resetDrawsMutation = useResetLuckyDraws();
  const createParticipantMutation = useCreateLuckyParticipant();
  const updateParticipantMutation = useUpdateLuckyParticipant();
  const deleteParticipantMutation = useDeleteLuckyParticipant();

  const eligibleUsers = useMemo(
    () => eligibleRes?.data ?? [],
    [eligibleRes?.data],
  );
  const summary: LuckyEligibleSummary = useMemo(
    () =>
      eligibleRes?.summary ?? {
        totalOnline: 0,
        totalParticipants: 0,
        totalCombined: 0,
        eligibleCount: 0,
        confirmedWinnersCount: 0,
        departments: [],
      },
    [eligibleRes?.summary],
  );

  const stageParticipants = useMemo(
    () => eligibleUsers.map(toStageParticipant),
    [eligibleUsers],
  );

  const activePrizes = useMemo(
    () => prizes.filter((p) => p.isActive),
    [prizes],
  );

  const resolvedSelectedPrizeId = useMemo(() => {
    if (
      selectedPrizeId !== null &&
      activePrizes.some((p) => p.id === selectedPrizeId)
    ) {
      return selectedPrizeId;
    }
    return (
      activePrizes.find((p) => p.remainingCount > 0)?.id ??
      activePrizes[0]?.id ??
      null
    );
  }, [activePrizes, selectedPrizeId]);

  const activePrize = useMemo(
    () => activePrizes.find((p) => p.id === resolvedSelectedPrizeId) ?? null,
    [activePrizes, resolvedSelectedPrizeId],
  );

  const confirmedWinners = useMemo(
    () => winners.filter((w) => w.status === "confirmed"),
    [winners],
  );

  const getPrizeTier = useCallback(
    (prizeId: number, prizeName?: string): PrizeTier => {
      const configured = settings.prizeTiers[prizeId];
      if (configured) return configured;
      const foundName =
        prizeName ?? prizes.find((p) => p.id === prizeId)?.name ?? "";
      return inferDefaultPrizeTier(foundName);
    },
    [prizes, settings.prizeTiers],
  );

  const setPrizeTier = useCallback((prizeId: number, tier: PrizeTier) => {
    setSettings((prev) => ({
      ...prev,
      prizeTiers: {
        ...prev.prizeTiers,
        [prizeId]: tier,
      },
    }));
  }, []);

  const updateSettings = useCallback((partial: Partial<LuckyStageSettings>) => {
    setSettings((prev) => ({
      ...prev,
      ...partial,
    }));
  }, []);

  const disqualifyUsers = useCallback((userIds: number[]) => {
    if (userIds.length === 0) return;
    setDisqualifiedUserIds((prev) => {
      const next = new Set(prev);
      for (const id of userIds) {
        next.add(id);
      }
      return Array.from(next);
    });
  }, []);

  const restoreDisqualifiedUser = useCallback((userId: number) => {
    setDisqualifiedUserIds((prev) => prev.filter((id) => id !== userId));
  }, []);

  const clearDisqualifiedUsers = useCallback(() => {
    setDisqualifiedUserIds([]);
  }, []);

  const addManualParticipants = useCallback(
    (userIds: number[]): number => {
      const validIds = Array.from(
        new Set(
          userIds.filter((id) => Number.isInteger(id) && id > 0),
        ),
      );
      if (validIds.length === 0) return 0;

      const existingManualSet = new Set(manualIncludedUserIds);
      const disqualifiedSet = new Set(disqualifiedUserIds);
      const addedCount = validIds.filter(
        (id) => !existingManualSet.has(id) || disqualifiedSet.has(id),
      ).length;

      setManualIncludedUserIds((prev) => {
        const next = new Set(prev);
        for (const id of validIds) {
          next.add(id);
        }
        return Array.from(next);
      });

      const validIdSet = new Set(validIds);
      setDisqualifiedUserIds((prev) =>
        prev.some((id) => validIdSet.has(id))
          ? prev.filter((id) => !validIdSet.has(id))
          : prev,
      );

      return addedCount;
    },
    [disqualifiedUserIds, manualIncludedUserIds],
  );

  const advanceToNextAvailablePrize = useCallback(
    (depletedPrizeId: number) => {
      const nextAvailable = activePrizes.find(
        (p) => p.id !== depletedPrizeId && p.remainingCount > 0,
      );
      if (nextAvailable) {
        setSelectedPrizeId(nextAvailable.id);
      }
    },
    [activePrizes],
  );

  const executeDraw = useCallback(
    async (count: number): Promise<LuckyWinner[] | null> => {
      if (!resolvedSelectedPrizeId) return null;
      try {
        const res = await executeDrawMutation.mutateAsync({
          prizeId: resolvedSelectedPrizeId,
          count,
          mode,
          includeAllUsers,
          roomId: includeAllUsers || mode === "online" ? null : roomId,
          excludeAdmins,
          excludePreviousWinners,
          department: department === "all" ? undefined : department,
          excludedUserIds:
            disqualifiedUserIds.length > 0 ? disqualifiedUserIds : undefined,
          includedUserIds:
            manualIncludedUserIds.length > 0
              ? manualIncludedUserIds
              : undefined,
        });
        return res.data.winners;
      } catch {
        return null;
      }
    },
    [
      department,
      disqualifiedUserIds,
      excludeAdmins,
      excludePreviousWinners,
      executeDrawMutation,
      includeAllUsers,
      manualIncludedUserIds,
      mode,
      resolvedSelectedPrizeId,
      roomId,
    ],
  );

  const cancelWinner = useCallback(
    async (drawId: number) => {
      await cancelWinnerMutation.mutateAsync(drawId);
    },
    [cancelWinnerMutation],
  );

  const cancelWinnersBatch = useCallback(
    async (drawIds: number[]) => {
      if (drawIds.length === 0) return;
      await cancelBatchMutation.mutateAsync(drawIds);
    },
    [cancelBatchMutation],
  );

  const createPrize = useCallback(
    async (payload: CreateLuckyPrizePayload): Promise<LuckyPrize | null> => {
      try {
        const res = await createPrizeMutation.mutateAsync(payload);
        return res.data;
      } catch {
        return null;
      }
    },
    [createPrizeMutation],
  );

  const updatePrize = useCallback(
    async (id: number, payload: UpdateLuckyPrizePayload): Promise<boolean> => {
      try {
        await updatePrizeMutation.mutateAsync({ id, payload });
        return true;
      } catch {
        return false;
      }
    },
    [updatePrizeMutation],
  );

  const deletePrize = useCallback(
    async (id: number): Promise<boolean> => {
      try {
        await deletePrizeMutation.mutateAsync(id);
        return true;
      } catch {
        return false;
      }
    },
    [deletePrizeMutation],
  );

  const movePrizeOrder = useCallback(
    async (prizeId: number, direction: "up" | "down") => {
      const idx = prizes.findIndex((p) => p.id === prizeId);
      if (idx === -1) return;
      const targetIdx = direction === "up" ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prizes.length) return;

      const reordered = [...prizes];
      const temp = reordered[idx]!;
      reordered[idx] = reordered[targetIdx]!;
      reordered[targetIdx] = temp;

      await Promise.all([
        updatePrizeMutation.mutateAsync({
          id: reordered[idx]!.id,
          payload: { sortOrder: idx },
        }),
        updatePrizeMutation.mutateAsync({
          id: reordered[targetIdx]!.id,
          payload: { sortOrder: targetIdx },
        }),
      ]);
    },
    [prizes, updatePrizeMutation],
  );

  const resetAllDraws = useCallback(
    async (prizeId?: number) => {
      await resetDrawsMutation.mutateAsync(prizeId);
      if (!prizeId) {
        setDisqualifiedUserIds([]);
      }
    },
    [resetDrawsMutation],
  );

  const createParticipant = useCallback(
    async (
      payload: CreateLuckyParticipantPayload,
    ): Promise<LuckyParticipantRecord | null> => {
      try {
        const res = await createParticipantMutation.mutateAsync(payload);
        setManualIncludedUserIds((prev) =>
          prev.includes(res.data.id) ? prev : [...prev, res.data.id],
        );
        return res.data;
      } catch {
        return null;
      }
    },
    [createParticipantMutation],
  );

  const updateParticipant = useCallback(
    async (
      id: number,
      payload: UpdateLuckyParticipantPayload,
    ): Promise<boolean> => {
      try {
        await updateParticipantMutation.mutateAsync({ id, payload });
        return true;
      } catch {
        return false;
      }
    },
    [updateParticipantMutation],
  );

  const deleteParticipant = useCallback(
    async (id: number): Promise<boolean> => {
      try {
        await deleteParticipantMutation.mutateAsync(id);
        setManualIncludedUserIds((prev) => prev.filter((item) => item !== id));
        setDisqualifiedUserIds((prev) => prev.filter((item) => item !== id));
        return true;
      } catch {
        return false;
      }
    },
    [deleteParticipantMutation],
  );

  const value = useMemo<LuckyDrawStageContextValue>(
    () => ({
      rooms,
      eligibleUsers,
      stageParticipants,
      summary,
      prizes,
      activePrizes,
      activePrize,
      winners,
      confirmedWinners,
      isEligibleLoading,
      isPrizesLoading,
      isWinnersLoading,
      mode,
      setMode,
      includeAllUsers,
      setIncludeAllUsers,
      roomId,
      setRoomId,
      department,
      setDepartment,
      excludeAdmins,
      setExcludeAdmins,
      excludePreviousWinners,
      setExcludePreviousWinners,
      selectedPrizeId: resolvedSelectedPrizeId,
      setSelectedPrizeId,
      getPrizeTier,
      setPrizeTier,
      advanceToNextAvailablePrize,
      disqualifiedUserIds,
      disqualifyUsers,
      restoreDisqualifiedUser,
      clearDisqualifiedUsers,
      manualIncludedUserIds,
      addManualParticipants,
      settings,
      updateSettings,
      bigScreenMode,
      setBigScreenMode,
      isFullscreen,
      toggleFullscreen,
      executeDraw,
      isDrawingApi: executeDrawMutation.isPending,
      cancelWinner,
      cancelWinnersBatch,
      isCancelling:
        cancelWinnerMutation.isPending || cancelBatchMutation.isPending,
      createPrize,
      updatePrize,
      deletePrize,
      movePrizeOrder,
      resetAllDraws,
      isMutatingPrize:
        createPrizeMutation.isPending ||
        updatePrizeMutation.isPending ||
        deletePrizeMutation.isPending,
      isResettingDraws: resetDrawsMutation.isPending,
      createParticipant,
      updateParticipant,
      deleteParticipant,
      isMutatingParticipant:
        createParticipantMutation.isPending ||
        updateParticipantMutation.isPending ||
        deleteParticipantMutation.isPending,
    }),
    [
      rooms,
      eligibleUsers,
      stageParticipants,
      summary,
      prizes,
      activePrizes,
      activePrize,
      winners,
      confirmedWinners,
      isEligibleLoading,
      isPrizesLoading,
      isWinnersLoading,
      mode,
      includeAllUsers,
      roomId,
      department,
      excludeAdmins,
      excludePreviousWinners,
      resolvedSelectedPrizeId,
      getPrizeTier,
      setPrizeTier,
      advanceToNextAvailablePrize,
      disqualifiedUserIds,
      disqualifyUsers,
      restoreDisqualifiedUser,
      clearDisqualifiedUsers,
      manualIncludedUserIds,
      addManualParticipants,
      settings,
      updateSettings,
      bigScreenMode,
      isFullscreen,
      toggleFullscreen,
      executeDraw,
      executeDrawMutation.isPending,
      cancelWinner,
      cancelWinnersBatch,
      cancelWinnerMutation.isPending,
      cancelBatchMutation.isPending,
      createPrize,
      updatePrize,
      deletePrize,
      movePrizeOrder,
      resetAllDraws,
      createPrizeMutation.isPending,
      updatePrizeMutation.isPending,
      deletePrizeMutation.isPending,
      resetDrawsMutation.isPending,
      createParticipant,
      updateParticipant,
      deleteParticipant,
      createParticipantMutation.isPending,
      updateParticipantMutation.isPending,
      deleteParticipantMutation.isPending,
    ],
  );

  return (
    <LuckyDrawStageContext.Provider value={value}>
      {children}
    </LuckyDrawStageContext.Provider>
  );
}
