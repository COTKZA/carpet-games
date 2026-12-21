import { useAdminTableQrs } from "@/services/admin/seating.service";
import type { TableQrItem } from "@/types/seating";
import {
  downloadAllLabeledQrsAsZip,
  downloadSingleLabeledQr,
} from "@/utils/qrDownload";
import { toastError, toastSuccess } from "@/utils/toast";
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  FolderDown,
  Globe,
  Loader2,
  Printer,
  QrCode,
  Search,
  Users,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router";

const EMPTY_QR_ITEMS: TableQrItem[] = [];

interface BaseUrlFormValues {
  baseUrl: string;
}

const SeatingQrCodes = () => {
  const defaultOrigin =
    typeof window !== "undefined" ? window.location.origin : "";
  const [appliedBaseUrl, setAppliedBaseUrl] = useState(defaultOrigin);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BaseUrlFormValues>({
    defaultValues: {
      baseUrl: defaultOrigin,
    },
  });

  const [zoneFilter, setZoneFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [showMembers, setShowMembers] = useState(true);
  const [printCols, setPrintCols] = useState<2 | 3 | 4>(3);
  const [downloadingCode, setDownloadingCode] = useState<string | null>(null);
  const [zipProgress, setZipProgress] = useState<{
    done: number;
    total: number;
  } | null>(null);

  const { data, isLoading, isFetching } = useAdminTableQrs(appliedBaseUrl);
  const items = data?.items ?? EMPTY_QR_ITEMS;

  const zones = useMemo(() => {
    const set = new Set<string>();
    for (const item of items) {
      set.add(item.zone);
    }
    return ["ALL", ...Array.from(set)];
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (zoneFilter !== "ALL" && item.zone !== zoneFilter) return false;
      if (!q) return true;
      return (
        item.code.toLowerCase().includes(q) ||
        item.seats.some(
          (s) =>
            s.fullName?.toLowerCase().includes(q) ||
            s.employeeId?.toLowerCase().includes(q),
        )
      );
    });
  }, [items, zoneFilter, searchQuery]);

  const onApplyBaseUrl = (values: BaseUrlFormValues) => {
    const trimmed = values.baseUrl.trim().replace(/\/+$/, "");
    if (!trimmed) return;
    setAppliedBaseUrl(trimmed);
    reset({ baseUrl: trimmed });
  };

  const handleCopyLink = async (code: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      toastSuccess(`คัดลอกลิงก์เช็คอินโต๊ะ ${code} แล้ว`);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownloadSingle = async (item: TableQrItem) => {
    if (downloadingCode) return;
    setDownloadingCode(item.code);
    try {
      await downloadSingleLabeledQr(item);
      toastSuccess(`ดาวน์โหลด QR Code โต๊ะ ${item.code} เรียบร้อยแล้ว`);
    } catch {
      toastError(`ไม่สามารถดาวน์โหลด QR Code โต๊ะ ${item.code} ได้`);
    } finally {
      setDownloadingCode(null);
    }
  };

  const handleDownloadAllZip = async () => {
    if (filteredItems.length === 0 || zipProgress) return;
    setZipProgress({ done: 0, total: filteredItems.length });
    try {
      const suffix =
        zoneFilter === "ALL" ? "All" : `Zone-${zoneFilter}`;
      await downloadAllLabeledQrsAsZip(
        filteredItems,
        `QR-Tables-${suffix}.zip`,
        (done, total) => setZipProgress({ done, total }),
      );
      toastSuccess(
        `ดาวน์โหลด QR Code ทั้งหมด ${filteredItems.length} โต๊ะ (ZIP) เรียบร้อยแล้ว`,
      );
    } catch {
      toastError("ไม่สามารถสร้างไฟล์ ZIP สำหรับดาวน์โหลดทั้งหมดได้");
    } finally {
      setZipProgress(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Screen-only Header & Controls */}
      <div className="space-y-4 print:hidden">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Link
                to="/admin/seating"
                className="inline-flex items-center gap-1 rounded-lg border border-[#d6dce8] bg-white px-2.5 py-1 text-xs font-bold text-[#323b55] hover:bg-[#f4f6fb]"
              >
                <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
                <span>กลับผังโต๊ะ</span>
              </Link>
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#1f1f24] sm:text-[26px]">
              QR Code ประจำโต๊ะทั้งหมด
            </h1>
            <p className="mt-1 text-xs font-medium text-[#5c5c6b] sm:text-sm">
              สร้างด้วยแพ็กเกจ <code className="rounded bg-[#eef1f8] px-1.5 py-0.5 font-mono text-xs text-[#323b55]">qrcode</code> พร้อมโทเค็นเฉพาะแต่ละโต๊ะ รองรับดาวน์โหลด PNG และสั่งพิมพ์ A4
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => void handleDownloadAllZip()}
              disabled={filteredItems.length === 0 || Boolean(zipProgress)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-[0_4px_0_#047857] transition hover:bg-emerald-700 active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {zipProgress ? (
                <>
                  <Loader2
                    aria-hidden="true"
                    className="h-4 w-4 animate-spin"
                  />
                  <span className="tabular-nums">
                    กำลังเตรียมไฟล์ ({zipProgress.done}/{zipProgress.total})
                  </span>
                </>
              ) : (
                <>
                  <FolderDown aria-hidden="true" className="h-4 w-4" />
                  <span>
                    ดาวน์โหลดทั้งหมด ({filteredItems.length} โต๊ะ .ZIP)
                  </span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              disabled={filteredItems.length === 0}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#323b55] px-4 py-2.5 text-sm font-bold text-white shadow-[0_4px_0_#1c2233] transition hover:bg-[#272f45] active:translate-y-0.5 disabled:opacity-50"
            >
              <Printer aria-hidden="true" className="h-4 w-4" />
              <span>พิมพ์ QR Code ({filteredItems.length} โต๊ะ)</span>
            </button>
          </div>
        </div>

        {/* Base URL Config Card */}
        <form
          onSubmit={(e) => void handleSubmit(onApplyBaseUrl)(e)}
          noValidate
          className="rounded-2xl border border-[#e3e7f1] bg-white p-4 shadow-xs"
        >
          <div className="flex flex-col gap-3 md:flex-row md:items-start">
            <div className="flex-1">
              <label
                htmlFor="qr-base-url"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#323b55]"
              >
                <Globe aria-hidden="true" className="h-3.5 w-3.5" />
                <span>
                  Base URL ของเว็บไซต์สำหรับสแกนจากมือถือ (เช่น IP วง LAN หรือ Domain จริง)
                </span>
              </label>
              <input
                id="qr-base-url"
                type="url"
                placeholder="http://192.168.1.50:5173"
                aria-invalid={Boolean(errors.baseUrl)}
                {...register("baseUrl", {
                  required: "กรุณาระบุ Base URL",
                  validate: (value) => {
                    const trimmed = value.trim();
                    if (!trimmed) return "กรุณาระบุ Base URL";
                    try {
                      const parsed = new URL(trimmed);
                      if (
                        parsed.protocol !== "http:" &&
                        parsed.protocol !== "https:"
                      ) {
                        return "URL ต้องขึ้นต้นด้วย http:// หรือ https://";
                      }
                      return true;
                    } catch {
                      return "รูปแบบ URL ไม่ถูกต้อง (เช่น http://192.168.1.50:5173)";
                    }
                  },
                })}
                className={`w-full rounded-xl border px-3.5 py-2 text-sm font-medium text-[#1f2433] focus:outline-none ${
                  errors.baseUrl
                    ? "border-red-400 focus:border-red-500"
                    : "border-[#d6dce8] focus:border-[#323b55]"
                }`}
              />
              {errors.baseUrl && (
                <p className="mt-1 text-xs font-semibold text-red-600">
                  {errors.baseUrl.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isFetching}
              className="inline-flex h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60 md:mt-[22px]"
            >
              <Check aria-hidden="true" className="h-4 w-4" />
              <span>อัปเดต URL ใน QR</span>
            </button>
          </div>

          {data?.baseUrl && (
            <p className="mt-2 text-xs text-[#667085]">
              กำลังสร้าง QR Code ชี้ไปที่:{" "}
              <code className="font-mono font-semibold text-[#323b55]">
                {data.baseUrl}/checkin/&lt;เลขโต๊ะ&gt;?t=&lt;token&gt;
              </code>
            </p>
          )}
        </form>

        {/* Filter & Print Options */}
        <div className="flex flex-col gap-3 rounded-2xl border border-[#e3e7f1] bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-wrap items-center gap-2">
            <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#667085]"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหาเลขโต๊ะ หรือชื่อพนักงาน..."
                className="w-full rounded-xl border border-[#d6dce8] bg-[#fafbfe] py-2 pr-3 pl-9 text-sm text-[#1f2433] focus:border-[#323b55] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1">
              {zones.map((z) => (
                <button
                  key={z}
                  type="button"
                  onClick={() => setZoneFilter(z)}
                  className={`cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                    zoneFilter === z
                      ? "bg-[#323b55] text-white"
                      : "bg-[#f4f6fb] text-[#475375] hover:bg-[#e6eaf5]"
                  }`}
                >
                  {z === "ALL" ? "ทุกแถว" : `แถว ${z}`}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-[#323b55]">
              <input
                type="checkbox"
                checked={showMembers}
                onChange={(e) => setShowMembers(e.target.checked)}
                className="h-4 w-4 accent-[#323b55]"
              />
              <span>แสดงรายชื่อบนการ์ด</span>
            </label>

            <div className="inline-flex items-center gap-1 rounded-lg border border-[#d6dce8] bg-[#f4f6fb] p-0.5 text-xs font-bold">
              {(
                [
                  { cols: 2, label: "2 คอลัมน์ (6/หน้า)" },
                  { cols: 3, label: "3 คอลัมน์ (12/หน้า)" },
                  { cols: 4, label: "4 คอลัมน์ (20/หน้า)" },
                ] as const
              ).map((preset) => (
                <button
                  key={preset.cols}
                  type="button"
                  onClick={() => setPrintCols(preset.cols)}
                  className={`cursor-pointer rounded-md px-2.5 py-1 transition ${
                    printCols === preset.cols
                      ? "bg-white text-[#1f2433] shadow-2xs"
                      : "text-[#525a6e] hover:text-[#1f2433]"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Screen-only QR Code Cards Grid */}
      {isLoading ? (
        <div className="rounded-2xl border border-[#e3e7f1] bg-white p-12 text-center text-sm font-semibold text-[#525a6e] print:hidden">
          กำลังสร้าง QR Code ของทุกโต๊ะ...
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-[#e3e7f1] bg-white p-12 text-center print:hidden">
          <QrCode aria-hidden="true" className="mx-auto h-10 w-10 text-[#98a2b3]" />
          <p className="mt-3 text-base font-bold text-[#1f2433]">
            ไม่พบโต๊ะที่ตรงกับตัวกรอง
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 print:hidden">
            {filteredItems.map((item) => (
              <article
                key={item.id}
                className="flex flex-col overflow-hidden rounded-2xl border-2 border-[#d6dce8] bg-white shadow-xs"
              >
                {/* Table Banner */}
                <div className="flex items-center justify-between bg-[#1e2436] px-4 py-3 text-white">
                  <div>
                    <p className="text-[10px] font-bold tracking-widest text-[#d4c5a3] uppercase">
                      The Carpet Maker • Check-In
                    </p>
                    <h2 className="font-['Fredoka','Anuphan',system-ui,sans-serif] text-2xl leading-tight font-bold">
                      โต๊ะ {item.code}
                    </h2>
                  </div>
                  <span className="rounded-lg border border-[#a89772]/60 bg-white/10 px-2.5 py-1 text-xs font-bold text-[#f3e6c8]">
                    แถว {item.zone}
                  </span>
                </div>

                {/* QR Image */}
                <div className="flex flex-col items-center px-4 pt-4 pb-3">
                  <div className="rounded-2xl border border-[#e3e7f1] bg-white p-2 shadow-2xs">
                    <img
                      src={item.qrDataUrl}
                      alt={`QR Code โต๊ะ ${item.code}`}
                      className="h-44 w-44 object-contain"
                    />
                  </div>
                  <p className="mt-2 text-center text-xs font-bold text-[#323b55]">
                    สแกน QR Code แล้วกรอกรหัสพนักงานเพื่อเช็คอิน
                  </p>
                </div>

                {/* Seat Roster */}
                {showMembers && (
                  <div className="flex-1 border-t border-[#edf0f7] bg-[#fafbfe] px-4 py-3">
                    <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold text-[#475375]">
                      <Users aria-hidden="true" className="h-3.5 w-3.5" />
                      <span>รายชื่อประจำโต๊ะ ({item.assignedCount} คน)</span>
                    </p>
                    <ol className="space-y-1 text-xs text-[#1f2433]">
                      {item.seats.map((seat) => (
                        <li
                          key={seat.seatNo}
                          className="flex items-center justify-between gap-2"
                        >
                          <span className="truncate">
                            <span className="mr-1 font-bold text-[#525a6e] tabular-nums">
                              {seat.seatNo}.
                            </span>
                            {seat.fullName ?? (
                              <span className="text-slate-400 italic">
                                (เก้าอี้ว่าง)
                              </span>
                            )}
                          </span>
                          {seat.employeeId && (
                            <span className="shrink-0 text-[10px] font-semibold text-[#667085] tabular-nums">
                              {seat.employeeId}
                            </span>
                          )}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {/* Screen-only Download / Copy Footer */}
                <div className="flex items-center justify-between gap-2 border-t border-[#e8ebf4] px-4 py-2.5">
                  <button
                    type="button"
                    onClick={() => void handleCopyLink(item.code, item.checkinUrl)}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#d6dce8] bg-white px-2.5 py-1.5 text-xs font-bold text-[#323b55] hover:bg-[#f4f6fb]"
                  >
                    <Copy aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>คัดลอกลิงก์</span>
                  </button>

                  <button
                    type="button"
                    disabled={downloadingCode === item.code}
                    onClick={() => void handleDownloadSingle(item)}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                  >
                    {downloadingCode === item.code ? (
                      <Loader2
                        aria-hidden="true"
                        className="h-3.5 w-3.5 animate-spin"
                      />
                    ) : (
                      <Download aria-hidden="true" className="h-3.5 w-3.5" />
                    )}
                    <span>โหลด PNG</span>
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* Print-only Clean Sheet: Strictly QR Code + Table Name Only */}
          <div className="hidden print:block">
            <div
              className={`grid ${
                printCols === 2
                  ? "grid-cols-2 gap-[6mm]"
                  : printCols === 4
                    ? "grid-cols-4 gap-[3mm]"
                    : "grid-cols-3 gap-[4mm]"
              }`}
            >
              {filteredItems.map((item) => (
                <div
                  key={`print-${item.id}`}
                  className={`flex break-inside-avoid flex-col items-center justify-center rounded-xl border border-dashed border-slate-400 bg-white text-center ${
                    printCols === 2
                      ? "h-[88mm] p-[5mm]"
                      : printCols === 4
                        ? "h-[52mm] p-[2.5mm]"
                        : "h-[65mm] p-[3.5mm]"
                  }`}
                >
                  <img
                    src={item.qrDataUrl}
                    alt={`QR Code โต๊ะ ${item.code}`}
                    style={{ imageRendering: "pixelated" }}
                    className={
                      printCols === 2
                        ? "h-[62mm] w-[62mm] object-contain"
                        : printCols === 4
                          ? "h-[36mm] w-[36mm] object-contain"
                          : "h-[46mm] w-[46mm] object-contain"
                    }
                  />
                  <p
                    className={`font-['Fredoka','Anuphan',system-ui,sans-serif] leading-none font-bold text-[#1e2436] ${
                      printCols === 2
                        ? "mt-[4mm] text-[26pt]"
                        : printCols === 4
                          ? "mt-[2mm] text-[15pt]"
                          : "mt-[3mm] text-[20pt]"
                    }`}
                  >
                    โต๊ะ {item.code}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default SeatingQrCodes;
