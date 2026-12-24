import type { PrizeTier } from "@/types/lucky-draw";
import { toBallLabel } from "@/utils/luckyDrawHelpers";
import type { LuckyWinner } from "@/types/admin";

const UTF8_BOM = "\uFEFF";

const SOURCE_LABELS: Record<LuckyWinner["eligibilitySource"], string> = {
  checked_in: "เช็คอิน QR แล้ว",
  both: "ออนไลน์/เล่นเกม",
  online: "ออนไลน์",
  participants: "เข้าร่วมเกม",
};

export function escapeCsvCell(
  value: string | number | boolean | null | undefined,
): string {
  if (value === null || value === undefined) {
    return "";
  }
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function formatThaiDateTime(iso: string): string {
  try {
    const date = new Date(iso);
    return new Intl.DateTimeFormat("th-TH", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(date);
  } catch {
    return iso;
  }
}

export function buildWinnersCsv(
  winners: readonly LuckyWinner[],
  getPrizeTier: (prizeId: number, prizeName: string) => PrizeTier,
): string {
  const confirmed = winners.filter((w) => w.status === "confirmed");
  const headers = [
    "ลำดับ",
    "รางวัล",
    "ระดับรางวัล",
    "เลขลูกบอล",
    "รหัสพนักงาน",
    "ชื่อผู้โชคดี",
    "แผนก",
    "แหล่งรายชื่อ",
    "เวลาที่สุ่ม",
  ];

  const rows = confirmed.map((w, idx) => [
    idx + 1,
    w.prizeName,
    getPrizeTier(w.prizeId, w.prizeName),
    toBallLabel(w.employeeId, w.userId),
    w.employeeId,
    w.fullName,
    w.department || "-",
    SOURCE_LABELS[w.eligibilitySource],
    formatThaiDateTime(w.drawnAt),
  ]);

  const lines = [headers, ...rows].map((row) => row.map(escapeCsvCell).join(","));
  return UTF8_BOM + lines.join("\r\n");
}

export function buildAuditLogsCsv(
  logs: readonly LuckyWinner[],
  getPrizeTier: (prizeId: number, prizeName: string) => PrizeTier,
): string {
  const headers = [
    "ลำดับ",
    "เวลา",
    "รางวัล",
    "ระดับรางวัล",
    "เลขลูกบอล",
    "รหัสพนักงาน",
    "ชื่อ-นามสกุล",
    "แผนก",
    "แหล่งรายชื่อ",
    "สถานะ",
  ];

  const rows = logs.map((entry, idx) => [
    idx + 1,
    formatThaiDateTime(entry.drawnAt),
    entry.prizeName,
    getPrizeTier(entry.prizeId, entry.prizeName),
    toBallLabel(entry.employeeId, entry.userId),
    entry.employeeId,
    entry.fullName,
    entry.department || "-",
    SOURCE_LABELS[entry.eligibilitySource],
    entry.status === "confirmed" ? "ยืนยันผู้โชคดี" : "สุ่มใหม่ / ยกเลิก (ไม่อยู่ในงาน)",
  ]);

  const lines = [headers, ...rows].map((row) => row.map(escapeCsvCell).join(","));
  return UTF8_BOM + lines.join("\r\n");
}

export function downloadCsvFile(csvContent: string, filename: string): void {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
