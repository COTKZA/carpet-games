import {
  BACK_SLOTS,
  FRONT_SLOTS,
  getTableLocationHint,
  isPlannedTable,
  type FloorPlanSlot,
} from "@/config/seating/floorPlan";

interface MiniFloorPlanProps {
  /** โต๊ะของผู้ใช้ */
  tableCode: string;
  /** โต๊ะที่ผู้ใช้ยืนอยู่ตอนนี้ เช่น โต๊ะที่เพิ่งสแกนผิด */
  currentTableCode?: string;
}

const MiniFloorPlan = ({ tableCode, currentTableCode }: MiniFloorPlanProps) => {
  const mine = tableCode.toUpperCase();
  const current = currentTableCode?.toUpperCase();

  // โต๊ะเสริมไม่มีตำแหน่งในผัง จึงไฮไลต์ไม่ได้
  if (!isPlannedTable(mine)) return null;

  const isCurrentShown =
    current !== undefined && current !== mine && isPlannedTable(current);

  const renderBlock = (slots: FloorPlanSlot[]) => (
    <div className="grid grid-cols-9 grid-rows-[repeat(4,1.75rem)] gap-1 sm:grid-rows-[repeat(4,2.25rem)] sm:gap-1.5">
      {slots.map((slot) => (
        <div
          key={slot.code}
          style={{
            gridColumn: slot.column,
            gridRow: `${slot.row} / span ${slot.rowSpan}`,
          }}
          className={`flex items-center justify-center rounded-md ${
            slot.code === mine
              ? "z-10 bg-[#d92d20] text-white ring-2 ring-[#d92d20] ring-offset-2"
              : isCurrentShown && slot.code === current
                ? "z-10 bg-white text-[#8a4b00] ring-2 ring-[#b45309]"
                : "bg-[#e3e8f2] text-[#56607a]"
          }`}
        >
          {slot.code}
        </div>
      ))}
    </div>
  );

  return (
    <figure className="mx-auto w-full max-w-lg">
      <div
        role="img"
        aria-label={`ผังงาน โต๊ะ ${mine} อยู่${getTableLocationHint(mine)}`}
        className="font-['Fredoka','Anuphan',system-ui,sans-serif] text-[11px] leading-none font-semibold min-[360px]:text-xs sm:text-sm"
      >
        {renderBlock(BACK_SLOTS)}
        <div className="my-2 rounded-md bg-[#fdf0cf] py-1.5 text-center text-xs text-[#7a5200]">
          ทางเดิน (เข้า - ออก)
        </div>
        {renderBlock(FRONT_SLOTS)}
        <div className="mx-auto mt-3 w-3/5 rounded-lg bg-[#1e2d52] py-2.5 text-center text-sm text-white">
          เวที
        </div>
      </div>

      <figcaption className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-sm font-semibold text-[#475375]">
        <span className="inline-flex items-center gap-2">
          <span
            aria-hidden="true"
            className="h-3.5 w-3.5 rounded bg-[#d92d20]"
          />
          โต๊ะของคุณ {mine}
        </span>
        {isCurrentShown && (
          <span className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-3.5 w-3.5 rounded bg-white ring-2 ring-[#b45309]"
            />
            คุณอยู่ตรงนี้ {current}
          </span>
        )}
      </figcaption>
    </figure>
  );
};

export default MiniFloorPlan;
