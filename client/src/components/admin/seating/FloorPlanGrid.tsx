import { TableChairVisual } from "@/components/users/seating/TableChairVisual";
import type { AdminSeatingTable } from "@/types/seating";
import { ArrowLeftRight, Sparkles } from "lucide-react";

const MAIN_ZONES = ["A", "B", "C", "D", "E", "F"] as const;
const BACK_ROWS = [11, 10, 9] as const;
const MIDDLE_ROWS = [8, 7, 6, 5] as const;
const FRONT_ROWS = [4, 3, 2, 1] as const;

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
  const tableByZoneRow = new Map<string, AdminSeatingTable>();
  const extraTables: AdminSeatingTable[] = [];

  for (const table of tables) {
    const z = table.zone.toUpperCase();
    if (
      (MAIN_ZONES as readonly string[]).includes(z) &&
      table.rowNumber >= 1 &&
      table.rowNumber <= 11
    ) {
      tableByZoneRow.set(`${z}:${table.rowNumber}`, table);
    } else {
      extraTables.push(table);
    }
  }

  extraTables.sort(
    (a, b) =>
      b.rowNumber - a.rowNumber ||
      a.code.localeCompare(b.code, undefined, { numeric: true }),
  );

  const renderCell = (table: AdminSeatingTable | undefined, key: string) => {
    if (!table) {
      return <div key={key} className="min-h-[62px]" />;
    }

    const isDimmed =
      matchingTableIds !== null && !matchingTableIds.has(table.id);

    return (
      <div
        key={table.id}
        className={`transition-opacity duration-200 ${isDimmed ? "opacity-25 hover:opacity-80" : "opacity-100"
          }`}
      >
        <TableChairVisual
          table={table}
          variant="compact"
          highlightQuery={searchQuery}
          isSelected={selectedTableId === table.id}
          onSelectTable={() => onSelectTable(table)}
        />
      </div>
    );
  };

  const renderBlock = (rows: readonly number[]) => (
    <div className="space-y-1.5">
      {rows.map((rowNum) => (
        <div
          key={rowNum}
          className="grid grid-cols-6 gap-2 sm:gap-3"
        >
          {MAIN_ZONES.map((zone) =>
            renderCell(tableByZoneRow.get(`${zone}:${rowNum}`), `${zone}:${rowNum}`),
          )}
        </div>
      ))}
    </div>
  );

  const aisleBar = (
    <div className="my-3 flex items-center justify-center gap-2 rounded-xl border border-amber-300/70 bg-gradient-to-r from-amber-50 via-amber-100/90 to-amber-50 px-4 py-1.5 text-xs font-bold text-amber-900 shadow-2xs">
      <ArrowLeftRight aria-hidden="true" className="h-3.5 w-3.5 text-amber-700" />
      <span>ทางเดินตัดขวาง (เข้า - ออก) 1.365 ม.</span>
    </div>
  );

  return (
    <div className="overflow-x-auto pb-2">
      <div className="min-w-[740px] rounded-2xl border border-emerald-900/15 bg-gradient-to-b from-[#eef5ea] via-[#f4f8f1] to-[#edf2f7] p-4 sm:p-6">
        {/* Legend + Top Tree Line Header */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-700/20 bg-white/90 px-3 py-1 text-xs font-bold text-emerald-900 shadow-2xs">
            ผังจัดงานจริง (แถว A–F × 11 โต๊ะ)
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
              {extraTables.map((table) => renderCell(table, `extra:${table.id}`))}
            </div>
          )}

          <div>
            {/* Back block: rows 11, 10, 9 */}
            {renderBlock(BACK_ROWS)}
            {aisleBar}
            {/* Middle block: rows 8, 7, 6, 5 */}
            {renderBlock(MIDDLE_ROWS)}
            {aisleBar}
            {/* Front block: rows 4, 3, 2, 1 */}
            {renderBlock(FRONT_ROWS)}

            {/* Column labels */}
            <div className="mt-2.5 grid grid-cols-6 gap-2 sm:gap-3">
              {MAIN_ZONES.map((zone) => (
                <div
                  key={zone}
                  className="rounded-lg bg-[#1e2436] py-1.5 text-center text-xs font-bold text-[#f3e6c8] shadow-2xs"
                >
                  แถว {zone}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Front walkway + Stage matching site layout */}
        <div className="mt-4 flex flex-col items-center">
          <p className="text-[11px] font-semibold text-emerald-900/75">
            ↑ พื้นที่หน้ากว้าง 2.60 ม. ↑
          </p>
          <div className="mt-2 flex w-full max-w-md flex-col items-center justify-center rounded-2xl border-2 border-[#a89772]/60 bg-gradient-to-r from-[#1e2d52] via-[#2b4275] to-[#1e2d52] px-6 py-4 text-white shadow-[0_10px_24px_rgba(30,45,82,0.3)]">
            <div className="flex items-center gap-2">
              <Sparkles aria-hidden="true" className="h-4 w-4 text-[#f3e6c8]" />
              <span className="text-base font-bold tracking-wide">เวที (STAGE)</span>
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
