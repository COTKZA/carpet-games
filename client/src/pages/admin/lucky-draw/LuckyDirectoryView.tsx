import AddParticipantsModal from "@/components/admin/lucky-draw/AddParticipantsModal";
import { THEME_CONFIG } from "@/config/lucky-draw/theme";
import { useLuckyDrawStage } from "@/contexts/luckyDrawStageStore";
import type { StageParticipant } from "@/types/lucky-draw";
import {
  ArrowRight,
  Check,
  Edit3,
  Gamepad2,
  Loader2,
  Plus,
  Radio,
  Search,
  Settings,
  Users,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router";

const PAGE_SIZE = 50;

function formatDepartment(department: string): string {
  const clean = department.trim();
  if (!clean) return "—";
  return clean.startsWith("แผนก") ? clean : `แผนก ${clean}`;
}

function departmentMatchKey(department: string): string {
  return department
    .trim()
    .replace(/\s*&\s*/g, "&")
    .replace(/\s+/g, " ")
    .toLowerCase();
}

export function LuckyDirectoryView() {
  const {
    stageParticipants,
    summary,
    isEligibleLoading,
    updateParticipant,
    isMutatingParticipant,
  } = useLuckyDrawStage();

  const [query, setQuery] = useState("");
  const [deptKeyFilter, setDeptKeyFilter] = useState("all");
  const [page, setPage] = useState(1);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [editingUserId, setEditingUserId] = useState<number | null>(null);
  const [editEmpId, setEditEmpId] = useState("");
  const [editFullName, setEditFullName] = useState("");
  const [editDept, setEditDept] = useState("");

  const startEdit = (person: StageParticipant) => {
    setEditingUserId(person.userId);
    setEditEmpId(person.employeeId === "-" ? "" : person.employeeId);
    setEditFullName(person.name);
    setEditDept(person.department === "ไม่ระบุแผนก" ? "" : person.department);
  };

  const saveEdit = async () => {
    if (editingUserId === null || !editFullName.trim()) return;
    const ok = await updateParticipant(editingUserId, {
      employeeId: editEmpId.trim() || undefined,
      fullName: editFullName.trim(),
      department: editDept.trim(),
    });
    if (ok) {
      setEditingUserId(null);
    }
  };

  const departmentOptions = useMemo(() => {
    const groups = new Map<
      string,
      { key: string; label: string; count: number }
    >();
    for (const p of stageParticipants) {
      const clean = p.department.trim();
      if (!clean) continue;
      const key = departmentMatchKey(clean);
      const existing = groups.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        groups.set(key, { key, label: clean, count: 1 });
      }
    }
    return Array.from(groups.values()).sort((a, b) =>
      a.label.localeCompare(b.label, "th"),
    );
  }, [stageParticipants]);

  const activeDeptOption = useMemo(
    () => departmentOptions.find((d) => d.key === deptKeyFilter) ?? null,
    [departmentOptions, deptKeyFilter],
  );

  const filtered = useMemo(() => {
    const rawQ = query.trim().toLowerCase();
    const numericQ = rawQ.replace(/^#/, "");

    return stageParticipants.filter((p) => {
      if (
        deptKeyFilter !== "all" &&
        departmentMatchKey(p.department) !== deptKeyFilter
      ) {
        return false;
      }
      if (!rawQ) return true;

      return (
        p.name.toLowerCase().includes(rawQ) ||
        p.employeeId.toLowerCase().includes(numericQ) ||
        p.ballLabel.toLowerCase() === numericQ ||
        p.ballLabel.toLowerCase().includes(numericQ) ||
        p.department.toLowerCase().includes(rawQ)
      );
    });
  }, [stageParticipants, deptKeyFilter, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const hasActiveFilter = query.trim().length > 0 || deptKeyFilter !== "all";

  // Show highlighted Raffle Ticket when narrowed to 1-3 matches
  const highlightedMatches =
    query.trim().length > 0 && filtered.length > 0 && filtered.length <= 3
      ? filtered
      : [];

  const clearAllFilters = () => {
    setQuery("");
    setDeptKeyFilter("all");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-1 flex items-center gap-2 text-xs font-semibold text-[#525a6e]">
            <span className="text-[#323b55]">Lucky Draw</span>
            <span>/</span>
            <span className="text-[#1f2433]">ตรวจรายชื่อผู้มีสิทธิ์</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1f1f24] sm:text-[26px]">
            ตรวจรายชื่อผู้มีสิทธิ์จับรางวัล
          </h1>
          <p className="mt-0.5 text-xs font-medium text-[#5c5c6b] sm:text-sm">
            {THEME_CONFIG.eventSubtitle} · ค้นหาชื่อ รหัสพนักงาน
            หรือหมายเลขลูกบอลเพื่อตรวจสอบสิทธิ์บนเวที
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/admin/lucky-draw/setup"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#cbd2e1] bg-white px-4 text-xs font-bold text-[#323b55] transition enabled:hover:bg-[#f0f3fa] hover:bg-[#f0f3fa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55] focus-visible:ring-offset-2 sm:text-sm"
          >
            <Settings aria-hidden="true" className="h-4 w-4" />
            <span>ไปตั้งค่ารางวัล</span>
          </Link>

          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-[#323b55] px-4 text-xs font-bold text-white shadow-[0_1px_2px_rgba(14,18,30,0.2)] transition enabled:hover:bg-[#272f45] enabled:active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
          >
            <Plus aria-hidden="true" className="h-4 w-4" />
            <span>เพิ่มรายชื่อเข้าตู้</span>
          </button>
        </div>
      </div>

      <datalist id="directory-departments-datalist">
        {summary.departments.map((dept) => (
          <option key={dept} value={dept} />
        ))}
      </datalist>

      {/* Highlighted Personal Raffle Ticket (1-3 matches) */}
      {highlightedMatches.length > 0 && (
        <section
          className="space-y-3"
          aria-label="บัตรหมายเลขลูกบอลที่ค้นพบ"
        >
          {highlightedMatches.map((person) => (
            <div
              key={person.id}
              className="overflow-hidden rounded-2xl border border-[#d9c79e] bg-[#fbf8f0] shadow-[0_4px_18px_rgba(14,18,30,0.05)]"
            >
              <div className="flex flex-col justify-between gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#5c5c6b]">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700 ring-1 ring-emerald-200">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      มีสิทธิ์ร่วมจับรางวัล
                    </span>
                    <span className="tabular-nums font-mono font-semibold text-[#475375]">
                      รหัส {person.employeeId}
                    </span>
                    {person.isOnline && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700">
                        <Radio aria-hidden="true" className="h-3 w-3" />
                        ออนไลน์
                      </span>
                    )}
                    {person.playedRoomsCount > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 font-medium text-sky-700">
                        <Gamepad2 aria-hidden="true" className="h-3 w-3" />
                        เล่นแล้ว {person.playedRoomsCount} ห้อง
                      </span>
                    )}
                  </div>

                  <h2 className="text-xl font-bold tracking-tight text-[#1f2433] sm:text-2xl">
                    {person.name}
                  </h2>

                  <div className="text-sm font-medium text-[#525a6e]">
                    {formatDepartment(person.department)}
                  </div>
                </div>

                <div className="flex shrink-0 items-baseline justify-between gap-3 border-t border-[#e5d9bc] pt-4 sm:flex-col sm:items-end sm:border-t-0 sm:border-l sm:pt-0 sm:pl-7">
                  <span className="text-xs font-semibold text-[#7a673e]">
                    หมายเลขลูกบอลของคุณ
                  </span>
                  <div className="tabular-nums text-4xl font-bold leading-none tracking-tight text-[#323b55] sm:text-5xl">
                    #{person.ballLabel}
                  </div>
                  <span className="hidden text-[11px] font-medium text-[#7a673e] sm:inline">
                    จำเลขนี้ไว้รอลุ้นบนจอเวที
                  </span>
                </div>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Table & Filter Card */}
      <section className="overflow-hidden rounded-2xl border border-[#e2e6f0] bg-white shadow-[0_4px_18px_rgba(14,18,30,0.05)]">
        {/* Card Header with Search, Department Filter & Counter */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e2e6f0] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Users aria-hidden="true" className="h-5 w-5 text-[#323b55]" />
            <h2 className="text-base font-bold text-[#1f2433]">
              รายชื่อผู้มีสิทธิ์ในตู้ขณะนี้
            </h2>
            <span className="tabular-nums rounded-full bg-[#f0f3fa] px-2.5 py-0.5 text-xs font-bold text-[#323b55]">
              {stageParticipants.length} คน
            </span>
          </div>

          <div className="flex w-full flex-wrap items-center justify-end gap-2.5 sm:w-auto">
            <div className="relative w-full sm:w-64">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6b7488]"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="ค้นหาชื่อ, รหัส, เลขลูกบอล..."
                aria-label="ค้นหารายชื่อพนักงาน"
                className="h-10 w-full rounded-lg border border-[#d6dce8] bg-[#f8f9fc] pr-9 pl-9 text-xs font-medium text-[#1f2433] placeholder:text-[#8a94a6] focus:border-[#323b55] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55]/20"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setPage(1);
                  }}
                  aria-label="ล้างคำค้นหา"
                  className="absolute top-1/2 right-1.5 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-[#6b7488] transition hover:bg-[#e8ecf6] hover:text-[#1f2433] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55]"
                >
                  <X aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <select
              value={deptKeyFilter}
              onChange={(e) => {
                setDeptKeyFilter(e.target.value);
                setPage(1);
              }}
              aria-label="กรองตามแผนก"
              className="h-10 w-full rounded-lg border border-[#d6dce8] bg-[#f8f9fc] px-3 text-xs font-medium text-[#1f2433] focus:border-[#323b55] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55]/20 sm:w-52"
            >
              <option value="all">
                ทุกแผนก ({departmentOptions.length} แผนก)
              </option>
              {departmentOptions.map((dept) => (
                <option key={dept.key} value={dept.key}>
                  {formatDepartment(dept.label)} ({dept.count})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Active Filter Indicator */}
        {hasActiveFilter && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eaedf5] bg-[#f8f9fc] px-5 py-2.5 text-xs text-[#525a6e]">
            <span className="tabular-nums">
              พบ{" "}
              <strong className="font-bold text-[#1f2433]">
                {filtered.length}
              </strong>{" "}
              รายชื่อ
              {activeDeptOption && (
                <>
                  {" "}
                  ใน{" "}
                  <strong className="font-semibold text-[#1f2433]">
                    {formatDepartment(activeDeptOption.label)}
                  </strong>
                </>
              )}
              {query.trim() && (
                <>
                  {" "}
                  ที่ตรงกับ &ldquo;
                  <span className="font-semibold text-[#1f2433]">
                    {query.trim()}
                  </span>
                  &rdquo;
                </>
              )}
            </span>
            <button
              type="button"
              onClick={clearAllFilters}
              className="cursor-pointer font-semibold text-[#323b55] underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55]"
            >
              ล้างตัวกรองทั้งหมด
            </button>
          </div>
        )}

        {isEligibleLoading ? (
          <div className="flex flex-col items-center justify-center gap-2 px-5 py-16 text-center text-sm text-[#5c5c6b]">
            <Loader2
              aria-hidden="true"
              className="h-5 w-5 animate-spin text-[#323b55]"
            />
            <span>กำลังโหลดรายชื่อผู้มีสิทธิ์แบบเรียลไทม์...</span>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#e2e6f0] bg-[#f4f6fb] text-xs font-bold text-[#475375]">
                  <tr>
                    <th className="w-28 px-5 py-3.5">เลขลูกบอล</th>
                    <th className="w-36 px-4 py-3.5">รหัสพนักงาน</th>
                    <th className="px-4 py-3.5">ชื่อ-นามสกุล</th>
                    <th className="px-4 py-3.5">แผนก</th>
                    <th className="w-44 px-4 py-3.5">สถานะ</th>
                    <th className="w-28 px-5 py-3.5 text-right">แก้ไข</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eaedf5]">
                  {pageItems.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-16 text-center text-sm text-[#5c5c6b]"
                      >
                        {stageParticipants.length === 0 ? (
                          <div className="space-y-2">
                            <p className="font-semibold text-[#1f2433]">
                              ยังไม่มีรายชื่อผู้มีสิทธิ์ในระบบ
                            </p>
                            <p className="text-xs text-[#6b7488]">
                              กดปุ่ม &ldquo;เพิ่มรายชื่อเข้าตู้&rdquo; ด้านบน หรือปรับแหล่งรายชื่อในหน้าตั้งค่า
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-2.5">
                            <p className="font-semibold text-[#1f2433]">
                              ไม่พบรายชื่อที่ตรงกับตัวกรอง
                            </p>
                            <p className="text-xs text-[#6b7488]">
                              ลองเปลี่ยนคำค้นหา หรือล้างตัวกรองเพื่อดูรายชื่อทั้งหมด
                            </p>
                            <button
                              type="button"
                              onClick={clearAllFilters}
                              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[#cbd2e1] bg-white px-3.5 text-xs font-bold text-[#323b55] transition hover:bg-[#f0f3fa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55] focus-visible:ring-offset-2"
                            >
                              ล้างตัวกรอง
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ) : (
                    pageItems.map((p) => {
                      const isEditing = editingUserId === p.userId;
                      return (
                        <tr
                          key={p.id}
                          className="transition-colors hover:bg-[#f7f8fc]"
                        >
                          <td className="tabular-nums px-5 py-3 font-mono text-sm font-bold text-[#323b55]">
                            #{p.ballLabel}
                          </td>
                          <td className="tabular-nums px-4 py-3 font-mono text-xs text-[#525a6e]">
                            {isEditing ? (
                              <input
                                type="text"
                                maxLength={10}
                                value={editEmpId}
                                onChange={(e) => setEditEmpId(e.target.value)}
                                aria-label="แก้ไขรหัสพนักงาน"
                                className="h-8 w-28 rounded-lg border border-[#cbd2e1] bg-white px-2 text-xs text-[#1f2433] focus:border-[#323b55] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55]/20"
                              />
                            ) : (
                              p.employeeId
                            )}
                          </td>
                          <td className="px-4 py-3 font-semibold text-[#1f2433]">
                            {isEditing ? (
                              <input
                                type="text"
                                maxLength={255}
                                value={editFullName}
                                onChange={(e) =>
                                  setEditFullName(e.target.value)
                                }
                                aria-label="แก้ไขชื่อ-นามสกุล"
                                className="h-8 w-full min-w-[160px] rounded-lg border border-[#cbd2e1] bg-white px-2.5 text-xs font-medium text-[#1f2433] focus:border-[#323b55] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55]/20"
                              />
                            ) : (
                              p.name
                            )}
                          </td>
                          <td className="px-4 py-3 text-xs text-[#525a6e]">
                            {isEditing ? (
                              <input
                                type="text"
                                list="directory-departments-datalist"
                                maxLength={255}
                                value={editDept}
                                onChange={(e) => setEditDept(e.target.value)}
                                aria-label="แก้ไขแผนก"
                                className="h-8 w-full min-w-[140px] rounded-lg border border-[#cbd2e1] bg-white px-2.5 text-xs text-[#1f2433] focus:border-[#323b55] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55]/20"
                              />
                            ) : (
                              formatDepartment(p.department)
                            )}
                          </td>
                          <td className="px-4 py-3 text-xs">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {p.isOnline && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                                  ออนไลน์
                                </span>
                              )}
                              {p.playedRoomsCount > 0 && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-700 ring-1 ring-sky-200">
                                  เล่น {p.playedRoomsCount} ห้อง
                                </span>
                              )}
                              {!p.isOnline && p.playedRoomsCount === 0 && (
                                <span className="text-[11px] font-medium text-[#7b8499]">
                                  ในฐานข้อมูล
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-5 py-3 text-right">
                            {isEditing ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={
                                    isMutatingParticipant ||
                                    !editFullName.trim()
                                  }
                                  onClick={() => void saveEdit()}
                                  title="บันทึก"
                                  aria-label="บันทึกการแก้ไข"
                                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-emerald-600 text-white transition hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  <Check aria-hidden="true" className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingUserId(null)}
                                  title="ยกเลิก"
                                  aria-label="ยกเลิกการแก้ไข"
                                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#cbd2e1] bg-white text-[#525a6e] transition hover:bg-[#f0f3fa] hover:text-[#1f2433] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55] focus-visible:ring-offset-1"
                                >
                                  <X aria-hidden="true" className="h-4 w-4" />
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => startEdit(p)}
                                title="แก้ไขรายชื่อ"
                                aria-label={`แก้ไข ${p.name}`}
                                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-transparent text-[#525a6e] transition hover:border-[#d6dce8] hover:bg-[#f0f3fa] hover:text-[#1f2433] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55]"
                              >
                                <Edit3 aria-hidden="true" className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked Row View */}
            <div className="divide-y divide-[#eaedf5] md:hidden">
              {pageItems.length === 0 ? (
                <div className="space-y-2.5 px-5 py-14 text-center text-sm text-[#5c5c6b]">
                  <p className="font-semibold text-[#1f2433]">
                    {stageParticipants.length === 0
                      ? "ยังไม่มีรายชื่อผู้มีสิทธิ์ในระบบ"
                      : "ไม่พบรายชื่อที่ค้นหา"}
                  </p>
                  {hasActiveFilter && (
                    <button
                      type="button"
                      onClick={clearAllFilters}
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[#cbd2e1] bg-white px-3.5 text-xs font-bold text-[#323b55] transition hover:bg-[#f0f3fa]"
                    >
                      ล้างตัวกรอง
                    </button>
                  )}
                </div>
              ) : (
                pageItems.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-3 px-4 py-3.5"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-[#1f2433]">
                        {p.name}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5c5c6b]">
                        <span className="tabular-nums font-mono">
                          {p.employeeId}
                        </span>
                        <span>·</span>
                        <span>{formatDepartment(p.department)}</span>
                      </div>
                    </div>

                    <div className="tabular-nums shrink-0 rounded-lg border border-[#e2e6f0] bg-[#f4f6fb] px-2.5 py-1 font-mono text-xs font-bold text-[#323b55]">
                      #{p.ballLabel}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Pagination Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e2e6f0] bg-[#fbfcfe] px-5 py-3 text-xs text-[#525a6e]">
              <span className="tabular-nums font-medium">
                แสดง {filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}
                –{Math.min(safePage * PAGE_SIZE, filtered.length)} จาก{" "}
                {filtered.length} รายชื่อ
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-[#cbd2e1] bg-white px-3.5 font-semibold text-[#323b55] transition enabled:hover:bg-[#f0f3fa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  ก่อนหน้า
                </button>
                <span className="tabular-nums px-1.5 font-semibold text-[#1f2433]">
                  {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-[#cbd2e1] bg-white px-3.5 font-semibold text-[#323b55] transition enabled:hover:bg-[#f0f3fa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  ถัดไป
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {/* Footer */}
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e2e6f0] pt-4 text-xs text-[#5c5c6b]">
        <span>
          {THEME_CONFIG.eventHeadline} · ข้อมูลดึงสดจากฐานข้อมูล Carpet Games
        </span>
        <Link
          to="/admin/lucky-draw/stage"
          className="inline-flex items-center gap-1.5 font-bold text-[#323b55] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55]"
        >
          <span>ไปหน้าเวทีจับรางวัล</span>
          <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
        </Link>
      </footer>

      {isAddModalOpen && (
        <AddParticipantsModal onClose={() => setIsAddModalOpen(false)} />
      )}
    </div>
  );
}
