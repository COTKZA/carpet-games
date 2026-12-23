import type { TableQrItem } from "@/types/seating";
import { createImagePdf, type PdfPageImage } from "@/utils/imagePdf";
import type { PrintColumns } from "@/utils/tableQrPrint";

/**
 * วาดหน้า A4 ลง canvas แล้วรวมเป็น PDF เพราะเบราว์เซอร์จัดสระและวรรณยุกต์ไทยให้ถูกต้อง
 * ขนาดทั้งหมดเป็นมิลลิเมตรและตรงกับ TableQrPrintSheet ถ้าแก้ที่หนึ่งให้แก้อีกที่ด้วย
 */
const PX_PER_MM = 10;
const PAGE = { width: 210, height: 297, margin: 10 };
const GAP: Record<PrintColumns, number> = { 2: 5, 3: 4, 4: 3 };
const MM_PER_PT = 25.4 / 72;

const TITLE_FONT = "'Fredoka', 'Anuphan', system-ui, sans-serif";
const BODY_FONT = "'Anuphan', system-ui, sans-serif";

interface CardSpec {
  qr: number;
  titlePt: number;
  titleGap: number;
  height: number;
  padding: number;
}

const QR_ONLY: Record<PrintColumns, CardSpec> = {
  2: { qr: 62, titlePt: 26, titleGap: 4, height: 88, padding: 5 },
  3: { qr: 46, titlePt: 20, titleGap: 3, height: 65, padding: 3.5 },
  4: { qr: 36, titlePt: 15, titleGap: 2, height: 52, padding: 2.5 },
};
const WITH_MEMBERS: Record<2 | 3, CardSpec & { bodyPt: number }> = {
  2: { qr: 56, titlePt: 24, titleGap: 1, height: 134, padding: 4, bodyPt: 9 },
  3: { qr: 46, titlePt: 20, titleGap: 1, height: 134, padding: 3, bodyPt: 8.5 },
};

interface TextRun {
  text: string;
  /** ตำแหน่งนับจากมุมซ้ายบนของพื้นที่รายชื่อ */
  x: number;
  y: number;
  bold: boolean;
  color: string;
}

interface MemberList {
  runs: TextRun[];
  rules: { y: number; color: string }[];
  height: number;
}

interface TableQrPdfOptions {
  columns: PrintColumns;
  showMembers: boolean;
  onProgress?: (done: number, total: number) => void;
}

const px = (mm: number) => mm * PX_PER_MM;
const ptToPx = (pt: number) => px(pt * MM_PER_PT);

function setBodyFont(
  ctx: CanvasRenderingContext2D,
  pt: number,
  bold: boolean,
): void {
  ctx.font = `${bold ? 600 : 400} ${ptToPx(pt)}px ${BODY_FONT}`;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidthMm: number,
): string[] {
  const maxWidth = px(maxWidthMm);
  const segmenter = new Intl.Segmenter("th", { granularity: "word" });
  const lines: string[] = [];
  let line = "";

  for (const { segment } of segmenter.segment(text.trim())) {
    if (line && ctx.measureText((line + segment).trimEnd()).width > maxWidth) {
      lines.push(line.trimEnd());
      line = segment.trimStart();
    } else {
      line += segment;
    }
  }
  if (line.trim()) lines.push(line.trimEnd());
  return lines.length > 0 ? lines : ["-"];
}

function layoutMembers(
  ctx: CanvasRenderingContext2D,
  item: TableQrItem,
  columns: 2 | 3,
  width: number,
): MemberList {
  const { bodyPt } = WITH_MEMBERS[columns];
  const lineHeight = bodyPt * MM_PER_PT * 1.3;
  const rowPadding = 1.2;
  const list: MemberList = { runs: [], rules: [], height: 0 };
  const members = item.seats.filter((seat) => seat.fullName !== null);
  let y = 0;

  const addLines = (
    lines: string[],
    x: number,
    top: number,
    bold: boolean,
    color = "#000000",
  ) => {
    lines.forEach((text, index) =>
      list.runs.push({ text, x, y: top + index * lineHeight, bold, color }),
    );
  };
  const wrap = (text: string, maxWidth: number, bold: boolean) => {
    setBodyFont(ctx, bodyPt, bold);
    return wrapText(ctx, text, maxWidth);
  };

  if (members.length === 0) {
    addLines(["ยังไม่มีรายชื่อประจำโต๊ะ"], 0, 0, false, "#475569");
    return { ...list, height: lineHeight };
  }

  setBodyFont(ctx, bodyPt, true);
  const idTexts = members.map((seat) => seat.employeeId ?? "-");
  if (columns === 2) idTexts.push("รหัสพนักงาน");
  const idWidth =
    Math.max(...idTexts.map((text) => ctx.measureText(text).width)) /
      PX_PER_MM +
    2;

  if (columns === 2) {
    const departmentWidth = (width - idWidth) * 0.4;
    const nameWidth = width - idWidth - departmentWidth;
    const departmentX = idWidth + nameWidth;

    addLines(["รหัสพนักงาน"], 0, 1, true);
    addLines(["ชื่อ-นามสกุล"], idWidth, 1, true);
    addLines(["แผนก"], departmentX, 1, true);
    y = lineHeight + 2;
    list.rules.push({ y, color: "#64748b" });

    members.forEach((seat, index) => {
      if (index > 0) list.rules.push({ y, color: "#e2e8f0" });
      const name = wrap(seat.fullName ?? "-", nameWidth - 2, true);
      const department = wrap(seat.department ?? "-", departmentWidth, false);
      addLines([seat.employeeId ?? "-"], 0, y + rowPadding, true);
      addLines(name, idWidth, y + rowPadding, true);
      addLines(department, departmentX, y + rowPadding, false);
      y +=
        Math.max(name.length, department.length) * lineHeight + rowPadding * 2;
    });
  } else {
    members.forEach((seat, index) => {
      list.rules.push({ y, color: index === 0 ? "#64748b" : "#e2e8f0" });
      const name = wrap(seat.fullName ?? "-", width - idWidth, true);
      const department = wrap(seat.department ?? "-", width - idWidth, false);
      addLines([seat.employeeId ?? "-"], 0, y + rowPadding, true);
      addLines(name, idWidth, y + rowPadding, true);
      addLines(
        department,
        idWidth,
        y + rowPadding + name.length * lineHeight,
        false,
        "#334155",
      );
      y += (name.length + department.length) * lineHeight + rowPadding * 2;
    });
  }

  return { ...list, height: y };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("ไม่สามารถโหลดรูป QR Code ได้"));
    img.src = src;
  });
}

