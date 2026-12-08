import type { LuckyEligibleUser, LuckyPrize, LuckyWinner } from "@/types/admin";

export type PrizeTier = "small" | "medium" | "grand";

export type ThemeMode = "dark" | "light";

export type DrawPhase =
  | "idle"
  | "cascading"
  | "agitating"
  | "spotlight"
  | "ascending"
  | "revealing";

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

export function toBallLabel(employeeId: string, userId: number): string {
  const trimmed = employeeId.trim();
  if (trimmed && trimmed !== "-" && trimmed.length <= 5) {
    return trimmed;
  }
  return String(userId);
}

export function inferDefaultPrizeTier(prizeName: string): PrizeTier {
  const lower = prizeName.toLowerCase();
  if (
    lower.includes("grand") ||
    lower.includes("ใหญ่") ||
    lower.includes("ทอง") ||
    lower.includes("ที่ 1") ||
    lower.includes("รางวัลที่1") ||
    lower.includes("vip") ||
    lower.includes("iphone") ||
    lower.includes("ipad")
  ) {
    return "grand";
  }
  if (
    lower.includes("ที่ 2") ||
    lower.includes("ที่ 3") ||
    lower.includes("กลาง") ||
    lower.includes("medium") ||
    lower.includes("พิเศษ")
  ) {
    return "medium";
  }
  return "small";
}

export function toStageParticipant(user: LuckyEligibleUser): StageParticipant {
  return {
    id: String(user.id),
    userId: user.id,
    employeeId: user.employeeId,
    ballLabel: toBallLabel(user.employeeId, user.id),
    name: user.fullName,
    department: user.department,
    isOnline: user.isOnline,
    playedRoomsCount: user.playedRoomsCount,
    alreadyWon: user.alreadyWon,
  };
}
