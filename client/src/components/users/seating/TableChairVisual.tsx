import {
  formatThaiDateTime,
  formatThaiShortTime,
} from "@/utils/seatingHelpers";
import type { PublicSeatingTable, SeatItem } from "@/types/seating";
import { Armchair, Check, Clock, User } from "lucide-react";

interface TableChairVisualProps {
  table: PublicSeatingTable;
  variant?: "compact" | "detailed";
  highlightSeatNo?: number | null;
  highlightQuery?: string;
  isSelected?: boolean;
  /** โต๊ะยาวในผัง ยืดเต็มความสูงและไล่เลขเก้าอี้วนจากด้านเวที */
  isLong?: boolean;
  onSelectTable?: () => void;
  onSelectSeat?: (seat: SeatItem) => void;
}

function splitSeatsLeftRight(seats: SeatItem[]): {
  left: SeatItem[];
  right: SeatItem[];
} {
  const sorted = [...seats].sort((a, b) => a.seatNo - b.seatNo);
  const splitAt = Math.ceil(sorted.length / 2);
  return {
    left: sorted.slice(0, splitAt),
    right: sorted.slice(splitAt),
  };
}

function seatMatchesQuery(seat: SeatItem, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return false;
  return (
    Boolean(seat.employeeId?.toLowerCase().includes(q)) ||
    Boolean(seat.fullName?.toLowerCase().includes(q)) ||
    Boolean(seat.department?.toLowerCase().includes(q))
  );
}

