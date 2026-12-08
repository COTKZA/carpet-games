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

export function WinnerSidebar() {
  const { confirmedWinners, activePrize, getPrizeTier } = useLuckyDrawStage();
  const [filterMode, setFilterMode] = useState<"all" | "current">("all");

  const visibleWinners =
    filterMode === "current" && activePrize
      ? confirmedWinners.filter((w) => w.prizeId === activePrize.id)
      : confirmedWinners;

  return (
    <aside className="flex h-full flex-col border border-[var(--wl-border)] bg-[var(--wl-surface)] [box-shadow:var(--wl-shadow-card)]">
      {/* Ledger Header */}
      <div className="border-b border-[var(--wl-border)] px-5 pt-4">
        <div className="flex items-baseline justify-between gap-2 pb-3">
          <h2 className="font-thai text-base font-semibold text-[var(--wl-text)]">
            รายชื่อผู้ได้รับรางวัล
          </h2>
          <span className="tabular-nums text-xs font-medium text-[var(--wl-accent-text)]">
            {confirmedWinners.length} รายการ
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
                ? "border-[var(--wl-accent)] text-[var(--wl-text)] [[data-lucky-theme='light']_&]:border-[#343b53]"
                : "border-transparent text-[var(--wl-text-muted)] hover:text-[var(--wl-text)]"
            }`}
          >
            ทั้งหมด ({confirmedWinners.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filterMode === "current"}
            onClick={() => setFilterMode("current")}
            className={`cursor-pointer border-b-2 pb-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfd2b2] focus-visible:ring-offset-2 focus-visible:ring-offset-[#343b53] ${
              filterMode === "current"
                ? "border-[var(--wl-accent)] text-[var(--wl-text)] [[data-lucky-theme='light']_&]:border-[#343b53]"
                : "border-transparent text-[var(--wl-text-muted)] hover:text-[var(--wl-text)]"
            }`}
          >
            รางวัลปัจจุบัน
          </button>
        </div>
      </div>

      {/* Hairline-Separated Winner Ledger Rows */}
      <div className="flex-1 divide-y divide-[var(--wl-border)] overflow-y-auto">
        {visibleWinners.length === 0 ? (
          <div className="flex h-52 flex-col items-center justify-center gap-1.5 px-6 text-center text-xs text-[var(--wl-text-muted)]">
            <p className="font-medium text-[var(--wl-text)]">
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
                className={`px-5 py-3.5 transition-colors hover:bg-[var(--wl-accent)]/[0.06] ${
                  isGrand ? "bg-[var(--wl-accent)]/[0.09]" : ""
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="tabular-nums font-mono font-semibold text-[var(--wl-accent-text)]">
                      {winner.employeeId !== ballLabel
                        ? `#${ballLabel} · ${winner.employeeId}`
                        : `#${ballLabel}`}
                    </span>
                    <span className="truncate text-[var(--wl-text-muted)]">
                      {winner.prizeName}
                    </span>
                  </div>
                  <span className="tabular-nums shrink-0 text-[var(--wl-text-muted)]">
                    #{visibleWinners.length - index}
                  </span>
                </div>

                <div className="font-thai mt-1 text-base font-semibold leading-snug text-[var(--wl-text)]">
                  {winner.fullName}
                </div>

                <div className="mt-0.5 flex items-center justify-between gap-2 text-xs text-[var(--wl-text-muted)]">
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
      <div className="border-t border-[var(--wl-border)] px-5 py-3">
        <Link
          to="/admin/lucky-draw/results"
          className="group flex items-center justify-between text-xs font-medium text-[var(--wl-text)] transition-colors hover:text-[var(--wl-accent-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfd2b2] focus-visible:ring-offset-2 focus-visible:ring-offset-[#343b53]"
        >
          <span>สรุปผลทั้งหมด & Export CSV</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </aside>
  );
}
