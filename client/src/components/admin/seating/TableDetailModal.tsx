import { RegenerateQrTokenModal } from "@/components/admin/seating/RegenerateQrTokenModal";
import { TableChairVisual } from "@/components/users/seating/TableChairVisual";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import {
  useAdminToggleCheckIn,
  useAssignableUsers,
  useAssignSeat,
  useDeleteTable,
} from "@/services/admin/seating.service";
import {
  buildTableQrDownloadUrl,
  formatThaiDateTime,
} from "@/utils/seatingHelpers";
import type { AdminSeatingTable, SeatItem } from "@/types/seating";
import { toastSuccess } from "@/utils/toast";
import {
  CalendarClock,
  CheckCircle2,
  Copy,
  Download,
  RefreshCw,
  Search,
  Trash2,
  Undo2,
  UserCheck,
  UserMinus,
  UserPlus,
  X,
} from "lucide-react";
import { useState } from "react";

interface TableDetailModalProps {
  table: AdminSeatingTable;
  onClose: () => void;
}

export const TableDetailModal = ({ table, onClose }: TableDetailModalProps) => {
  const toggleCheckInMutation = useAdminToggleCheckIn();
  const assignSeatMutation = useAssignSeat();
  const deleteTableMutation = useDeleteTable();

  const [editingSeat, setEditingSeat] = useState<SeatItem | null>(null);
  const [userSearch, setUserSearch] = useState("");
  const [onlyUnassigned, setOnlyUnassigned] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isRegenerateOpen, setIsRegenerateOpen] = useState(false);

  const debouncedSearch = useDebouncedValue(userSearch, 250);
  const { data: userOptions = [], isLoading: isLoadingUsers } =
    useAssignableUsers(debouncedSearch, onlyUnassigned, Boolean(editingSeat));

  const baseUrl = window.location.origin;
  const checkinUrl = `${baseUrl}/checkin/${encodeURIComponent(table.code)}?t=${encodeURIComponent(table.qrToken)}`;
  const qrDownloadUrl = buildTableQrDownloadUrl(table.code, baseUrl);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(checkinUrl);
      toastSuccess(`คัดลอกลิงก์เช็คอินโต๊ะ ${table.code} แล้ว`);
    } catch {
      // Fallback ignored
    }
  };

  const handleAssignUser = (userId: number, hasExistingSeat: boolean) => {
    if (!editingSeat) return;
    assignSeatMutation.mutate(
      {
        seatId: editingSeat.id,
        userId,
        forceMove: hasExistingSeat,
      },
      {
        onSuccess: () => {
          setEditingSeat(null);
          setUserSearch("");
        },
      },
    );
  };

  const handleClearSeat = (seat: SeatItem) => {
    assignSeatMutation.mutate(
      { seatId: seat.id, userId: null },
      {
        onSuccess: () => {
          if (editingSeat?.id === seat.id) {
            setEditingSeat(null);
          }
        },
      },
    );
  };

  const handleDeleteTable = () => {
    deleteTableMutation.mutate(table.id, {
      onSuccess: () => onClose(),
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="table-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-xs sm:p-5"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e8ebf4] bg-[#1e2436] px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#a89772]/25 font-['Fredoka','Anuphan',system-ui,sans-serif] text-lg font-bold text-[#f3e6c8] ring-1 ring-[#a89772]/50">
              {table.code}
            </div>
            <div>
              <h2 id="table-detail-title" className="text-lg font-bold">
                รายละเอียดโต๊ะ {table.code} (แถว {table.zone})
              </h2>
              <p className="text-xs text-white/75 tabular-nums">
                เช็คอินแล้ว {table.checkedInCount} จาก {table.assignedCount} คน •
                ทั้งหมด {table.seats.length} เก้าอี้
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleCopyUrl()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-white/20"
            >
              <Copy aria-hidden="true" className="h-3.5 w-3.5" />
              <span>คัดลอกลิงก์เช็คอิน</span>
            </button>

            <a
              href={qrDownloadUrl}
              download={`QR-Table-${table.code}.png`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-700"
            >
              <Download aria-hidden="true" className="h-3.5 w-3.5" />
              <span>โหลด QR PNG</span>
            </a>

            <button
              type="button"
              onClick={onClose}
              aria-label="ปิดหน้าต่าง"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-white/75 transition hover:bg-white/15 hover:text-white"
            >
              <X aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-6">
          {/* Visual chair layout */}
          <TableChairVisual
            table={table}
            variant="detailed"
            onSelectSeat={(seat) => setEditingSeat(seat)}
          />

          {/* Seat Assignment Picker Panel */}
          {editingSeat && (
            <div className="rounded-2xl border-2 border-[#323b55]/30 bg-[#f6f8fc] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-[#1f2433]">
                    กำหนด/เปลี่ยนพนักงาน — โต๊ะ {table.code} ที่นั่ง #
                    {editingSeat.seatNo}
                  </h3>
                  <p className="text-xs text-[#667085]">
                    {editingSeat.fullName
                      ? `ปัจจุบัน: ${editingSeat.fullName} (${editingSeat.employeeId})`
                      : "ปัจจุบัน: เก้าอี้ว่าง"}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {editingSeat.userId !== null && (
                    <button
                      type="button"
                      disabled={assignSeatMutation.isPending}
                      onClick={() => handleClearSeat(editingSeat)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50"
                    >
                      <UserMinus aria-hidden="true" className="h-3.5 w-3.5" />
                      <span>ทำให้เก้าอี้ว่าง</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setEditingSeat(null)}
                    className="cursor-pointer rounded-lg px-2 py-1 text-xs font-bold text-[#525a6e] hover:bg-white"
                  >
                    ปิด
                  </button>
                </div>
              </div>

              <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#667085]"
                  />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="ค้นหารหัสพนักงาน, ชื่อ-สกุล หรือแผนก..."
                    className="w-full rounded-xl border border-[#d6dce8] bg-white py-2 pr-3 pl-9 text-sm text-[#1f2433] focus:border-[#323b55] focus:outline-none"
                  />
                </div>

                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#d6dce8] bg-white px-3 py-2 text-xs font-semibold text-[#475375]">
                  <input
                    type="checkbox"
                    checked={onlyUnassigned}
                    onChange={(e) => setOnlyUnassigned(e.target.checked)}
                    className="h-4 w-4 accent-[#323b55]"
                  />
                  <span>เฉพาะคนที่ยังไม่มีโต๊ะ</span>
                </label>
              </div>

              <div className="mt-3 max-h-48 space-y-1.5 overflow-y-auto pr-1">
                {isLoadingUsers ? (
                  <p className="py-4 text-center text-xs text-[#667085]">
                    กำลังค้นหารายชื่อพนักงาน...
                  </p>
                ) : userOptions.length === 0 ? (
                  <p className="py-4 text-center text-xs text-[#667085]">
                    ไม่พบรายชื่อพนักงานที่ตรงกับเงื่อนไข
                  </p>
                ) : (
                  userOptions.map((option) => {
                    const hasOtherSeat = Boolean(option.currentTableCode);
                    return (
                      <div
                        key={option.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[#e3e7f1] bg-white px-3 py-2"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-[#1f2433] sm:text-sm">
                            {option.fullName}{" "}
                            <span className="font-semibold text-[#525a6e]">
                              ({option.employeeId})
                            </span>
                          </p>
                          <p className="truncate text-[11px] text-[#667085]">
                            {option.department}
                            {hasOtherSeat &&
                              ` • ปัจจุบันอยู่โต๊ะ ${option.currentTableCode} #${option.currentSeatNo}`}
                          </p>
                        </div>

                        <button
                          type="button"
                          disabled={assignSeatMutation.isPending}
                          onClick={() =>
                            handleAssignUser(option.id, hasOtherSeat)
                          }
                          className={`shrink-0 cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold text-white transition disabled:opacity-50 ${hasOtherSeat
                              ? "bg-amber-600 hover:bg-amber-700"
                              : "bg-[#323b55] hover:bg-[#272f45]"
                            }`}
                        >
                          {hasOtherSeat ? "ย้ายมานั่งนี่" : "เลือกนั่ง"}
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* Detailed Roster Table with Check-in Timestamps */}
          <div>
            <h3 className="mb-3 text-sm font-bold text-[#1f2433]">
              รายชื่อและเวลาเช็คอินของโต๊ะ {table.code}
            </h3>

            <div className="overflow-x-auto rounded-xl border border-[#e3e7f1]">
              <table className="w-full min-w-[620px] border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[#e3e7f1] bg-[#f4f6fb] text-[11px] font-bold text-[#475375] uppercase">
                    <th className="px-3 py-2.5">ที่นั่ง</th>
                    <th className="px-3 py-2.5">รหัสพนักงาน</th>
                    <th className="px-3 py-2.5">ชื่อ - สกุล / แผนก</th>
                    <th className="px-3 py-2.5">สถานะ</th>
                    <th className="px-3 py-2.5">วัน-เวลาเช็คอิน</th>
                    <th className="px-3 py-2.5 text-right">จัดการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#edf0f7]">
                  {table.seats.map((seat) => {
                    const isVacant = seat.userId === null;
                    return (
                      <tr key={seat.id} className="hover:bg-[#fafbfe]">
                        <td className="px-3 py-2.5 font-bold text-[#323b55] tabular-nums">
                          #{seat.seatNo}
                        </td>
                        <td className="px-3 py-2.5 font-semibold text-[#1f2433] tabular-nums">
                          {seat.employeeId ?? "-"}
                        </td>
                        <td className="px-3 py-2.5">
                          {isVacant ? (
                            <span className="font-medium text-slate-400 italic">
                              เก้าอี้ว่าง (ยังไม่ระบุพนักงาน)
                            </span>
                          ) : (
                            <div>
                              <p className="font-bold text-[#1f2433]">
                                {seat.fullName}
                              </p>
                              <p className="text-[11px] text-[#667085]">
                                {seat.department ?? "ไม่ระบุแผนก"}
                              </p>
                            </div>
                          )}
                        </td>
                        <td className="px-3 py-2.5">
                          {isVacant ? (
                            <span className="inline-flex rounded-full border border-dashed border-slate-300 bg-slate-50 px-2.5 py-0.5 text-[11px] font-bold text-slate-500">
                              เก้าอี้ว่าง
                            </span>
                          ) : seat.isCheckedIn ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                              <CheckCircle2
                                aria-hidden="true"
                                className="h-3 w-3"
                              />
                              เช็คอินแล้ว
                            </span>
                          ) : (
                            <span className="inline-flex rounded-full bg-slate-200 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                              ยังไม่เช็คอิน
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-xs text-[#475375] tabular-nums">
                          {seat.checkedInAt ? (
                            <div>
                              <span className="inline-flex items-center gap-1 font-semibold text-emerald-800">
                                <CalendarClock
                                  aria-hidden="true"
                                  className="h-3.5 w-3.5"
                                />
                                {formatThaiDateTime(seat.checkedInAt)}
                              </span>
                              {!seat.checkedInBySelf && seat.checkedInByName && (
                                <p className="text-[10px] text-[#667085]">
                                  โดยแอดมิน: {seat.checkedInByName}
                                </p>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-400">-</span>
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {!isVacant && (
                              <button
                                type="button"
                                disabled={toggleCheckInMutation.isPending}
                                onClick={() =>
                                  toggleCheckInMutation.mutate({
                                    seatId: seat.id,
                                    checkedIn: !seat.isCheckedIn,
                                  })
                                }
                                className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition disabled:opacity-50 ${seat.isCheckedIn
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
                            )}

                            <button
                              type="button"
                              onClick={() => setEditingSeat(seat)}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#d6dce8] bg-white px-2.5 py-1 text-xs font-bold text-[#323b55] hover:bg-[#f4f6fb]"
                            >
                              <UserPlus aria-hidden="true" className="h-3 w-3" />
                              <span>{isVacant ? "ใส่ชื่อ" : "เปลี่ยน"}</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Footer Danger / Token Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e8ebf4] bg-[#f8f9fc] px-5 py-3.5">
          <button
            type="button"
            onClick={() => setIsRegenerateOpen(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#d6dce8] bg-white px-3 py-1.5 text-xs font-bold text-[#475375] hover:bg-[#f0f3fa]"
          >
            <RefreshCw aria-hidden="true" className="h-3.5 w-3.5" />
            <span>สร้าง QR Token ใหม่</span>
          </button>

          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50"
            >
              <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
              <span>ลบโต๊ะ {table.code}</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-red-700">
                ยืนยันลบโต๊ะ {table.code}?
              </span>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="cursor-pointer rounded-lg border border-[#d6dce8] bg-white px-2.5 py-1 text-xs font-bold text-[#475375]"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                disabled={deleteTableMutation.isPending}
                onClick={handleDeleteTable}
                className="cursor-pointer rounded-lg bg-red-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-red-700"
              >
                {deleteTableMutation.isPending ? "กำลังลบ..." : "ยืนยันลบ"}
              </button>
            </div>
          )}
        </div>
      </div>

      {isRegenerateOpen && (
        <RegenerateQrTokenModal
          tableId={table.id}
          tableCode={table.code}
          onClose={() => setIsRegenerateOpen(false)}
        />
      )}
    </div>
  );
};
