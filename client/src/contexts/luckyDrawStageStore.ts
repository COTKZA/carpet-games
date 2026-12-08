import type {
  LuckyStageSettings,
  PrizeTier,
  StageParticipant,
} from "@/types/lucky-draw";
import type {
  AdminRoom,
  CreateLuckyParticipantPayload,
  CreateLuckyPrizePayload,
  LuckyEligibilityMode,
  LuckyEligibleSummary,
  LuckyEligibleUser,
  LuckyParticipantRecord,
  LuckyPrize,
  LuckyWinner,
  UpdateLuckyParticipantPayload,
  UpdateLuckyPrizePayload,
} from "@/types/admin";
import { createContext, useContext } from "react";

export interface LuckyDrawStageContextValue {
  rooms: AdminRoom[];

  eligibleUsers: LuckyEligibleUser[];
  stageParticipants: StageParticipant[];
  summary: LuckyEligibleSummary;
  prizes: LuckyPrize[];
  activePrizes: LuckyPrize[];
  activePrize: LuckyPrize | null;
  winners: LuckyWinner[];
  confirmedWinners: LuckyWinner[];
  isEligibleLoading: boolean;
  isPrizesLoading: boolean;
  isWinnersLoading: boolean;

  mode: LuckyEligibilityMode;
  setMode: (mode: LuckyEligibilityMode) => void;
  includeAllUsers: boolean;
  setIncludeAllUsers: (value: boolean) => void;
  roomId: number | null;
  setRoomId: (roomId: number | null) => void;
  department: string;
  setDepartment: (dept: string) => void;
  excludeAdmins: boolean;
  setExcludeAdmins: (value: boolean) => void;
  excludePreviousWinners: boolean;
  setExcludePreviousWinners: (value: boolean) => void;

  selectedPrizeId: number | null;
  setSelectedPrizeId: (id: number | null) => void;
  getPrizeTier: (prizeId: number, prizeName?: string) => PrizeTier;
  setPrizeTier: (prizeId: number, tier: PrizeTier) => void;
  advanceToNextAvailablePrize: (depletedPrizeId: number) => void;

  disqualifiedUserIds: number[];
  disqualifyUsers: (userIds: number[]) => void;
  restoreDisqualifiedUser: (userId: number) => void;
  clearDisqualifiedUsers: () => void;
  manualIncludedUserIds: number[];
  addManualParticipants: (userIds: number[]) => number;

  settings: LuckyStageSettings;
  updateSettings: (partial: Partial<LuckyStageSettings>) => void;
  bigScreenMode: boolean;
  setBigScreenMode: (value: boolean) => void;
  isFullscreen: boolean;
  toggleFullscreen: () => Promise<void>;

  executeDraw: (count: number) => Promise<LuckyWinner[] | null>;
  isDrawingApi: boolean;
  cancelWinner: (drawId: number) => Promise<void>;
  cancelWinnersBatch: (drawIds: number[]) => Promise<void>;
  isCancelling: boolean;
  createPrize: (payload: CreateLuckyPrizePayload) => Promise<LuckyPrize | null>;
  updatePrize: (
    id: number,
    payload: UpdateLuckyPrizePayload,
  ) => Promise<boolean>;
  deletePrize: (id: number) => Promise<boolean>;
  movePrizeOrder: (prizeId: number, direction: "up" | "down") => Promise<void>;
  resetAllDraws: (prizeId?: number) => Promise<void>;
  isMutatingPrize: boolean;
  isResettingDraws: boolean;
  createParticipant: (
    payload: CreateLuckyParticipantPayload,
  ) => Promise<LuckyParticipantRecord | null>;
  updateParticipant: (
    id: number,
    payload: UpdateLuckyParticipantPayload,
  ) => Promise<boolean>;
  deleteParticipant: (id: number) => Promise<boolean>;
  isMutatingParticipant: boolean;
}

export const LuckyDrawStageContext =
  createContext<LuckyDrawStageContextValue | null>(null);

export function useLuckyDrawStage(): LuckyDrawStageContextValue {
  const ctx = useContext(LuckyDrawStageContext);
  if (!ctx) {
    throw new Error(
      "useLuckyDrawStage must be used within a LuckyDrawStageProvider",
    );
  }
  return ctx;
}
