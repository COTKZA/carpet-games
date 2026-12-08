import type { LuckyEligibleUser } from "@/types/admin";
import type { PrizeTier, StageParticipant } from "@/types/lucky-draw";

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
