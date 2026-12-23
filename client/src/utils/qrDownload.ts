import type { AdminRoomQr } from "@/types/admin";
import type { TableQrItem } from "@/types/seating";

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) {
    crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function getDosDateTime(date: Date): { dosTime: number; dosDate: number } {
  const year = Math.max(1980, date.getFullYear());
  const dosTime =
    ((date.getHours() & 0x1f) << 11) |
    ((date.getMinutes() & 0x3f) << 5) |
    ((date.getSeconds() >> 1) & 0x1f);
  const dosDate =
    (((year - 1980) & 0x7f) << 9) |
    (((date.getMonth() + 1) & 0x0f) << 5) |
    (date.getDate() & 0x1f);
  return { dosTime, dosDate };
}

export interface ZipEntryInput {
  name: string;
  data: Uint8Array;
}

export function createZipBlob(entries: ZipEntryInput[]): Blob {
  const encoder = new TextEncoder();
  const { dosTime, dosDate } = getDosDateTime(new Date());

  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const data = entry.data;
    const checksum = crc32(data);

    // Local File Header (30 bytes + filename)
    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true); // UTF-8 filename flag
    lv.setUint16(8, 0, true); // STORE (no compression; PNG is already compressed)
    lv.setUint16(10, dosTime, true);
    lv.setUint16(12, dosDate, true);
    lv.setUint32(14, checksum, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, data);

    // Central Directory File Header (46 bytes + filename)
    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, dosTime, true);
    cv.setUint16(14, dosDate, true);
    cv.setUint32(16, checksum, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + data.length;
  }

  const centralDirSize = centralParts.reduce((sum, p) => sum + p.length, 0);

  // End of Central Directory Record (22 bytes)
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralDirSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const blobParts: BlobPart[] = [
    ...localParts.map((part) => new Uint8Array(part)),
    ...centralParts.map((part) => new Uint8Array(part)),
    new Uint8Array(eocd),
  ];

  return new Blob(blobParts, { type: "application/zip" });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("ไม่สามารถโหลดรูป QR Code ได้"));
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

interface QrCardInput {
  qrDataUrl: string;
  title: string;
  subtitle?: string;
}

function fitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  // Split by grapheme so Thai vowels and tone marks stay with their consonant
  const chars = Array.from(
    new Intl.Segmenter("th", { granularity: "grapheme" }).segment(text),
    (part) => part.segment,
  );
  while (
    chars.length > 0 &&
    ctx.measureText(`${chars.join("")}…`).width > maxWidth
  ) {
    chars.pop();
  }
  return `${chars.join("")}…`;
}

async function renderQrCardPng(card: QrCardInput): Promise<Blob> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const qrImg = await loadImage(card.qrDataUrl);

  const width = 660;
  const height = 760;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("เบราว์เซอร์ไม่รองรับการสร้างรูปภาพ Canvas");
  }

  // White card background
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);

  // Subtle card frame
  drawRoundedRect(ctx, 16, 16, width - 32, height - 32, 24);
  ctx.strokeStyle = "#d6dce8";
  ctx.lineWidth = 4;
  ctx.stroke();

  // Sharp QR Code image on top
  const qrSize = 540;
  const qrX = Math.round((width - qrSize) / 2);
  const qrY = 48;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
  ctx.imageSmoothingEnabled = true;

  // Label strictly below QR Code
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#1e2436";
  ctx.font = "700 72px 'Fredoka', 'Anuphan', system-ui, sans-serif";
  ctx.fillText(card.title, width / 2, card.subtitle ? 642 : 668);

  if (card.subtitle) {
    ctx.fillStyle = "#525a6e";
    ctx.font = "600 30px 'Anuphan', system-ui, sans-serif";
    ctx.fillText(fitText(ctx, card.subtitle, width - 96), width / 2, 704);
  }

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (result) resolve(result);
        else reject(new Error("ไม่สามารถแปลงรูป QR Code เป็น PNG ได้"));
      },
      "image/png",
      1,
    );
  });
}

export async function renderLabeledQrPng(
  item: Pick<TableQrItem, "code" | "zone" | "qrDataUrl">,
): Promise<{ blob: Blob; bytes: Uint8Array; filename: string }> {
  const blob = await renderQrCardPng({
    qrDataUrl: item.qrDataUrl,
    title: `โต๊ะ ${item.code}`,
  });

  const bytes = new Uint8Array(await blob.arrayBuffer());
  return {
    blob,
    bytes,
    filename: `QR-Table-${item.code}.png`,
  };
}

function triggerBrowserDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadSingleLabeledQr(
  item: Pick<TableQrItem, "code" | "zone" | "qrDataUrl">,
): Promise<void> {
  const { blob, filename } = await renderLabeledQrPng(item);
  triggerBrowserDownload(blob, filename);
}

export async function downloadRoomQr(
  room: Pick<AdminRoomQr, "code" | "title" | "qrDataUrl">,
): Promise<void> {
  const blob = await renderQrCardPng({
    qrDataUrl: room.qrDataUrl,
    title: room.code,
    subtitle: room.title,
  });
  triggerBrowserDownload(blob, `QR-Room-${room.code}.png`);
}

export async function downloadAllLabeledQrsAsZip(
  items: Pick<TableQrItem, "code" | "zone" | "qrDataUrl">[],
  zipFilename: string,
  onProgress?: (done: number, total: number) => void,
): Promise<void> {
  const entries: ZipEntryInput[] = [];
  const total = items.length;

  for (let i = 0; i < total; i += 1) {
    const { bytes, filename } = await renderLabeledQrPng(items[i]);
    entries.push({ name: filename, data: bytes });
    onProgress?.(i + 1, total);
  }

  const zipBlob = createZipBlob(entries);
  triggerBrowserDownload(zipBlob, zipFilename);
}
