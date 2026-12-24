import { TableChairVisual } from "@/components/users/seating/TableChairVisual";
import {
  BACK_SLOTS,
  FRONT_SLOTS,
  isPlannedTable,
  type FloorPlanSlot,
} from "@/config/seating/floorPlan";
import type { AdminSeatingTable } from "@/types/seating";
import { ArrowLeftRight, Sparkles } from "lucide-react";

interface FloorPlanGridProps {
  tables: AdminSeatingTable[];
  matchingTableIds: Set<number> | null;
  searchQuery: string;
  selectedTableId: number | null;
  onSelectTable: (table: AdminSeatingTable) => void;
}

export const FloorPlanGrid = ({
  tables,
  matchingTableIds,
  searchQuery,
  selectedTableId,
  onSelectTable,
}: FloorPlanGridProps) => {
  const tableByCode = new Map(
    tables.map((table) => [table.code.toUpperCase(), table]),
  );
  const extraTables = tables.filter((table) => !isPlannedTable(table.code));

  extraTables.sort(
    (a, b) =>
      b.rowNumber - a.rowNumber ||
      a.code.localeCompare(b.code, undefined, { numeric: true }),
  );

  const renderTable = (table: AdminSeatingTable, isLong = false) => {
    const isDimmed =
      matchingTableIds !== null && !matchingTableIds.has(table.id);

    return (
      <div
        className={`h-full transition-opacity duration-200 ${
          isDimmed ? "opacity-25 hover:opacity-80" : "opacity-100"
        }`}
      >
        <TableChairVisual
          table={table}
          variant="compact"
          isLong={isLong}
          highlightQuery={searchQuery}
          isSelected={selectedTableId === table.id}
          onSelectTable={() => onSelectTable(table)}
        />
      </div>
    );
  };

  const renderBlock = (slots: FloorPlanSlot[]) => (
    <div className="grid grid-cols-9 grid-rows-[repeat(4,minmax(62px,auto))] gap-x-2 gap-y-1.5">
      {slots.map((slot) => {
        const table = tableByCode.get(slot.code);
        const isLong = slot.rowSpan > 1;

        return (
          <div
            key={slot.code}
            style={{
              gridColumn: slot.column,
              gridRow: `${slot.row} / span ${slot.rowSpan}`,
            }}
          >
            {table ? (
              renderTable(table, isLong)
            ) : (
              <div className="flex h-full flex-col items-center justify-center rounded-lg border border-dashed border-slate-400 bg-white/60 px-1 text-center text-[11px] font-semibold text-slate-600">
                <span className="text-sm font-bold">{slot.code}</span>
                <span>ยังไม่มีในระบบ</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );

  const aisleBar = (
    <div className="my-3 flex items-center justify-center gap-2 rounded-xl border border-amber-300/70 bg-linear-to-r from-amber-50 via-amber-100/90 to-amber-50 px-4 py-1.5 text-xs font-bold text-amber-900 shadow-2xs">
      <ArrowLeftRight
        aria-hidden="true"
        className="h-3.5 w-3.5 text-amber-700"
      />
      <span>ทางเดิน (เข้า - ออก) 1.4 ม.</span>
    </div>
  );

  return (
    <div className="overflow-x-auto pb-2">
      <div className="min-w-240 rounded-2xl border border-emerald-900/15 bg-linear-to-b from-[#eef5ea] via-[#f4f8f1] to-[#edf2f7] p-4 sm:p-6">
        {/* Legend + Top Tree Line Header */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-700/20 bg-white/90 px-3 py-1 text-xs font-bold text-emerald-900 shadow-2xs">
            ผังจัดงาน (เวทีอยู่ด้านล่าง)
          </span>

          <div className="flex flex-wrap items-center gap-3 rounded-full border border-[#d6dce8] bg-white/90 px-3.5 py-1 text-xs font-semibold text-[#475375]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-xs border border-emerald-600 bg-emerald-500" />
              เช็คอินแล้ว (สีเขียว)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-xs border border-slate-400 bg-slate-300" />
              ยังไม่เช็คอิน (สีเทา)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-xs border border-dashed border-slate-400 bg-white" />
              เก้าอี้ว่าง
            </span>
          </div>
        </div>

        {/* Main Floor Grid (+ Optional Extra Tables Column on Left) */}
        <div
          className={
            extraTables.length > 0
              ? "grid grid-cols-[120px_1fr] items-end gap-4"
              : ""
          }
        >
          {extraTables.length > 0 && (
            <div className="flex flex-col justify-end space-y-1.5 rounded-xl border border-dashed border-[#a89772]/70 bg-white/55 p-2">
              <p className="mb-1 text-center text-[11px] font-bold text-[#323b55]">
                โต๊ะเสริม ({extraTables.length})
              </p>
              {extraTables.map((table) => (
                <div key={table.id}>{renderTable(table)}</div>
              ))}
            </div>
          )}

          <div>
            {renderBlock(BACK_SLOTS)}
            {aisleBar}
            {renderBlock(FRONT_SLOTS)}
          </div>
        </div>

        {/* Front walkway + Stage matching site layout */}
        <div className="mt-4 flex flex-col items-center">
          <p className="text-[11px] font-semibold text-emerald-900/75">
            ↑ พื้นที่หน้ากว้าง 2.60 ม. ↑
          </p>
          <div className="mt-2 flex w-full max-w-md flex-col items-center justify-center rounded-2xl border-2 border-[#a89772]/60 bg-linear-to-r from-[#1e2d52] via-[#2b4275] to-[#1e2d52] px-6 py-4 text-white shadow-[0_10px_24px_rgba(30,45,82,0.3)]">
            <div className="flex items-center gap-2">
              <Sparkles aria-hidden="true" className="h-4 w-4 text-[#f3e6c8]" />
              <span className="text-base font-bold tracking-wide">
                เวที (STAGE)
              </span>
              <Sparkles aria-hidden="true" className="h-4 w-4 text-[#f3e6c8]" />
            </div>
            <span className="mt-0.5 text-xs font-medium text-white/80">
              ขนาด 5.00 × 2.40 ม.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