async function canvasToJpeg(canvas: HTMLCanvasElement): Promise<PdfPageImage> {
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (result) =>
        result ? resolve(result) : reject(new Error("ไม่สามารถสร้างหน้า PDF ได้")),
      "image/jpeg",
      0.92,
    ),
  );
  return {
    jpeg: new Uint8Array(await blob.arrayBuffer()),
    widthPx: canvas.width,
    heightPx: canvas.height,
  };
}

async function loadFonts(): Promise<void> {
  const sample = "โต๊ะ ก 1";
  await Promise.all([
    document.fonts.load("700 40px Fredoka", sample),
    document.fonts.load("700 40px Anuphan", sample),
    document.fonts.load("600 20px Anuphan", sample),
    document.fonts.load("400 20px Anuphan", sample),
  ]);
}

export async function createTableQrPdf(
  items: TableQrItem[],
  { columns, showMembers, onProgress }: TableQrPdfOptions,
): Promise<Blob> {
  await loadFonts();

  const canvas = document.createElement("canvas");
  canvas.width = px(PAGE.width);
  canvas.height = px(PAGE.height);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("เบราว์เซอร์ไม่รองรับการสร้างรูปภาพ Canvas");

  const clearPage = () => {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const memberColumns = columns === 4 ? 3 : columns;
  const cols = showMembers ? memberColumns : columns;
  const spec = showMembers ? WITH_MEMBERS[memberColumns] : QR_ONLY[cols];
  const gap = GAP[cols];
  const cardWidth = (PAGE.width - PAGE.margin * 2 - gap * (cols - 1)) / cols;
  const listWidth = cardWidth - spec.padding * 2;
  const titleHeight = spec.titlePt * MM_PER_PT;
  const listTop = spec.padding + spec.qr + spec.titleGap + titleHeight + 3;
  const pageBottom = PAGE.height - PAGE.margin;

  const pages: PdfPageImage[] = [];
  let y = PAGE.margin;
  clearPage();

  for (let start = 0; start < items.length; start += cols) {
    const row = items.slice(start, start + cols);
    const lists = row.map((item) =>
      showMembers ? layoutMembers(ctx, item, memberColumns, listWidth) : null,
    );
    const rowHeight = Math.max(
      spec.height,
      ...lists.map((list) => (list ? listTop + list.height + spec.padding : 0)),
    );

    if (y > PAGE.margin && y + rowHeight > pageBottom) {
      pages.push(await canvasToJpeg(canvas));
      clearPage();
      y = PAGE.margin;
    }

    const images = await Promise.all(
      row.map((item) => loadImage(item.qrDataUrl)),
    );

    row.forEach((item, index) => {
      const x = PAGE.margin + index * (cardWidth + gap);
      const list = lists[index];
      // แบบ QR อย่างเดียวจัดกึ่งกลางการ์ดในแนวตั้ง
      const qrTop = list
        ? y + spec.padding
        : y + (rowHeight - spec.qr - spec.titleGap - titleHeight) / 2;

      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = px(0.26);
      ctx.setLineDash([px(0.9), px(0.7)]);
      ctx.beginPath();
      ctx.roundRect(px(x), px(y), px(cardWidth), px(rowHeight), px(3));
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(
        images[index],
        px(x + (cardWidth - spec.qr) / 2),
        px(qrTop),
        px(spec.qr),
        px(spec.qr),
      );

      ctx.fillStyle = "#1e2436";
      ctx.font = `700 ${ptToPx(spec.titlePt)}px ${TITLE_FONT}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(
        `โต๊ะ ${item.code}`,
        px(x + cardWidth / 2),
        px(qrTop + spec.qr + spec.titleGap + titleHeight / 2),
      );

      if (!list) return;
      const originX = x + spec.padding;
      const originY = y + listTop;
      const { bodyPt } = WITH_MEMBERS[memberColumns];
      const halfLine = (bodyPt * MM_PER_PT * 1.3) / 2;

      ctx.lineWidth = px(0.26);
      for (const rule of list.rules) {
        ctx.strokeStyle = rule.color;
        ctx.beginPath();
        ctx.moveTo(px(originX), px(originY + rule.y));
        ctx.lineTo(px(originX + listWidth), px(originY + rule.y));
        ctx.stroke();
      }
      ctx.textAlign = "left";
      for (const run of list.runs) {
        setBodyFont(ctx, bodyPt, run.bold);
        ctx.fillStyle = run.color;
        ctx.fillText(
          run.text,
          px(originX + run.x),
          px(originY + run.y + halfLine),
        );
      }
    });

    y += rowHeight + gap;
    onProgress?.(Math.min(start + cols, items.length), items.length);
  }

  pages.push(await canvasToJpeg(canvas));
  return createImagePdf(pages);
}
