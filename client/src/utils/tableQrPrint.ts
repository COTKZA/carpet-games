export type PrintColumns = 2 | 3 | 4;

/** การ์ดที่มีรายชื่อต้องใช้พื้นที่มากกว่า จึงพิมพ์ได้น้อยใบต่อหน้ากว่าแบบ QR อย่างเดียว */
export const PRINT_PRESETS: Record<
  "withMembers" | "qrOnly",
  { cols: PrintColumns; label: string }[]
> = {
  withMembers: [
    { cols: 2, label: "2 คอลัมน์ (4/หน้า)" },
    { cols: 3, label: "3 คอลัมน์ (6/หน้า)" },
  ],
  qrOnly: [
    { cols: 2, label: "2 คอลัมน์ (6/หน้า)" },
    { cols: 3, label: "3 คอลัมน์ (12/หน้า)" },
    { cols: 4, label: "4 คอลัมน์ (20/หน้า)" },
  ],
};