export const TableChairVisual = ({
  table,
  variant = "compact",
  highlightSeatNo = null,
  highlightQuery = "",
  isSelected = false,
  isLong = false,
  onSelectTable,
  onSelectSeat,
}: TableChairVisualProps) => {
  const { left, right } = splitSeatsLeftRight(table.seats);
  const allAssignedCheckedIn =
    table.assignedCount > 0 && table.checkedInCount === table.assignedCount;

  if (variant === "compact") {
    const queryLower = highlightQuery.trim().toLowerCase();
    const tableCodeMatches =
      queryLower.length > 0 && table.code.toLowerCase().includes(queryLower);
    const anySeatMatches =
      queryLower.length > 0 &&
      table.seats.some((s) => seatMatchesQuery(s, queryLower));
    const isMatched = tableCodeMatches || anySeatMatches;

    const renderCompactChair = (seat: SeatItem, side: "left" | "right") => {
      const isVacant = seat.userId === null;
      const isMatch = seatMatchesQuery(seat, queryLower);

      const tooltip = isVacant
        ? `โต๊ะ ${table.code} ที่นั่ง ${seat.seatNo}: เก้าอี้ว่าง`
        : seat.isCheckedIn
          ? `โต๊ะ ${table.code} ที่นั่ง ${seat.seatNo}: ${seat.fullName} (${seat.employeeId}) • เช็คอินแล้ว ${formatThaiDateTime(seat.checkedInAt)}`
          : `โต๊ะ ${table.code} ที่นั่ง ${seat.seatNo}: ${seat.fullName} (${seat.employeeId}) • ยังไม่เช็คอิน`;

      const colorClass = isVacant
        ? "border-dashed border-slate-300 bg-white/80"
        : seat.isCheckedIn
          ? "border-emerald-600 bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.55)]"
          : "border-slate-400 bg-slate-300";

      return (
        <span
          key={seat.id}
          title={tooltip}
          className={`flex h-3.5 w-3.5 items-center justify-center border transition-transform ${
            side === "left"
              ? "rounded-l-md rounded-r-[3px]"
              : "rounded-l-[3px] rounded-r-md"
          } ${colorClass} ${
            isMatch ? "scale-125 ring-2 ring-amber-400 ring-offset-1" : ""
          }`}
        >
          {seat.isCheckedIn && (
            <Check
              aria-hidden="true"
              className="h-2.5 w-2.5 stroke-[3] text-white"
            />
          )}
        </span>
      );
    };

    return (
      <button
        type="button"
        onClick={onSelectTable}
        aria-label={`โต๊ะ ${table.code} เช็คอินแล้ว ${table.checkedInCount} จาก ${table.assignedCount} คน`}
        className={`group flex w-full cursor-pointer justify-center gap-1 rounded-xl p-1 ${isLong ? "h-full items-stretch" : "items-center"} transition-all focus-visible:outline-2 focus-visible:outline-[#323b55] ${
          isSelected
            ? "bg-amber-100/90 ring-2 ring-[#323b55]"
            : isMatched
              ? "bg-amber-100/80 ring-2 ring-amber-400"
              : "hover:bg-white/60"
        }`}
      >
        {/* Left chairs */}
        <div
          className={`flex gap-1 ${isLong ? "flex-col-reverse justify-around py-1" : "flex-col"}`}
        >
          {left.map((seat) => renderCompactChair(seat, "left"))}
        </div>

        {/* Table body */}
        <div
          className={`flex min-h-[54px] min-w-[54px] flex-1 flex-col items-center justify-center rounded-lg border px-1.5 py-1 text-center shadow-xs transition group-hover:shadow-md ${
            allAssignedCheckedIn
              ? "border-emerald-700 bg-gradient-to-b from-emerald-600 to-emerald-700 text-white"
              : "border-[#253152] bg-gradient-to-b from-[#2f4578] to-[#1e2d52] text-white"
          }`}
        >
          <span
            className={`font-['Fredoka','Anuphan',system-ui,sans-serif] leading-none font-bold tracking-tight ${isLong ? "text-4xl" : "text-sm"}`}
          >
            {table.code}
          </span>
          <span
            className={`mt-1 rounded-full px-1.5 py-0.5 text-[10px] leading-none font-bold tabular-nums ${
              allAssignedCheckedIn
                ? "bg-white/20 text-white"
                : table.checkedInCount > 0
                  ? "bg-emerald-400/25 text-emerald-200"
                  : "bg-white/12 text-white/80"
            }`}
          >
            {table.checkedInCount}/{table.assignedCount}
          </span>
        </div>

        {/* Right chairs */}
        <div
          className={`flex flex-col gap-1 ${isLong ? "justify-around py-1" : ""}`}
        >
          {right.map((seat) => renderCompactChair(seat, "right"))}
        </div>
      </button>
    );
  }

  // Detailed table diagram (large visual with 6 chair cards + green/gray state)
  const renderDetailedChairCard = (seat: SeatItem, side: "left" | "right") => {
    const isVacant = seat.userId === null;
    const isHighlighted = highlightSeatNo === seat.seatNo;
    const interactive = Boolean(onSelectSeat);

    const cardColor = isVacant
      ? "border-dashed border-slate-300 bg-slate-50/80 text-slate-500"
      : seat.isCheckedIn
        ? "border-emerald-300 bg-emerald-50/90 text-emerald-950"
        : "border-slate-200 bg-slate-100/90 text-slate-700";

    const chairIconBox = isVacant
      ? "border border-dashed border-slate-300 bg-white text-slate-400"
      : seat.isCheckedIn
        ? "bg-emerald-500 text-white shadow-[0_4px_12px_rgba(16,185,129,0.35)]"
        : "bg-slate-400 text-white";

    const content = (
      <div
        className={`flex w-full items-center gap-2.5 rounded-xl border p-2.5 text-left transition ${cardColor} ${
          isHighlighted
            ? "ring-2 ring-[#a89772] ring-offset-2"
            : interactive
              ? "hover:border-[#323b55]/50 hover:shadow-xs"
              : ""
        } ${side === "left" ? "flex-row" : "flex-row @xl:flex-row-reverse @xl:text-right"}`}
      >
        <div
          className={`flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-xl ${chairIconBox}`}
        >
          <Armchair aria-hidden="true" className="h-4 w-4" />
          <span className="text-[10px] leading-none font-bold tabular-nums">
            #{seat.seatNo}
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <div
            className={`flex items-center gap-1.5 ${
              side === "right" ? "@xl:justify-end" : ""
            }`}
          >
            <p className="min-w-0 text-sm font-bold wrap-break-word">
              {isVacant ? "เก้าอี้ว่าง" : seat.fullName}
            </p>
            {isHighlighted && (
              <span className="shrink-0 rounded-full bg-[#323b55] px-2 py-0.5 text-[10px] font-bold text-[#f3e6c8]">
                คุณ
              </span>
            )}
          </div>

          {!isVacant && (
            <p className="line-clamp-2 text-xs opacity-85">
              {seat.employeeId} • {seat.department ?? "ไม่ระบุแผนก"}
            </p>
          )}

          <div
            className={`mt-1 flex items-center gap-1 text-xs font-semibold ${
              side === "right" ? "@xl:justify-end" : ""
            }`}
          >
            {isVacant ? (
              <span className="inline-flex items-center gap-1 text-slate-600">
                <User aria-hidden="true" className="h-3 w-3" />
                รอระบุรายชื่อ
              </span>
            ) : seat.isCheckedIn ? (
              <span className="inline-flex items-center gap-1 text-emerald-700 tabular-nums">
                <Check aria-hidden="true" className="h-3 w-3 stroke-[2.5]" />
                เช็คอิน {formatThaiShortTime(seat.checkedInAt)} น.
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-slate-600">
                <Clock aria-hidden="true" className="h-3 w-3" />
                ยังไม่เช็คอิน
              </span>
            )}
          </div>
        </div>
      </div>
    );

    if (onSelectSeat) {
      return (
        <button
          key={seat.id}
          type="button"
          onClick={() => onSelectSeat(seat)}
          className="w-full cursor-pointer text-left"
        >
          {content}
        </button>
      );
    }

    return <div key={seat.id}>{content}</div>;
  };

  return (
    <div className="@container">
      <div className="grid grid-cols-1 gap-2.5 @xl:grid-cols-[minmax(0,1fr)_116px_minmax(0,1fr)] @xl:gap-3">
        {/* Left side seats (1-3) */}
        <div className="space-y-2.5">
          {left.map((seat) => renderDetailedChairCard(seat, "left"))}
        </div>

        {/* Center Table */}
        <div
          className={`hidden min-h-[216px] flex-col items-center justify-center rounded-2xl border-2 px-3 py-5 text-center text-white shadow-md @xl:flex ${
            allAssignedCheckedIn
              ? "border-emerald-700 bg-gradient-to-b from-emerald-600 to-emerald-700"
              : "border-[#253152] bg-gradient-to-b from-[#323b55] to-[#1e2436]"
          }`}
        >
          <span className="text-[11px] font-bold tracking-wider text-white/75 uppercase">
            โต๊ะ
          </span>
          <span className="mt-0.5 font-['Fredoka','Anuphan',system-ui,sans-serif] text-3xl font-bold tracking-tight">
            {table.code}
          </span>
          <span className="mt-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold tabular-nums">
            {table.checkedInCount} / {table.assignedCount} คน
          </span>
        </div>

        {/* Right side seats (4-6) */}
        <div className="space-y-2.5">
          {right.map((seat) => renderDetailedChairCard(seat, "right"))}
        </div>
      </div>
    </div>
  );
};
