import { useLuckyDrawStage } from "@/contexts/luckyDrawStageStore";
import { formatThaiDateTime } from "@/utils/exportCsv";
import { toBallLabel } from "@/utils/luckyDrawHelpers";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";

function formatDepartment(department: string): string {
  const clean = department.trim();
  if (!clean) return "—";
  return clean.startsWith("แผนก") ? clean : `แผนก ${clean}`;
}

interface WinnerSidebarProps {
  /** ผลที่บันทึกแล้วแต่ยังไม่เปิดเผยบนเวที */
  hiddenDrawIds: ReadonlySet<number>;
}

export function WinnerSidebar({ hiddenDrawIds }: WinnerSidebarProps) {
  const { confirmedWinners, activePrize, getPrizeTier } = useLuckyDrawStage();
  const [filterMode, setFilterMode] = useState<"all" | "current">("all");

  const revealedWinners = confirmedWinners.filter(
    (w) => !hiddenDrawIds.has(w.drawId),
  );
  const visibleWinners =
    filterMode === "current" && activePrize
      ? revealedWinners.filter((w) => w.prizeId === activePrize.id)
      : revealedWinners;

  return (
    <aside className="flex h-full flex-col border border-(--wl-border) bg-(--wl-surface) [box-shadow:var(--wl-shadow-card)]">
      {/* Ledger Header */}
      <div className="border-b border-(--wl-border) px-5 pt-4">
        <div className="flex items-baseline justify-between gap-2 pb-3">
          <h2 className="font-thai text-base font-semibold text-(--wl-text)">
            รายชื่อผู้ได้รับรางวัล
          </h2>
          <span className="tabular-nums text-xs font-medium text-(--wl-accent-text)">
            {revealedWinners.length} รายการ
          </span>
        </div>

        {/* Minimalist Underline Filter Tabs */}
        <div
          role="tablist"
          aria-label="ตัวกรองรายชื่อผู้ได้รับรางวัล"
          className="flex gap-5 text-xs font-medium"
        >
          <button
            type="button"
            role="tab"
            aria-selected={filterMode === "all"}
            onClick={() => setFilterMode("all")}
            className={`cursor-pointer border-b-2 pb-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfd2b2] focus-visible:ring-offset-2 focus-visible:ring-offset-[#343b53] ${
              filterMode === "all"
                ? "border-(--wl-accent) text-(--wl-text) in-data-[lucky-theme='light']:border-[#343b53]"
                : "border-transparent text-(--wl-text-muted) hover:text-(--wl-text)"
            }`}
          >
            ทั้งหมด ({revealedWinners.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filterMode === "current"}
            onClick={() => setFilterMode("current")}
            className={`cursor-pointer border-b-2 pb-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfd2b2] focus-visible:ring-offset-2 focus-visible:ring-offset-[#343b53] ${
              filterMode === "current"
                ? "border-(--wl-accent) text-(--wl-text) [[data-lucky-theme='light']_&]:border-[#343b53]"
                : "border-transparent text-(--wl-text-muted) hover:text-(--wl-text)"
            }`}
          >
            รางวัลปัจจุบัน
          </button>
        </div>
      </div>

      {/* Hairline-Separated Winner Ledger Rows */}
      <div className="flex-1 divide-y divide-(--wl-border) overflow-y-auto">
        {visibleWinners.length === 0 ? (
          <div className="flex h-52 flex-col items-center justify-center gap-1.5 px-6 text-center text-xs text-(--wl-text-muted)">
            <p className="font-medium text-(--wl-text)">
              ยังไม่มีผู้โชคดีในรายการนี้
            </p>
            <p>กดปุ่ม เริ่มจับรางวัล หรือ Space เพื่อเริ่มจับรางวัล</p>
          </div>
        ) : (
          visibleWinners.map((winner, index) => {
            const isGrand = getPrizeTier(winner.prizeId, winner.prizeName) === "grand";
            const ballLabel = toBallLabel(winner.employeeId, winner.userId);
            return (
              <div
                key={winner.drawId}
                className={`px-5 py-3.5 transition-colors hover:bg-(--wl-accent)/6 ${
                  isGrand ? "bg-(--wl-accent)/9" : ""
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="tabular-nums font-mono font-semibold text-(--wl-accent-text)">
                      {winner.employeeId !== ballLabel
                        ? `#${ballLabel} · ${winner.employeeId}`
                        : `#${ballLabel}`}
                    </span>
                    <span className="truncate text-(--wl-text-muted)">
                      {winner.prizeName}
                    </span>
                  </div>
                  <span className="tabular-nums shrink-0 text-(--wl-text-muted)">
                    #{visibleWinners.length - index}
                  </span>
                </div>

                <div className="font-thai mt-1 text-base font-semibold leading-snug text-(--wl-text)">
                  {winner.fullName}
                </div>

                <div className="mt-0.5 flex items-center justify-between gap-2 text-xs text-(--wl-text-muted)">
                  <span className="truncate">
                    {formatDepartment(winner.department)}
                  </span>
                  <span className="tabular-nums shrink-0 text-[11px]">
                    {formatThaiDateTime(winner.drawnAt).slice(-8)}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Anchored Footer Action */}
      <div className="border-t border-(--wl-border) px-5 py-3">
        <Link
          to="/admin/lucky-draw/results"
          className="group flex items-center justify-between text-xs font-medium text-(--wl-text) transition-colors hover:text-(--wl-accent-text) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfd2b2] focus-visible:ring-offset-2 focus-visible:ring-offset-[#343b53]"
        >
          <span>สรุปผลทั้งหมด & Export CSV</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </aside>
  );
}
