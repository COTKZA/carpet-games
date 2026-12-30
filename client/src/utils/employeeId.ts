export const EMPLOYEE_ID_MAX_LENGTH = 7;

export const EMPLOYEE_ID_RULE = {
  value: /^[0-9]{1,7}$/,
  message: "รหัสพนักงานต้องเป็นตัวเลขไม่เกิน 7 ตัว",
};

/** ตัดทุกอย่างที่ไม่ใช่ 0-9 ก่อนจำกัดความยาว เพื่อให้วาง "673-0063" แล้วได้ครบทุกหลัก */
export function sanitizeEmployeeId(value: string): string {
  return value.replace(/[^0-9]/g, "").slice(0, EMPLOYEE_ID_MAX_LENGTH);
}
