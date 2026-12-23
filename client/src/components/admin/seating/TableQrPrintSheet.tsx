import type { TableQrItem } from "@/types/seating";
import type { PrintColumns } from "@/utils/tableQrPrint";

const GRID_CLASS: Record<PrintColumns, string> = {
  2: "grid-cols-2 gap-[5mm]",
  3: "grid-cols-3 gap-[4mm]",
  4: "grid-cols-4 gap-[3mm]",
};

const QR_ONLY_CLASS: Record<
  PrintColumns,
  { card: string; qr: string; title: string }
> = {
  2: {
    card: "h-[88mm] p-[5mm]",
    qr: "h-[62mm] w-[62mm]",
    title: "mt-[4mm] text-[26pt]",
  },
  3: {
    card: "h-[65mm] p-[3.5mm]",
    qr: "h-[46mm] w-[46mm]",
    title: "mt-[3mm] text-[20pt]",
  },
  4: {
    card: "h-[52mm] p-[2.5mm]",
    qr: "h-[36mm] w-[36mm]",
    title: "mt-[2mm] text-[15pt]",
  },
};

interface TableQrPrintSheetProps {
  items: TableQrItem[];
  columns: PrintColumns;
  showMembers: boolean;
}

const TableQrPrintSheet = ({
  items,
  columns,
  showMembers,
}: TableQrPrintSheetProps) => (
  <div className={`grid ${GRID_CLASS[columns]}`}>
    {items.map((item) =>
      showMembers ? (
        <MemberCard key={item.id} item={item} isWide={columns === 2} />
      ) : (
        <div
          key={item.id}
          className={`flex break-inside-avoid flex-col items-center justify-center rounded-xl border border-dashed border-slate-400 bg-white text-center ${QR_ONLY_CLASS[columns].card}`}
        >
          <QrWithTitle
            item={item}
            qrClass={QR_ONLY_CLASS[columns].qr}
            titleClass={QR_ONLY_CLASS[columns].title}
          />
        </div>
      ),
    )}
  </div>
);

const QrWithTitle = ({
  item,
  qrClass,
  titleClass,
}: {
  item: TableQrItem;
  qrClass: string;
  titleClass: string;
}) => (
  <>
    <img
      src={item.qrDataUrl}
      alt={`QR Code โต๊ะ ${item.code}`}
      style={{ imageRendering: "pixelated" }}
      className={`object-contain ${qrClass}`}
    />
    <p
      className={`font-['Fredoka','Anuphan',system-ui,sans-serif] leading-none font-bold text-[#1e2436] ${titleClass}`}
    >
      โต๊ะ {item.code}
    </p>
  </>
);

const MemberCard = ({
  item,
  isWide,
}: {
  item: TableQrItem;
  isWide: boolean;
}) => {
  const members = item.seats.filter((seat) => seat.fullName !== null);

  return (
    <div
      className={`flex min-h-[134mm] break-inside-avoid flex-col items-center rounded-xl border border-dashed border-slate-400 bg-white ${
        isWide ? "p-[4mm]" : "p-[3mm]"
      }`}
    >
      <QrWithTitle
        item={item}
        qrClass={isWide ? "h-[56mm] w-[56mm]" : "h-[46mm] w-[46mm]"}
        titleClass={isWide ? "mt-[1mm] text-[24pt]" : "mt-[1mm] text-[20pt]"}
      />

      {members.length === 0 ? (
        <p className="mt-[4mm] text-[9pt] text-slate-600">ยังไม่มีรายชื่อประจำโต๊ะ</p>
      ) : isWide ? (
        <table className="mt-[3mm] w-full border-collapse text-left text-[9pt] leading-tight text-black">
          <thead>
            <tr className="border-b border-slate-500 align-bottom font-bold">
              <th className="py-[1mm] pr-[2mm] whitespace-nowrap">รหัสพนักงาน</th>
              <th className="py-[1mm] pr-[2mm]">ชื่อ-นามสกุล</th>
              <th className="py-[1mm]">แผนก</th>
            </tr>
          </thead>
          <tbody>
            {members.map((seat) => (
              <tr
                key={seat.seatNo}
                className="border-b border-slate-200 align-top last:border-0"
              >
                <td className="py-[1.2mm] pr-[2mm] font-semibold tabular-nums">
                  {seat.employeeId ?? "-"}
                </td>
                <td className="py-[1.2mm] pr-[2mm] font-semibold">
                  {seat.fullName}
                </td>
                <td className="py-[1.2mm]">{seat.department ?? "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <ul className="mt-[3mm] w-full text-left text-[8.5pt] leading-tight text-black">
          {members.map((seat) => (
            <li
              key={seat.seatNo}
              className="flex gap-[2mm] border-t border-slate-200 py-[1.2mm] first:border-slate-500"
            >
              <span className="shrink-0 font-semibold tabular-nums">
                {seat.employeeId ?? "-"}
              </span>
              <span className="min-w-0">
                <span className="block font-semibold">{seat.fullName}</span>
                <span className="block text-slate-700">
                  {seat.department ?? "-"}
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default TableQrPrintSheet;
