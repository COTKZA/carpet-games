import CancelWinnerModal from "@/components/admin/lucky-draw/CancelWinnerModal";
import { useLuckyDrawStage } from "@/contexts/luckyDrawStageStore";
import {
  buildAuditLogsCsv,
  buildWinnersCsv,
  downloadCsvFile,
  formatThaiDateTime,
} from "@/utils/exportCsv";
import { toBallLabel } from "@/utils/luckyDrawHelpers";
import type { PrizeTier } from "@/types/lucky-draw";
import type { LuckyWinner } from "@/types/admin";
import { Ban, Download } from "lucide-react";
import { useMemo, useState } from "react";

function normalizeDeptKey(department: string): string {
  const clean = department.trim();
  if (!clean) return "__unassigned__";
  return clean
    .replace(/\s*&\s*/g, "&")
    .replace(/\s+/g, " ")
    .toLowerCase();
}

function formatDeptLabel(department: string): string {
  const clean = department.trim();
  if (!clean) return "ไม่ระบุแผนก";
  return clean.startsWith("แผนก") ? clean : `แผนก ${clean}`;
}

export function LuckyResultsView() {
  const {
    prizes,
    winners,
    confirmedWinners,
    getPrizeTier,
    cancelWinner,
    isCancelling,
  } = useLuckyDrawStage();

  const [activeTab, setActiveTab] = useState<"winners" | "logs">("winners");
  const [cancelTarget, setCancelTarget] = useState<LuckyWinner | null>(null);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    try {
      await cancelWinner(cancelTarget.drawId);
      setCancelTarget(null);
    } catch {
      // แจ้งเตือนจาก mutation แล้ว เปิด popup ค้างไว้ให้ลองใหม่
    }
  };

  const winnersByDepartment = useMemo(() => {
    const counts = new Map<
      string,
      { key: string; label: string; count: number }
    >();

    for (const w of confirmedWinners) {
      const key = normalizeDeptKey(w.department);
      const existing = counts.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        counts.set(key, {
          key,
          label: formatDeptLabel(w.department),
          count: 1,
        });
      }
    }

    return Array.from(counts.values()).sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return a.label.localeCompare(b.label, "th");
    });
  }, [confirmedWinners]);

  const maxDepartmentCount = winnersByDepartment[0]?.count ?? 1;

  const winnersByPrize = useMemo(() => {
    const groups = new Map<
      number,
      { prizeName: string; tier: PrizeTier; items: LuckyWinner[] }
    >();

    for (const p of prizes) {
      groups.set(p.id, {
        prizeName: p.name,
        tier: getPrizeTier(p.id, p.name),
        items: [],
      });
    }
    for (const w of confirmedWinners) {
      const existing = groups.get(w.prizeId);
      if (existing) {
        existing.items.push(w);
      } else {
        groups.set(w.prizeId, {
          prizeName: w.prizeName,
          tier: getPrizeTier(w.prizeId, w.prizeName),
          items: [w],
        });
      }
    }
    return Array.from(groups.entries());
  }, [prizes, confirmedWinners, getPrizeTier]);

  const totalPrizeQuota = prizes.reduce((sum, p) => sum + p.quantity, 0);
  const cancelledCount = winners.filter((l) => l.status === "cancelled").length;

  const handleExportWinners = () => {
    const csv = buildWinnersCsv(winners, getPrizeTier);
    const stamp = new Date().toISOString().slice(0, 10);
    downloadCsvFile(csv, `carpet-games-lucky-winners-${stamp}.csv`);
  };

  const handleExportLogs = () => {
    const csv = buildAuditLogsCsv(winners, getPrizeTier);
    const stamp = new Date().toISOString().slice(0, 10);
    downloadCsvFile(csv, `carpet-games-lucky-audit-log-${stamp}.csv`);
  };

  return (
    <div className="space-y-6">
      {/* Header & Export Actions */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-1 flex items-center gap-2 text-xs font-semibold text-[#525a6e]">
            <span className="text-[#323b55]">Lucky Draw</span>
            <span>/</span>
            <span className="text-[#1f2433]">สรุปผลรางวัลและประวัติการสุ่ม</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1f1f24] sm:text-[26px]">
            สรุปผลรางวัลและประวัติการสุ่ม
          </h1>
          <p className="mt-0.5 text-xs font-medium text-[#5c5c6b] sm:text-sm">
            บันทึกการจับรางวัลทุกครั้งลงฐานข้อมูล MySQL พร้อม Export CSV (UTF-8
            BOM) เปิดใน Excel ภาษาไทยได้ทันที
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={confirmedWinners.length === 0}
            onClick={handleExportWinners}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-[#cbd2e1] bg-white px-4 text-xs font-bold text-[#323b55] transition enabled:hover:bg-[#f0f3fa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
          >
            <Download aria-hidden="true" className="h-4 w-4" />
            <span>Export ผู้ชนะ (CSV) ({confirmedWinners.length})</span>
          </button>

          <button
            type="button"
            disabled={winners.length === 0}
            onClick={handleExportLogs}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-[#cbd2e1] bg-white px-4 text-xs font-bold text-[#323b55] transition enabled:hover:bg-[#f0f3fa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
          >
            <Download aria-hidden="true" className="h-4 w-4" />
            <span>Export Audit Log (CSV) ({winners.length})</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#e2e6f0] bg-white p-4 shadow-[0_4px_18px_rgba(14,18,30,0.05)]">
          <div className="text-xs font-semibold text-[#5c5c6b]">
            ผู้ได้รับรางวัล (ยืนยันแล้ว)
          </div>
          <div className="tabular-nums mt-1.5 text-xl font-bold text-[#1f2433]">
            {confirmedWinners.length}{" "}
            <span className="text-sm font-medium text-[#6b7488]">
              / {totalPrizeQuota}
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-[#e2e6f0] bg-white p-4 shadow-[0_4px_18px_rgba(14,18,30,0.05)]">
          <div className="text-xs font-semibold text-[#5c5c6b]">
            รางวัลคงเหลือ
          </div>
          <div className="tabular-nums mt-1.5 text-xl font-bold text-[#1f2433]">
            {Math.max(0, totalPrizeQuota - confirmedWinners.length)} รางวัล
          </div>
        </div>

        <div className="rounded-2xl border border-[#e2e6f0] bg-white p-4 shadow-[0_4px_18px_rgba(14,18,30,0.05)]">
          <div className="text-xs font-semibold text-[#5c5c6b]">
            สุ่มใหม่ / ยกเลิก
          </div>
          <div className="tabular-nums mt-1.5 text-xl font-bold text-red-600">
            {cancelledCount} ครั้ง
          </div>
        </div>

        <div className="rounded-2xl border border-[#d9c79e] bg-[#fbf8f0] p-4 shadow-[0_4px_18px_rgba(14,18,30,0.05)]">
          <div className="text-xs font-semibold text-[#7a673e]">
            แผนกที่ได้รับรางวัล
          </div>
          <div className="tabular-nums mt-1.5 text-xl font-bold text-[#7a673e]">
            {winnersByDepartment.length} แผนก
          </div>
        </div>
      </div>

      {/* Underline Tab Switcher */}
      <div
        role="tablist"
        aria-label="มุมมองสรุปผลรางวัล"
        className="flex flex-wrap gap-6 border-b border-[#e2e6f0] sm:gap-7"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "winners"}
          onClick={() => setActiveTab("winners")}
          className={`cursor-pointer border-b-2 px-1 pb-3 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55] focus-visible:ring-offset-2 ${
            activeTab === "winners"
              ? "border-[#323b55] text-[#323b55]"
              : "border-transparent text-[#525a6e] hover:text-[#1f2433]"
          }`}
        >
          รายชื่อผู้ชนะ{" "}
          <span className="tabular-nums ml-1 rounded-full bg-[#eaedf5] px-2 py-0.5 text-xs font-semibold text-[#475375]">
            {confirmedWinners.length}
          </span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "logs"}
          onClick={() => setActiveTab("logs")}
          className={`cursor-pointer border-b-2 px-1 pb-3 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55] focus-visible:ring-offset-2 ${
            activeTab === "logs"
              ? "border-[#323b55] text-[#323b55]"
              : "border-transparent text-[#525a6e] hover:text-[#1f2433]"
          }`}
        >
          ประวัติการสุ่มทั้งหมด{" "}
          <span className="tabular-nums ml-1 rounded-full bg-[#eaedf5] px-2 py-0.5 text-xs font-semibold text-[#475375]">
            {winners.length}
          </span>
        </button>
      </div>

      {/* Tab 1: Department Breakdown + Winners Grouped by Prize */}
      {activeTab === "winners" && (
        <div className="space-y-5">
          {winnersByDepartment.length > 0 && (
            <section className="overflow-hidden rounded-2xl border border-[#e2e6f0] bg-white shadow-[0_4px_18px_rgba(14,18,30,0.05)]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2e6f0] bg-[#f4f6fb] px-5 py-3.5">
                <div className="flex flex-wrap items-baseline gap-2">
                  <h2 className="text-sm font-bold text-[#1f2433]">
                    สัดส่วนผู้ชนะรายแผนก
                  </h2>
                  <span className="tabular-nums text-xs font-medium text-[#5c5c6b]">
                    ({winnersByDepartment.length} แผนก)
                  </span>
                </div>
                {winnersByDepartment[0] && (
                  <span className="tabular-nums rounded-full border border-[#d9c79e] bg-[#fbf8f0] px-2.5 py-0.5 text-xs font-bold text-[#7a673e]">
                    นำอันดับ 1 · {winnersByDepartment[0].label} (
                    {winnersByDepartment[0].count} คน)
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
                {winnersByDepartment.map((dept, idx) => {
                  const pct = Math.max(
                    8,
                    Math.round((dept.count / maxDepartmentCount) * 100),
                  );
                  return (
                    <div
                      key={dept.key}
                      className="rounded-xl border border-[#eaedf5] bg-[#fbfcfe] px-4 py-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="tabular-nums shrink-0 font-mono text-[11px] font-semibold text-[#6b7488]">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span className="truncate text-sm font-semibold text-[#1f2433]">
                            {dept.label}
                          </span>
                        </div>
                        <span className="tabular-nums shrink-0 text-sm font-bold text-[#323b55]">
                          {dept.count} คน
                        </span>
                      </div>

                      <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#eaedf5]">
                        <div
                          className="h-full rounded-full bg-[#323b55] transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {winnersByPrize.map(([prizeId, group]) => {
            const isGrand = group.tier === "grand";
            return (
              <section
                key={prizeId}
                className="overflow-hidden rounded-2xl border border-[#e2e6f0] bg-white shadow-[0_4px_18px_rgba(14,18,30,0.05)]"
              >
                <div
                  className={`flex items-center justify-between border-b border-[#e2e6f0] px-5 py-3.5 ${
                    isGrand ? "bg-[#fbf8f0]" : "bg-[#f4f6fb]"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-sm font-bold text-[#1f2433] sm:text-base">
                      {group.prizeName}
                    </h2>
                    {isGrand && (
                      <span className="rounded-full border border-[#d9c79e] bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#7a673e]">
                        Grand Prize
                      </span>
                    )}
                  </div>
                  <span className="tabular-nums text-xs font-semibold text-[#525a6e]">
                    {group.items.length} คน
                  </span>
                </div>

                {group.items.length === 0 ? (
                  <div className="px-5 py-8 text-center text-xs font-medium text-[#6b7488]">
                    ยังไม่มีการจับรางวัลในหมวดนี้
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3.5 p-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {group.items.map((w, idx) => {
                      const ballLabel = toBallLabel(w.employeeId, w.userId);
                      return (
                        <div
                          key={w.drawId}
                          className="flex flex-col justify-between rounded-xl border border-[#e2e6f0] bg-[#fbfcfe] p-4 transition-colors hover:border-[#cbd2e1]"
                        >
                          <div>
                            <div className="flex items-center justify-between text-xs">
                              <span className="tabular-nums font-mono font-bold text-[#323b55]">
                                {w.employeeId !== ballLabel
                                  ? `#${ballLabel} · ${w.employeeId}`
                                  : `#${ballLabel}`}
                              </span>
                              <span className="tabular-nums font-semibold text-[#6b7488]">
                                #{group.items.length - idx}
                              </span>
                            </div>
                            <div className="mt-1.5 text-sm font-bold text-[#1f2433] sm:text-base">
                              {w.fullName}
                            </div>
                            <div className="mt-1 flex items-center justify-between gap-2 text-xs text-[#5c5c6b]">
                              <span className="truncate">
                                {w.department.trim()
                                  ? formatDeptLabel(w.department)
                                  : "—"}
                              </span>
                              <span className="tabular-nums shrink-0 font-mono text-[11px] text-[#6b7488]">
                                {formatThaiDateTime(w.drawnAt).slice(-8)}
                              </span>
                            </div>
                          </div>

                          <div className="mt-3 flex justify-end border-t border-[#eaedf5] pt-2.5">
                            <button
                              type="button"
                              disabled={isCancelling}
                              onClick={() => setCancelTarget(w)}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-red-600 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 disabled:cursor-not-allowed disabled:opacity-45"
                            >
                              <Ban aria-hidden="true" className="h-3 w-3" />
                              <span>ยกเลิก/คืนสิทธิ์</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* Tab 2: Audit Log Table */}
      {activeTab === "logs" && (
        <div className="overflow-hidden rounded-2xl border border-[#e2e6f0] bg-white shadow-[0_4px_18px_rgba(14,18,30,0.05)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#e2e6f0] bg-[#f4f6fb] text-xs font-bold text-[#475375]">
                <tr>
                  <th className="px-5 py-3.5">เวลาที่สุ่ม</th>
                  <th className="px-4 py-3.5">รางวัล</th>
                  <th className="px-4 py-3.5">ลูกบอล / รหัส</th>
                  <th className="px-4 py-3.5">ชื่อ-นามสกุล</th>
                  <th className="px-4 py-3.5">แผนก</th>
                  <th className="px-4 py-3.5">สถานะ</th>
                  <th className="px-5 py-3.5 text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eaedf5]">
                {winners.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-5 py-14 text-center text-sm text-[#5c5c6b]"
                    >
                      ยังไม่มีประวัติการสุ่มรางวัล
                    </td>
                  </tr>
                ) : (
                  winners.map((entry) => {
                    const ballLabel = toBallLabel(
                      entry.employeeId,
                      entry.userId,
                    );
                    return (
                      <tr
                        key={entry.drawId}
                        className="transition-colors hover:bg-[#f7f8fc]"
                      >
                        <td className="tabular-nums px-5 py-3 font-mono text-xs text-[#525a6e]">
                          {formatThaiDateTime(entry.drawnAt)}
                        </td>
                        <td className="px-4 py-3 font-semibold text-[#1f2433]">
                          {entry.prizeName}
                        </td>
                        <td className="tabular-nums px-4 py-3 font-mono text-xs font-bold text-[#323b55]">
                          #{ballLabel} · {entry.employeeId}
                        </td>
                        <td className="px-4 py-3 font-semibold text-[#1f2433]">
                          {entry.fullName}
                        </td>
                        <td className="px-4 py-3 text-xs text-[#525a6e]">
                          {entry.department.trim()
                            ? formatDeptLabel(entry.department)
                            : "—"}
                        </td>
                        <td className="px-4 py-3 text-xs">
                          {entry.status === "confirmed" ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                              ยืนยันแล้ว
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-red-700 ring-1 ring-red-200">
                              <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                              ยกเลิก/สละสิทธิ์
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-3 text-right">
                          {entry.status === "confirmed" && (
                            <button
                              type="button"
                              disabled={isCancelling}
                              onClick={() => setCancelTarget(entry)}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-red-600 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 disabled:cursor-not-allowed disabled:opacity-45"
                            >
                              <Ban aria-hidden="true" className="h-3 w-3" />
                              <span>คืนสิทธิ์</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {cancelTarget && (
        <CancelWinnerModal
          winner={cancelTarget}
          isSaving={isCancelling}
          onConfirm={() => void handleConfirmCancel()}
          onClose={() => setCancelTarget(null)}
        />
      )}
    </div>
  );
}
