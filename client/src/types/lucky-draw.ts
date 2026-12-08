import type { LuckyPrize, LuckyWinner } from "@/types/admin";

export type PrizeTier = "small" | "medium" | "grand";

export type ThemeMode = "dark" | "light";

export type DrawPhase =
  "idle" | "cascading" | "agitating" | "spotlight" | "ascending" | "revealing";

export interface StageParticipant {
  /** Stable string key matching user.id */
  id: string;
  userId: number;
  employeeId: string;
  /** Short crisp label rendered inside the yarn ball medallion */
  ballLabel: string;
  name: string;
  department: string;
  isOnline: boolean;
  playedRoomsCount: number;
  alreadyWon: boolean;
}

export interface PendingDrawCandidate {
  drawId: number;
  participant: StageParticipant;
  prize: LuckyPrize;
  prizeTier: PrizeTier;
  winnerRecord: LuckyWinner;
}

export interface LuckyStageSettings {
  themeMode: ThemeMode;
  muted: boolean;
  volume: number; // 0..1
  windDurationSec: number; // 5..8
  batchSize: number; // 1, 3, 5, 10
  claimCountdownSec: number; // 0 = disabled, 5..180 seconds
  prizeTiers: Record<number, PrizeTier>;
}
