import type { RoomCoverTheme, RoomStatus } from "@/types/admin";

export const STATUS_BADGE: Record<
  RoomStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  open: {
    label: "เปิดให้เข้าร่วม",
    badgeClass: "bg-emerald-50 text-emerald-800 border border-emerald-200",
    dotClass: "bg-emerald-500",
  },
  playing: {
    label: "กำลังแข่งขัน",
    badgeClass: "bg-[#eaedf5] text-[#323b55] border border-[#cbd2e1]",
    dotClass: "bg-[#323b55]",
  },
  upcoming: {
    label: "รอเปิดห้อง",
    badgeClass: "bg-amber-50 text-amber-800 border border-amber-200",
    dotClass: "bg-amber-500",
  },
  finished: {
    label: "จบการแข่งขัน",
    badgeClass: "bg-slate-100 text-slate-600 border border-slate-200",
    dotClass: "bg-slate-400",
  },
};

export const ROOM_THEME_STYLES: Record<
  RoomCoverTheme,
  { coverBg: string; coverAccent: string; label: string }
> = {
  navy: {
    coverBg: "bg-[#323b55]",
    coverAccent: "bg-[#4f5d85]",
    label: "น้ำเงินเข้ม",
  },
  teal: {
    coverBg: "bg-[#0f766e]",
    coverAccent: "bg-[#14b8a6]",
    label: "เขียวมรกต",
  },
  amber: {
    coverBg: "bg-[#b45309]",
    coverAccent: "bg-[#f59e0b]",
    label: "ส้มอำพัน",
  },
  rose: {
    coverBg: "bg-[#9f1239]",
    coverAccent: "bg-[#e11d48]",
    label: "แดงกุหลาบ",
  },
};

export function getRoomThemeStyle(theme?: string) {
  if (theme && theme in ROOM_THEME_STYLES) {
    return ROOM_THEME_STYLES[theme as RoomCoverTheme];
  }
  return ROOM_THEME_STYLES.navy;
}

const AVATAR_BG_PALETTE = [
  "bg-[#323b55]",
  "bg-[#e11d48]",
  "bg-[#0284c7]",
  "bg-[#059669]",
  "bg-[#d97706]",
  "bg-[#db2777]",
  "bg-[#0d9488]",
  "bg-[#4f46e5]",
  "bg-[#2563eb]",
  "bg-[#ea580c]",
  "bg-[#16a34a]",
  "bg-[#475569]",
] as const;

export function getAvatarBg(seed: number | string): string {
  if (typeof seed === "number") {
    return AVATAR_BG_PALETTE[Math.abs(seed) % AVATAR_BG_PALETTE.length];
  }
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  return AVATAR_BG_PALETTE[Math.abs(hash) % AVATAR_BG_PALETTE.length];
}

export function formatThaiDateTime(isoString?: string | null): string {
  if (!isoString) return "-";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;

  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "เมื่อสักครู่";
  if (diffMin < 60) return `${diffMin} นาทีก่อน`;

  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} ชั่วโมงก่อน`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays} วันก่อน`;

  return date.toLocaleDateString("th-TH", {
    day: "numeric",
    month: "short",
    year: "2-digit",
  });
}
