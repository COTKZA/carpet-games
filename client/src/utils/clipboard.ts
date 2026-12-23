/**
 * navigator.clipboard ใช้ได้เฉพาะ https หรือ localhost
 * เมื่อเปิดเว็บผ่าน http://<IP วง LAN> จึงต้องคัดลอกผ่าน textarea แทน
 */
export async function copyText(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // ลองวิธีสำรองด้านล่าง
    }
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.readOnly = true;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    textarea.remove();
  }
}
