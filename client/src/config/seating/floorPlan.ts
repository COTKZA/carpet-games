/**
 * ผังโต๊ะตามแผนผังจัดงาน 30 ธ.ค. 2569
 * แต่ละคอลัมน์เรียงจากโต๊ะที่ใกล้เวทีที่สุดออกไป และเรียงคอลัมน์จากซ้ายไปขวาตามภาพ (เวทีอยู่ด้านล่าง)
 * ถ้าผังเปลี่ยน แก้ที่ไฟล์นี้ที่เดียว
 */
const ROWS_PER_BLOCK = 4;

/** โต๊ะยาวที่กินพื้นที่ทั้ง 4 แถวของคอลัมน์ */
const LONG_TABLE_CODES = new Set(["1"]);

const FRONT_COLUMNS = [
  ["A1", "A2", "A3", "A4"],
  ["A9", "A10", "A11", "B1"],
  ["B6", "B7", "B8", "B9"],
  ["1"],
  ["C6", "C7", "C8", "C9"],
  ["D3", "D4", "D5", "D6"],
  ["D11", "E1", "E2", "E3"],
  ["E7", "E8", "E9", "E10"],
  ["F4", "F5", "F6", "F7"],
];

const BACK_COLUMNS = [
  ["A5", "A6", "A7", "A8"],
  ["B2", "B3", "B4", "B5"],
  ["B10", "B11", "C1"],
  ["C2", "C3", "C4", "C5"],
  ["C10", "C11", "D1", "D2"],
  ["D7", "D8", "D9", "D10"],
  ["E4", "E5", "E6"],
  ["E11", "F1", "F2", "F3"],
  ["F8", "F9", "F10", "F11"],
];

export interface FloorPlanSlot {
  code: string;
  /** ตำแหน่งใน CSS grid เริ่มที่ 1 */
  column: number;
  row: number;
  rowSpan: number;
}

function toSlots(columns: string[][]): FloorPlanSlot[] {
  return columns.flatMap((codes, columnIndex) =>
    codes.map((code, rowsFromStage) => {
      const isLong = LONG_TABLE_CODES.has(code);
      return {
        code,
        column: columnIndex + 1,
        row: isLong ? 1 : ROWS_PER_BLOCK - rowsFromStage,
        rowSpan: isLong ? ROWS_PER_BLOCK : 1,
      };
    }),
  );
}

/** โซนใกล้เวที อยู่หน้าทางเดิน */
export const FRONT_SLOTS = toSlots(FRONT_COLUMNS);
/** โซนด้านหลัง อยู่หลังทางเดิน */
export const BACK_SLOTS = toSlots(BACK_COLUMNS);

const PLANNED_CODES = new Set(
  [...FRONT_SLOTS, ...BACK_SLOTS].map((slot) => slot.code),
);

export function isPlannedTable(code: string): boolean {
  return PLANNED_CODES.has(code.toUpperCase());
}

/** คำบอกทางให้ผู้ร่วมงานหาโต๊ะเจอ เช่น "โซนหน้า แถวที่ 2 จากเวที" */
export function getTableLocationHint(code: string): string {
  const normalized = code.toUpperCase();

  const front = FRONT_SLOTS.find((slot) => slot.code === normalized);
  if (front) {
    return front.rowSpan > 1
      ? "โซนหน้า โต๊ะยาวติดหน้าเวที"
      : `โซนหน้า แถวที่ ${ROWS_PER_BLOCK - front.row + 1} จากเวที`;
  }

  const back = BACK_SLOTS.find((slot) => slot.code === normalized);
  if (back) {
    return `โซนหลังทางเดิน แถวที่ ${ROWS_PER_BLOCK - back.row + 1} จากทางเดิน`;
  }

  return "โต๊ะเสริม สอบถามตำแหน่งได้จากทีมงาน";
}
