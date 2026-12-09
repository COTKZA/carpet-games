import { useLuckyDrawStage } from "@/contexts/luckyDrawStageStore";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { getApiErrorMessage } from "@/lib/api";
import { useLuckySelectableUsers } from "@/services/admin/lucky-draw.service";
import type { LuckySelectableUser } from "@/types/admin";
import { toastSuccess } from "@/utils/toast";
import {
  AlertCircle,
  Check,
  Loader2,
  Radio,
  Search,
  ShieldCheck,
  Trophy,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

interface AddParticipantsModalProps {
  onClose: () => void;
}

const AddParticipantsModal = ({ onClose }: AddParticipantsModalProps) => {
  const {
    eligibleUsers,
    includeAllUsers,
    excludePreviousWinners,
    addManualParticipants,
  } = useLuckyDrawStage();

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 250);
  const [department, setDepartment] = useState("all");
  const [selectedIds, setSelectedIds] = useState<Set<number>>(() => new Set());

  const {
    data: response,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useLuckySelectableUsers({
    search: debouncedSearch,
    department,
    enabled: true,
  });

  const users = useMemo(() => response?.data ?? [], [response?.data]);
  const departments = useMemo(
    () => response?.departments ?? [],
    [response?.departments],
  );

  const existingPoolUserIds = useMemo(
    () => new Set(eligibleUsers.map((u) => u.id)),
    [eligibleUsers],
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const isUserBlockedByWinnerRule = (user: LuckySelectableUser) =>
    excludePreviousWinners &&
    user.alreadyWon &&
    !existingPoolUserIds.has(user.id);

  const isUserSelectable = (user: LuckySelectableUser) =>
    !existingPoolUserIds.has(user.id) && !isUserBlockedByWinnerRule(user);

  const selectableVisibleUsers = useMemo(
    () =>
      users.filter(
        (u) =>
          !existingPoolUserIds.has(u.id) &&
          !(excludePreviousWinners && u.alreadyWon),
      ),
    [users, existingPoolUserIds, excludePreviousWinners],
  );

  const allVisibleSelected =
    selectableVisibleUsers.length > 0 &&
    selectableVisibleUsers.every((u) => selectedIds.has(u.id));

  const someVisibleSelected =
    !allVisibleSelected &&
    selectableVisibleUsers.some((u) => selectedIds.has(u.id));

  const toggleUser = (userId: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(userId)) {
        next.delete(userId);
      } else {
        next.add(userId);
      }
      return next;
    });
  };

  const handleToggleSelectAllVisible = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allVisibleSelected) {
        for (const u of selectableVisibleUsers) {
          next.delete(u.id);
        }
      } else {
        for (const u of selectableVisibleUsers) {
          next.add(u.id);
        }
      }
      return next;
    });
  };

  const handleClearSelection = () => {
    setSelectedIds(new Set());
  };

  const handleClearFilters = () => {
    setSearch("");
    setDepartment("all");
  };

  const handleConfirm = () => {
    if (selectedIds.size === 0) return;
    const ids = Array.from(selectedIds);
    addManualParticipants(ids);
    toastSuccess(`เพิ่มรายชื่อเข้าตู้จับรางวัลแล้ว ${ids.length} คน`);
    onClose();
  };

  const hasActiveFilter = search.trim().length > 0 || department !== "all";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-participants-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
    >
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-[0_24px_60px_rgba(14,18,30,0.45)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#e2e6f0] bg-[#f4f6fb] px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#323b55] text-white">
              <UserPlus aria-hidden="true" className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="add-participants-modal-title"
                className="text-base font-bold text-[#1f2433]"
              >
                เพิ่มรายชื่อเข้าตู้จับรางวัล
              </h2>
              <p className="mt-0.5 text-xs font-medium text-[#5c5c6b]">
                เลือกรายชื่อจากฐานข้อมูลผู้ใช้งานเพื่อเพิ่มเข้าสู่ตู้สุ่ม
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างเพิ่มรายชื่อ"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#525a6e] transition hover:bg-[#e8ecf6] hover:text-[#1f2433] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55] focus-visible:ring-offset-2"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>

        {/* Filter Toolbar */}
        <div className="space-y-3 border-b border-[#e2e6f0] bg-white px-6 py-4">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
            <div className="relative sm:col-span-7">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6b7488]"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ค้นหารหัสพนักงาน, ชื่อ-นามสกุล หรือแผนก..."
                aria-label="ค้นหารายชื่อผู้ใช้"
                className="h-10 w-full rounded-lg border border-[#d6dce8] bg-[#f8f9fc] pr-9 pl-9 text-xs font-medium text-[#1f2433] placeholder:text-[#8a94a6] focus:border-[#323b55] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55]/20 sm:text-sm"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="ล้างคำค้นหา"
                  className="absolute top-1/2 right-1.5 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-[#6b7488] transition hover:bg-[#e8ecf6] hover:text-[#1f2433] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55]"
                >
                  <X aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="sm:col-span-5">
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                aria-label="กรองตามแผนก"
                className="h-10 w-full rounded-lg border border-[#d6dce8] bg-[#f8f9fc] px-3 text-xs font-medium text-[#1f2433] focus:border-[#323b55] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55]/20 sm:text-sm"
              >
                <option value="all">ทุกแผนก ({departments.length} แผนก)</option>
                {departments.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Selection Sub-toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <label
                className={`inline-flex items-center gap-2 font-semibold ${
                  selectableVisibleUsers.length === 0
                    ? "cursor-not-allowed text-[#9aa3b5]"
                    : "cursor-pointer text-[#1f2433]"
                }`}
              >
                <input
                  type="checkbox"
                  checked={allVisibleSelected}
                  ref={(el) => {
                    if (el) el.indeterminate = someVisibleSelected;
                  }}
                  disabled={selectableVisibleUsers.length === 0}
                  onChange={handleToggleSelectAllVisible}
                  className="h-4 w-4 rounded accent-[#323b55] disabled:cursor-not-allowed"
                />
                <span>
                  เลือกทั้งหมดที่แสดง ({selectableVisibleUsers.length})
                </span>
              </label>

              {selectedIds.size > 0 && (
                <button
                  type="button"
                  onClick={handleClearSelection}
                  className="cursor-pointer font-semibold text-[#525a6e] underline-offset-2 transition hover:text-[#1f2433] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55]"
                >
                  ล้างที่เลือก
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 text-[#525a6e]">
              {isFetching && !isLoading && (
                <Loader2
                  aria-hidden="true"
                  className="h-3.5 w-3.5 animate-spin text-[#323b55]"
                />
              )}
              <span className="tabular-nums rounded-full bg-[#f0f3fa] px-2.5 py-0.5 font-bold text-[#323b55]">
                เลือกแล้ว {selectedIds.size} คน
              </span>
            </div>
          </div>
        </div>

        {/* Scrollable User List */}
        <div className="flex-1 overflow-y-auto divide-y divide-[#eaedf5]">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center gap-2 px-6 py-16 text-center text-sm text-[#5c5c6b]">
              <Loader2
                aria-hidden="true"
                className="h-6 w-6 animate-spin text-[#323b55]"
              />
              <span>กำลังโหลดรายชื่อจากฐานข้อมูลผู้ใช้งาน...</span>
            </div>
          ) : isError ? (
            <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
              <AlertCircle
                aria-hidden="true"
                className="h-7 w-7 text-red-500"
              />
              <div className="space-y-1">
                <p className="text-sm font-bold text-[#1f2433]">
                  ไม่สามารถโหลดรายชื่อผู้ใช้งานได้
                </p>
                <p className="text-xs text-[#5c5c6b]">
                  {getApiErrorMessage(error, "เกิดข้อผิดพลาดในการเชื่อมต่อ")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void refetch()}
                className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-[#cbd2e1] bg-white px-4 text-xs font-bold text-[#323b55] transition hover:bg-[#f0f3fa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55]"
              >
                ลองใหม่อีกครั้ง
              </button>
            </div>
          ) : users.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2.5 px-6 py-16 text-center">
              <Users aria-hidden="true" className="h-8 w-8 text-[#9aa3b5]" />
              {hasActiveFilter ? (
                <>
                  <p className="text-sm font-bold text-[#1f2433]">
                    ไม่พบรายชื่อที่ตรงกับตัวกรอง
                  </p>
                  <p className="text-xs text-[#6b7488]">
                    ลองเปลี่ยนคำค้นหาหรือล้างตัวกรองแผนกเพื่อดูรายชื่อทั้งหมด
                  </p>
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="mt-1 inline-flex h-9 cursor-pointer items-center rounded-lg border border-[#cbd2e1] bg-white px-3.5 text-xs font-bold text-[#323b55] transition hover:bg-[#f0f3fa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55]"
                  >
                    ล้างตัวกรอง
                  </button>
                </>
              ) : (
                <>
                  <p className="text-sm font-bold text-[#1f2433]">
                    ยังไม่มีรายชื่อผู้ใช้งานในระบบ
                  </p>
                  <p className="text-xs text-[#6b7488]">
                    สามารถเพิ่มพนักงานได้ที่หน้าจัดการข้อมูลพนักงาน
                  </p>
                </>
              )}
            </div>
          ) : (
            users.map((user) => {
              const inPool = existingPoolUserIds.has(user.id);
              const blockedByWinnerRule = isUserBlockedByWinnerRule(user);
              const selectable = isUserSelectable(user);
              const checked = inPool || selectedIds.has(user.id);

              return (
                <label
                  key={user.id}
                  title={
                    blockedByWinnerRule
                      ? "ผู้ใช้นี้ได้รับรางวัลแล้วและถูกตัดออกตามกติกาห้ามได้รางวัลซ้ำ"
                      : undefined
                  }
                  className={`flex items-center gap-3.5 px-6 py-3 transition-colors ${
                    selectable
                      ? "cursor-pointer hover:bg-[#f7f8fc]"
                      : "cursor-not-allowed bg-[#fbfcfe] opacity-75"
                  } ${
                    selectable && selectedIds.has(user.id)
                      ? "bg-[#f4f6fb]/80"
                      : ""
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={!selectable}
                    onChange={() => {
                      if (selectable) toggleUser(user.id);
                    }}
                    className="h-4 w-4 shrink-0 rounded accent-[#323b55] disabled:cursor-not-allowed"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="truncate text-sm font-bold text-[#1f2433]">
                        {user.fullName}
                      </span>
                      <span className="tabular-nums font-mono text-xs font-semibold text-[#525a6e]">
                        {user.employeeId}
                      </span>
                    </div>
                    <div className="mt-0.5 text-xs text-[#5c5c6b]">
                      {user.department}
                      {blockedByWinnerRule && (
                        <span className="ml-2 text-[11px] font-medium text-amber-700">
                          · ถูกตัดออกตามกติกาห้ามได้รางวัลซ้ำ
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
                    {inPool && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                        <Check aria-hidden="true" className="h-3 w-3" />
                        อยู่ในตู้แล้ว
                      </span>
                    )}

                    {blockedByWinnerRule && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200">
                        <Trophy aria-hidden="true" className="h-3 w-3" />
                        ได้รางวัลแล้ว
                      </span>
                    )}

                    {user.role === "admin" && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#eaedf5] px-2.5 py-0.5 text-[11px] font-semibold text-[#323b55]">
                        <ShieldCheck aria-hidden="true" className="h-3 w-3" />
                        ผู้ดูแลระบบ
                      </span>
                    )}

                    {user.isOnline && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                        <Radio aria-hidden="true" className="h-2.5 w-2.5" />
                        ออนไลน์
                      </span>
                    )}
                  </div>
                </label>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e2e6f0] bg-[#f8f9fc] px-6 py-4">
          <div className="text-xs text-[#525a6e]">
            <span className="tabular-nums font-bold text-[#1f2433]">
              เลือกเพิ่ม {selectedIds.size} คน
            </span>
            {includeAllUsers && (
              <span className="ml-2 text-[#6b7488]">
                (โหมดพนักงานทั้งหมดเปิดอยู่แล้ว)
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-10 cursor-pointer items-center rounded-lg border border-[#cbd2e1] bg-white px-4 text-xs font-bold text-[#323b55] transition hover:bg-[#f0f3fa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55] focus-visible:ring-offset-2 sm:text-sm"
            >
              ยกเลิก
            </button>

            <button
              type="button"
              disabled={selectedIds.size === 0}
              onClick={handleConfirm}
              className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#323b55] px-5 text-xs font-bold text-white shadow-[0_1px_2px_rgba(14,18,30,0.2)] transition enabled:hover:bg-[#272f45] enabled:active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-55 sm:text-sm"
            >
              <span>
                {selectedIds.size > 0
                  ? `ตกลง (${selectedIds.size} คน)`
                  : "ตกลง"}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddParticipantsModal;
