const LOCAL_ONLY_URL = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])([:/]|$)/i;

/** ลิงก์ที่เปิดได้เฉพาะในเครื่องเดียวกัน มือถือจะสแกนเข้าไม่ได้ */
export function isLocalOnlyUrl(url: string): boolean {
  return LOCAL_ONLY_URL.test(url);
}
