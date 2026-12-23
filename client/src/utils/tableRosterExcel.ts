import type { TableQrItem } from "@/types/seating";
import { createZipBlob } from "@/utils/qrDownload";

const XLSX_MIME =
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
const XML_HEADER = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const MAIN_NS = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
const REL_NS =
  "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const PACKAGE_REL_NS =
  "http://schemas.openxmlformats.org/package/2006/relationships";

const COLUMNS = [
  { title: "โต๊ะ", width: 10 },
  { title: "แถว", width: 10 },
  { title: "ที่นั่ง", width: 9 },
  { title: "รหัสพนักงาน", width: 16 },
  { title: "ชื่อ-นามสกุล", width: 34 },
  { title: "แผนก", width: 32 },
];

function escapeXml(value: string): string {
  return (
    value
      // อักขระควบคุมทำให้ Excel แจ้งว่าไฟล์เสีย
      // oxlint-disable-next-line no-control-regex
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
  );
}

/** เก็บเป็นข้อความเพื่อไม่ให้เลข 0 นำหน้ารหัสพนักงานหาย */
function textCell(column: number, row: number, value: string, style: number) {
  const ref = `${String.fromCharCode(65 + column)}${row}`;
  return `<c r="${ref}" s="${style}" t="inlineStr"><is><t xml:space="preserve">${escapeXml(value)}</t></is></c>`;
}

function numberCell(column: number, row: number, value: number, style: number) {
  return `<c r="${String.fromCharCode(65 + column)}${row}" s="${style}"><v>${value}</v></c>`;
}

export function createTableRosterExcel(items: TableQrItem[]): Blob {
  const rows = [
    `<row r="1">${COLUMNS.map((c, i) => textCell(i, 1, c.title, 1)).join("")}</row>`,
  ];

  for (const item of items) {
    for (const seat of item.seats) {
      if (seat.fullName === null) continue;
      const r = rows.length + 1;
      rows.push(
        `<row r="${r}">${[
          textCell(0, r, item.code, 2),
          textCell(1, r, item.zone, 2),
          numberCell(2, r, seat.seatNo, 2),
          textCell(3, r, seat.employeeId ?? "-", 2),
          textCell(4, r, seat.fullName, 2),
          textCell(5, r, seat.department ?? "-", 2),
        ].join("")}</row>`,
      );
    }
  }

  const range = `A1:F${rows.length}`;
  const files: Record<string, string> = {
    "[Content_Types].xml": `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`,
    "_rels/.rels": `<Relationships xmlns="${PACKAGE_REL_NS}"><Relationship Id="rId1" Type="${REL_NS}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    "xl/workbook.xml": `<workbook xmlns="${MAIN_NS}" xmlns:r="${REL_NS}"><sheets><sheet name="รายชื่อประจำโต๊ะ" sheetId="1" r:id="rId1"/></sheets><definedNames><definedName name="_xlnm._FilterDatabase" localSheetId="0" hidden="1">'รายชื่อประจำโต๊ะ'!$A$1:$F$${rows.length}</definedName><definedName name="_xlnm.Print_Titles" localSheetId="0">'รายชื่อประจำโต๊ะ'!$1:$1</definedName></definedNames></workbook>`,
    "xl/_rels/workbook.xml.rels": `<Relationships xmlns="${PACKAGE_REL_NS}"><Relationship Id="rId1" Type="${REL_NS}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${REL_NS}/styles" Target="styles.xml"/></Relationships>`,
    "xl/styles.xml": `<styleSheet xmlns="${MAIN_NS}"><fonts count="2"><font><sz val="11"/><name val="Tahoma"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Tahoma"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF323B55"/></patternFill></fill></fills><borders count="2"><border/><border><left/><right/><top/><bottom style="thin"><color rgb="FFD6DCE8"/></bottom></border></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3"><xf xfId="0"/><xf xfId="0" fontId="1" fillId="2" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf><xf xfId="0" borderId="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf></cellXfs></styleSheet>`,
    "xl/worksheets/sheet1.xml": `<worksheet xmlns="${MAIN_NS}"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><dimension ref="${range}"/><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${COLUMNS.map(
      (c, i) =>
        `<col min="${i + 1}" max="${i + 1}" width="${c.width}" customWidth="1"/>`,
    ).join(
      "",
    )}</cols><sheetData>${rows.join("")}</sheetData><autoFilter ref="${range}"/><pageSetup paperSize="9" orientation="portrait" fitToWidth="1" fitToHeight="0"/></worksheet>`,
  };

  const encoder = new TextEncoder();
  const zip = createZipBlob(
    Object.entries(files).map(([name, xml]) => ({
      name,
      data: encoder.encode(XML_HEADER + xml),
    })),
  );
  return new Blob([zip], { type: XLSX_MIME });
}
