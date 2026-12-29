import { CreateTableModal } from "@/components/admin/seating/CreateTableModal";
import { FloorPlanGrid } from "@/components/admin/seating/FloorPlanGrid";
import { TableDetailModal } from "@/components/admin/seating/TableDetailModal";
import { useFullscreen } from "@/hooks/useFullscreen";
import {
  useAdminSeatingOverview,
  useAdminSeatingRealtimeSync,
  useAdminToggleCheckIn,
  useResetAllCheckIns,
} from "@/services/admin/seating.service";
import {
  formatThaiDateTime,
  formatThaiShortTime,
} from "@/utils/seatingHelpers";
import type { AdminSeatingTable, SeatItem } from "@/types/seating";
import {
  Armchair,
  CalendarClock,
  CheckCircle2,
  Clock,
  Download,
  LayoutGrid,
  List,
  Maximize2,
  Minimize2,
  Plus,
  QrCode,
  Radio,
  RotateCcw,
  Search,
  Undo2,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router";

type StatusFilter = "all" | "has_checkin" | "incomplete" | "complete" | "vacant";
type ViewMode = "floorplan" | "list";

interface FlatSeatRow {
  table: AdminSeatingTable;
  seat: SeatItem;
}

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = String(value ?? "");
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

const EMPTY_TABLES: AdminSeatingTable[] = [];

const SeatingDashboard = () => {
  const { isConnected } = useAdminSeatingRealtimeSync();
  const { data, isLoading } = useAdminSeatingOverview();
  const toggleCheckInMutation = useAdminToggleCheckIn();
  const resetMutation = useResetAllCheckIns();
  const { isFullscreen, toggleFullscreen } = useFullscreen();

  const [viewMode, setViewMode] = useState<ViewMode>("floorplan");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [selectedTableId, setSelectedTableId] = useState<number | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isResetOpen, setIsResetOpen] = useState(false);

  const tables = data?.tables ?? EMPTY_TABLES;
  const summary = data?.summary;
  const recentCheckIns = data?.recentCheckIns ?? [];

  const selectedTable = useMemo(
    () => tables.find((t) => t.id === selectedTableId) ?? null,
    [tables, selectedTableId],
  );

  const queryLower = searchQuery.trim().toLowerCase();

  const matchingTableIds = useMemo<Set<number> | null>(() => {
    if (!queryLower && statusFilter === "all") return null;

    const matched = new Set<number>();
    for (const table of tables) {
      const matchesStatus =
        statusFilter === "all"
          ? true
          : statusFilter === "has_checkin"
            ? table.checkedInCount > 0
            : statusFilter === "complete"
              ? table.assignedCount > 0 &&
                table.checkedInCount === table.assignedCount
              : statusFilter === "incomplete"
                ? table.checkedInCount < table.assignedCount
                : table.seats.some((s) => s.userId === null);

      if (!matchesStatus) continue;

      if (!queryLower) {
        matched.add(table.id);
        continue;
      }

      const codeMatch = table.code.toLowerCase().includes(queryLower);
      const seatMatch = table.seats.some(
        (s) =>
          s.employeeId?.toLowerCase().includes(queryLower) ||
          s.fullName?.toLowerCase().includes(queryLower) ||
          s.department?.toLowerCase().includes(queryLower),
      );

      if (codeMatch || seatMatch) {
        matched.add(table.id);
      }
    }

    return matched;
  }, [tables, queryLower, statusFilter]);

  const flatSeatRows = useMemo<FlatSeatRow[]>(() => {
    const rows: FlatSeatRow[] = [];
    for (const table of tables) {
      for (const seat of table.seats) {
        const matchesStatus =
          statusFilter === "all"
            ? true
            : statusFilter === "has_checkin" || statusFilter === "complete"
              ? seat.isCheckedIn
              : statusFilter === "incomplete"
                ? seat.userId !== null && !seat.isCheckedIn
                : seat.userId === null;

        if (!matchesStatus) continue;

        if (queryLower) {
          const hit =
            table.code.toLowerCase().includes(queryLower) ||
            seat.employeeId?.toLowerCase().includes(queryLower) ||
            seat.fullName?.toLowerCase().includes(queryLower) ||
            seat.department?.toLowerCase().includes(queryLower);
          if (!hit) continue;
        }

        rows.push({ table, seat });
      }
    }
    return rows;
  }, [tables, statusFilter, queryLower]);

  const handleExportCsv = () => {
    const header = [
      "เลขโต๊ะ",
      "แถว/โซน",
      "ที่นั่ง",
      "รหัสพนักงาน",
      "ชื่อ-สกุล",
      "แผนก",
      "สถานะเช็คอิน",
      "วันที่และเวลาเช็คอิน",
    ];
    const lines = [header.map(escapeCsvCell).join(",")];

    for (const { table, seat } of flatSeatRows) {
      const statusText =
        seat.userId === null
          ? "เก้าอี้ว่าง"
          : seat.isCheckedIn
            ? "เช็คอินแล้ว"
            : "ยังไม่เช็คอิน";
      lines.push(
        [
          table.code,
          table.zone,
          seat.seatNo,
          seat.employeeId ?? "",
          seat.fullName ?? "",
          seat.department ?? "",
          statusText,
          seat.checkedInAt ? formatThaiDateTime(seat.checkedInAt) : "",
        ]
          .map(escapeCsvCell)
          .join(","),
      );
    }

    const blob = new Blob(["\uFEFF" + lines.join("\r\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `carpet-games-checkin-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    // เต็มจอแล้วบังเมนู admin ไว้ เพื่อฉายขึ้นจอใหญ่
    <div
      className={`space-y-6 ${
        isFullscreen
          ? "fixed inset-0 z-40 overflow-y-auto bg-[#f3f4f8] p-6 lg:p-10"
          : ""
      }`}
    >
      {/* Header & Top Actions */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-[#1f1f24] sm:text-[26px]">
              ผังที่นั่งและสถานะเช็คอิน
            </h1>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                isConnected
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              <Radio
                aria-hidden="true"
                className={`h-3.5 w-3.5 ${isConnected ? "animate-pulse" : ""}`}
              />
              <span>{isConnected ? "Live WebSocket" : "กำลังเชื่อมต่อ..."}</span>
            </span>
          </div>
          <p className="mt-1 text-xs font-medium text-[#5c5c6b] sm:text-sm">
            คลิกที่โต๊ะใดก็ได้เพื่อดูรายชื่อ เวลาเช็คอิน หรือเช็คอิน/แก้ไขที่นั่ง — เก้าอี้เปลี่ยนเป็นสีเขียวอัตโนมัติเมื่อพนักงานสแกน QR Code
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isFullscreen && (
            <>
              <Link
                to="/admin/seating/qr-codes"
                className="inline-flex items-center gap-2 rounded-xl bg-[#323b55] px-4 py-2.5 text-sm font-bold text-white shadow-[0_4px_0_#1c2233] transition hover:bg-[#272f45] active:translate-y-0.5"
              >
                <QrCode aria-hidden="true" className="h-4 w-4" />
                <span>QR Code ทุกโต๊ะ</span>
              </Link>

              <button
                type="button"
                onClick={() => setIsCreateOpen(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#d6dce8] bg-white px-3.5 py-2.5 text-sm font-bold text-[#323b55] shadow-xs transition hover:bg-[#f4f6fb]"
              >
                <Plus aria-hidden="true" className="h-4 w-4" />
                <span>เพิ่มโต๊ะ</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => void toggleFullscreen()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#d6dce8] bg-white px-3.5 py-2.5 text-sm font-bold text-[#323b55] shadow-xs transition hover:bg-[#f4f6fb]"
          >
            {isFullscreen ? (
              <Minimize2 aria-hidden="true" className="h-4 w-4" />
            ) : (
              <Maximize2 aria-hidden="true" className="h-4 w-4" />
            )}
            <span>{isFullscreen ? "ออกจากเต็มจอ" : "เต็มจอ"}</span>
          </button>

          {!isFullscreen && (
            <button
              type="button"
              disabled={!summary || summary.checkedInCount === 0}
              onClick={() => setIsResetOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 py-2.5 text-sm font-bold text-red-600 shadow-xs transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RotateCcw aria-hidden="true" className="h-4 w-4" />
              <span>รีเซ็ตเช็คอิน</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Summary Cards */}
      <section
        aria-label="สรุปสถิติการเช็คอิน"
        className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div className="rounded-2xl bg-linear-to-br from-emerald-600 to-teal-700 p-5 text-white shadow-[0_8px_20px_rgba(16,185,129,0.22)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-100 uppercase">
              เช็คอินแล้ว (สีเขียว)
            </span>
            <CheckCircle2 aria-hidden="true" className="h-5 w-5 text-emerald-200" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <p className="font-['Fredoka','Anuphan',system-ui,sans-serif] text-3xl font-bold tabular-nums">
              {summary?.checkedInCount ?? 0}
            </p>
            <span className="text-sm font-semibold text-emerald-100 tabular-nums">
              / {summary?.assignedCount ?? 0} คน ({summary?.checkInRate ?? 0}%)
            </span>
          </div>
          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-black/20">
            <div
              className="h-full rounded-full bg-white transition-all duration-500"
              style={{ width: `${summary?.checkInRate ?? 0}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-[#e3e7f1] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#667085] uppercase">
              ยังไม่เช็คอิน (สีเทา)
            </span>
            <Clock aria-hidden="true" className="h-5 w-5 text-slate-400" />
          </div>
          <p className="mt-2 font-['Fredoka','Anuphan',system-ui,sans-serif] text-3xl font-bold text-[#1f2433] tabular-nums">
            {summary?.pendingCount ?? 0}
          </p>
          <p className="mt-1 text-xs text-[#667085]">
            พนักงานที่รอสแกน QR Code เข้าโต๊ะ
          </p>
        </div>

        <div className="rounded-2xl border border-[#e3e7f1] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#667085] uppercase">
              โต๊ะที่มาครบแล้ว
            </span>
            <Users aria-hidden="true" className="h-5 w-5 text-[#323b55]" />
          </div>
          <p className="mt-2 font-['Fredoka','Anuphan',system-ui,sans-serif] text-3xl font-bold text-[#1f2433] tabular-nums">
            {summary?.completedTablesCount ?? 0}{" "}
            <span className="text-base font-semibold text-[#667085]">
              / {summary?.totalTables ?? 0} โต๊ะ
            </span>
          </p>
          <p className="mt-1 text-xs text-[#667085]">
            โต๊ะที่ทุกคนเช็คอินครบทุกที่นั่งแล้ว
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            setStatusFilter((prev) => (prev === "vacant" ? "all" : "vacant"))
          }
          className={`cursor-pointer rounded-2xl border p-5 text-left shadow-xs transition ${
            statusFilter === "vacant"
              ? "border-amber-400 bg-amber-50 ring-2 ring-amber-300"
              : "border-[#e3e7f1] bg-white hover:border-[#323b55]/35"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#667085] uppercase">
              เก้าอี้ว่าง / รอระบุชื่อ
            </span>
            <Armchair aria-hidden="true" className="h-5 w-5 text-amber-600" />
          </div>
          <p className="mt-2 font-['Fredoka','Anuphan',system-ui,sans-serif] text-3xl font-bold text-[#1f2433] tabular-nums">
            {summary?.vacantCount ?? 0}
          </p>
          <p className="mt-1 text-xs text-[#667085]">
            คลิกเพื่อกรองดูโต๊ะที่มีเก้าอี้ว่าง
          </p>
        </button>
      </section>

      {/* Search, Filter & View Controls */}
      <section className="flex flex-col gap-3 rounded-2xl border border-[#e3e7f1] bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-sm">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#667085]"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาเลขโต๊ะ (A1), รหัสพนักงาน, ชื่อ หรือแผนก..."
              className="w-full rounded-xl border border-[#d6dce8] bg-[#fafbfe] py-2 pr-9 pl-10 text-sm text-[#1f2433] focus:border-[#323b55] focus:bg-white focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="ล้างคำค้นหา"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-md p-1 text-[#667085] hover:bg-[#e8ebf4]"
              >
                <X aria-hidden="true" className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "all", label: "ทั้งหมด" },
                { id: "has_checkin", label: "เช็คอินแล้ว" },
                { id: "incomplete", label: "ยังไม่เช็คอิน" },
                { id: "complete", label: "โต๊ะครบแล้ว" },
                { id: "vacant", label: "เก้าอี้ว่าง" },
              ] as const
            ).map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setStatusFilter(pill.id)}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  statusFilter === pill.id
                    ? "bg-[#323b55] text-white"
                    : "bg-[#f4f6fb] text-[#475375] hover:bg-[#e6eaf5]"
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl border border-[#d6dce8] bg-[#f4f6fb] p-1">
            <button
              type="button"
              onClick={() => setViewMode("floorplan")}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                viewMode === "floorplan"
                  ? "bg-white text-[#1f2433] shadow-2xs"
                  : "text-[#525a6e] hover:text-[#1f2433]"
              }`}
            >
              <LayoutGrid aria-hidden="true" className="h-3.5 w-3.5" />
              <span>ผังโต๊ะ</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                viewMode === "list"
                  ? "bg-white text-[#1f2433] shadow-2xs"
                  : "text-[#525a6e] hover:text-[#1f2433]"
              }`}
            >
              <List aria-hidden="true" className="h-3.5 w-3.5" />
              <span>ตารางรายชื่อ</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#d6dce8] bg-white px-3 py-2 text-xs font-bold text-[#323b55] hover:bg-[#f4f6fb]"
          >
            <Download aria-hidden="true" className="h-3.5 w-3.5" />
            <span>CSV</span>
          </button>
        </div>
      </section>

      {/* Main Content */}
      {isLoading ? (
        <div className="rounded-2xl border border-[#e3e7f1] bg-white p-12 text-center text-sm font-semibold text-[#525a6e]">
          กำลังโหลดผังที่นั่งและสถานะเช็คอิน...
        </div>
      ) : viewMode === "floorplan" ? (
        // ผัง 9 คอลัมน์ต้องกว้างอย่างน้อย 960px จึงวางรายการเช็คอินไว้ข้าง ๆ เฉพาะจอที่กว้างพอ
        <div className="grid grid-cols-1 gap-6 min-[1660px]:grid-cols-4">
          {/* Interactive Floor Plan */}
          <div className="rounded-2xl border border-[#e3e7f1] bg-white p-4 shadow-xs min-[1660px]:col-span-3">
            <FloorPlanGrid
              tables={tables}
              matchingTableIds={matchingTableIds}
              searchQuery={searchQuery}
              selectedTableId={selectedTableId}
              onSelectTable={(table) => setSelectedTableId(table.id)}
            />
          </div>

          {/* Recent Check-ins Live Feed */}
          <section
            aria-label="เช็คอินล่าสุด"
            className="flex flex-col rounded-2xl border border-[#e3e7f1] bg-white p-5 shadow-xs"
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[#1f2433]">
                  เช็คอินล่าสุด
                </h2>
                <p className="text-xs text-[#667085]">
                  แสดง 25 รายการล่าสุดแบบเรียลไทม์
                </p>
              </div>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800 tabular-nums">
                {recentCheckIns.length}
              </span>
            </div>

            {recentCheckIns.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-[#dce1ee] p-8 text-center">
                <QrCode
                  aria-hidden="true"
                  className="h-8 w-8 text-[#98a2b3]"
                />
                <p className="mt-2 text-xs font-semibold text-[#667085]">
                  ยังไม่มีการเช็คอินเข้ามา
                </p>
              </div>
            ) : (
              <ul className="max-h-170 space-y-2.5 overflow-y-auto pr-1">
                {recentCheckIns.map((item) => (
                  <li key={item.seatId}>
                    <button
                      type="button"
                      onClick={() => {
                        const t = tables.find(
                          (tbl) => tbl.code === item.tableCode,
                        );
                        if (t) setSelectedTableId(t.id);
                      }}
                      className="flex w-full cursor-pointer items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50/45 px-3 py-2.5 text-left transition hover:bg-emerald-50"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-600 font-['Fredoka','Anuphan',system-ui,sans-serif] text-xs font-bold text-white">
                        {item.tableCode}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="truncate text-xs font-bold text-[#1f2433] sm:text-sm">
                            {item.fullName}
                          </p>
                          <span className="shrink-0 text-[11px] font-bold text-emerald-700 tabular-nums">
                            {formatThaiShortTime(item.checkedInAt)} น.
                          </span>
                        </div>
                        <p className="truncate text-[11px] text-[#667085]">
                          {item.employeeId} • {item.department}
                        </p>
                        <p className="mt-0.5 text-[11px] font-semibold text-emerald-800">
                          โต๊ะ {item.tableCode} ที่นั่ง #{item.seatNo}
                        </p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      ) : (
        /* Table List View */
        <section
          aria-label="ตารางรายชื่อผู้เข้าร่วมและเวลาเช็คอิน"
          className="overflow-hidden rounded-2xl border border-[#e3e7f1] bg-white shadow-xs"
        >
          <div className="flex items-center justify-between border-b border-[#edf0f7] px-5 py-3.5">
            <p className="text-sm font-bold text-[#1f2433]">
              รายการที่นั่งทั้งหมด ({flatSeatRows.length.toLocaleString("th-TH")}{" "}
              รายการ)
            </p>
            {data?.updatedAt && (
              <span className="text-xs font-medium text-[#667085] tabular-nums">
                อัปเดตล่าสุด {formatThaiShortTime(data.updatedAt)} น.
              </span>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-195 border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#e3e7f1] bg-[#f4f6fb] text-xs font-bold text-[#475375] uppercase">
                  <th className="px-4 py-3">โต๊ะ</th>
                  <th className="px-4 py-3">ที่นั่ง</th>
                  <th className="px-4 py-3">รหัสพนักงาน</th>
                  <th className="px-4 py-3">ชื่อ - สกุล</th>
                  <th className="px-4 py-3">แผนก</th>
                  <th className="px-4 py-3">สถานะ</th>
                  <th className="px-4 py-3">วัน-เวลาเช็คอิน</th>
                  <th className="px-4 py-3 text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf0f7]">
                {flatSeatRows.map(({ table, seat }) => {
                  const isVacant = seat.userId === null;
                  return (
                    <tr key={seat.id} className="hover:bg-[#fafbfe]">
                      <td className="px-4 py-2.5">
                        <button
                          type="button"
                          onClick={() => setSelectedTableId(table.id)}
                          className="cursor-pointer rounded-md bg-[#eaedf5] px-2.5 py-1 font-['Fredoka','Anuphan',system-ui,sans-serif] text-xs font-bold text-[#323b55] hover:bg-[#dce1f0]"
                        >
                          {table.code}
                        </button>
                      </td>
                      <td className="px-4 py-2.5 text-xs font-bold text-[#525a6e] tabular-nums">
                        #{seat.seatNo}
                      </td>
                      <td className="px-4 py-2.5 text-xs font-semibold text-[#1f2433] tabular-nums">
                        {seat.employeeId ?? "-"}
                      </td>
                      <td className="px-4 py-2.5 font-semibold text-[#1f2433]">
                        {isVacant ? (
                          <span className="text-slate-400 italic">
                            เก้าอี้ว่าง
                          </span>
                        ) : (
                          seat.fullName
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-xs text-[#525a6e]">
                        {seat.department ?? "-"}
                      </td>
                      <td className="px-4 py-2.5">
                        {isVacant ? (
                          <span className="inline-flex rounded-full border border-dashed border-slate-300 bg-slate-50 px-2.5 py-0.5 text-xs font-bold text-slate-500">
                            เก้าอี้ว่าง
                          </span>
                        ) : seat.isCheckedIn ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                            <span className="h-2 w-2 rounded-full bg-emerald-500" />
                            เช็คอินแล้ว
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                            <span className="h-2 w-2 rounded-full bg-slate-500" />
                            ยังไม่เช็คอิน
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-xs text-[#475375] tabular-nums">
                        {seat.checkedInAt ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-emerald-800">
                            <CalendarClock
                              aria-hidden="true"
                              className="h-3.5 w-3.5"
                            />
                            {formatThaiDateTime(seat.checkedInAt)}
                          </span>
                        ) : (
                          "-"
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        {!isVacant ? (
                          <button
                            type="button"
                            disabled={toggleCheckInMutation.isPending}
                            onClick={() =>
                              toggleCheckInMutation.mutate({
                                seatId: seat.id,
                                checkedIn: !seat.isCheckedIn,
                              })
                            }
                            className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                              seat.isCheckedIn
                                ? "border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
                                : "bg-emerald-600 text-white hover:bg-emerald-700"
                            }`}
                          >
                            {seat.isCheckedIn ? (
                              <>
                                <Undo2 aria-hidden="true" className="h-3 w-3" />
                                <span>ยกเลิก</span>
                              </>
                            ) : (
                              <>
                                <UserCheck
                                  aria-hidden="true"
                                  className="h-3 w-3"
                                />
                                <span>เช็คอิน</span>
                              </>
                            )}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setSelectedTableId(table.id)}
                            className="cursor-pointer rounded-lg border border-[#d6dce8] px-2.5 py-1 text-xs font-bold text-[#323b55] hover:bg-[#f4f6fb]"
                          >
                            กำหนดชื่อ
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Table Detail Modal */}
      {selectedTable && (
        <TableDetailModal
          table={selectedTable}
          onClose={() => setSelectedTableId(null)}
        />
      )}

      {/* Create Table Modal */}
      {isCreateOpen && (
        <CreateTableModal onClose={() => setIsCreateOpen(false)} />
      )}

      {/* Reset All Check-ins Modal */}
      {isResetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-checkin-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e8ebf4] px-5 py-4">
              <h2
                id="reset-checkin-title"
                className="text-base font-bold text-red-700"
              >
                ยืนยันการรีเซ็ตสถานะเช็คอินทั้งหมด
              </h2>
              <button
                type="button"
                onClick={() => setIsResetOpen(false)}
                disabled={resetMutation.isPending}
                aria-label="ปิดหน้าต่าง"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#667085] hover:bg-[#f0f3fa]"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5">
              <p className="text-sm text-[#475375]">
                สถานะเช็คอินและเวลาเช็คอินทั้งหมดจำนวน{" "}
                <span className="font-bold text-[#1f2433]">
                  {summary?.checkedInCount ?? 0} คน
                </span>{" "}
                จะถูกรีเซ็ตกลับเป็นสีเทา (ยังไม่เช็คอิน) โดยรายชื่อคนนั่งโต๊ะและ QR Code ของทุกโต๊ะจะยังคงอยู่ครบ
              </p>

              <div className="mt-5 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsResetOpen(false)}
                  disabled={resetMutation.isPending}
                  className="cursor-pointer rounded-xl border border-[#d6dce8] px-4 py-2 text-sm font-bold text-[#475375] hover:bg-[#f4f6fb]"
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  disabled={resetMutation.isPending}
                  onClick={() =>
                    resetMutation.mutate(undefined, {
                      onSuccess: () => setIsResetOpen(false),
                    })
                  }
                  className="cursor-pointer rounded-xl bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-60"
                >
                  {resetMutation.isPending
                    ? "กำลังรีเซ็ต..."
                    : "ยืนยันรีเซ็ตทั้งหมด"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SeatingDashboard;
