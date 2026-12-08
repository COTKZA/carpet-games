import { THEME_CONFIG } from "@/features/lucky-draw/config/theme";
import { useLuckyDrawStage } from "@/features/lucky-draw/context/luckyDrawStageStore";
import type { StageParticipant } from "@/features/lucky-draw/types";
import {
  ArrowRight,
  Check,
  Edit3,
  Gamepad2,
  Plus,
  Radio,
  Search,
  UserPlus,
  X,
} from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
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
    createParticipant,
    updateParticipant,
    isMutatingParticipant,
  } = useLuckyDrawStage();

  const [query, setQuery] = useState("");
  const [deptKeyFilter, setDeptKeyFilter] = useState("all");
  const [page, setPage] = useState(1);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newEmpId, setNewEmpId] = useState("");
  const [newFullName, setNewFullName] = useState("");
  const [newDept, setNewDept] = useState("");

  const [editingUserId, setEditingUserId] = useState<number | null>(null);
  const [editEmpId, setEditEmpId] = useState("");
  const [editFullName, setEditFullName] = useState("");
  const [editDept, setEditDept] = useState("");

  const handleAddSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!newFullName.trim()) return;
    const created = await createParticipant({
      employeeId: newEmpId.trim() || undefined,
      fullName: newFullName.trim(),
      department: newDept.trim() || undefined,
    });
    if (created) {
      setNewEmpId("");
      setNewFullName("");
      setNewDept("");
      setShowAddForm(false);
    }
  };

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

  // Show highlighted Atelier Raffle Ticket when narrowed to 1-3 matches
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
    <div className="mx-auto flex w-full max-w-[1320px] flex-1 flex-col px-4 py-5 sm:px-6 sm:py-7">
      {/* Header Strip */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--wl-border)] pb-5">
        <div>
          <h1 className="font-thai text-2xl font-semibold tracking-tight text-[var(--wl-text)] sm:text-3xl">
            ตรวจสอบรายชื่อและหมายเลขลูกบอล
          </h1>
          <p className="mt-1 text-xs text-[var(--wl-text-muted)] sm:text-sm">
            {THEME_CONFIG.eventSubtitle} · ค้นหาชื่อหรือรหัสพนักงานเพื่อตรวจสอบหมายเลขลูกบอลบนเวที
          </p>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="btn-atelier-primary inline-flex cursor-pointer items-center gap-2 px-4 py-2.5 font-thai text-xs font-semibold sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            <span>เพิ่มรายชื่อ</span>
          </button>

          <div className="tabular-nums border-l border-[var(--wl-border)] pl-4 text-right text-xs text-[var(--wl-text-muted)]">
            <div>ผู้มีสิทธิ์ในตู้ขณะนี้</div>
            <div className="font-thai text-2xl font-semibold leading-tight text-[var(--wl-text)]">
              {stageParticipants.length}
              <span className="ml-1 text-xs font-normal text-[var(--wl-text-muted)]">
                คน
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Inline Add Participant Form */}
      {showAddForm && (
        <form
          onSubmit={(e) => void handleAddSubmit(e)}
          className="mt-4 border border-[var(--wl-accent)] bg-[var(--wl-surface)] p-5"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-thai text-sm font-semibold text-[var(--wl-text)]">
              เพิ่มรายชื่อเข้าตู้จับรางวัล
            </h2>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              aria-label="ปิดฟอร์มเพิ่มรายชื่อ"
              className="cursor-pointer p-1 text-[var(--wl-text-muted)] hover:text-[var(--wl-text)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            <input
              type="text"
              maxLength={10}
              value={newEmpId}
              onChange={(e) => setNewEmpId(e.target.value)}
              placeholder="รหัสพนักงาน (เว้นว่าง = อัตโนมัติ)"
              className="border border-[var(--wl-border)] bg-[var(--wl-bg)]/55 px-3 py-2 text-sm text-[var(--wl-text)] outline-none focus:border-[var(--wl-accent)] sm:col-span-3"
            />
            <input
              type="text"
              required
              maxLength={255}
              value={newFullName}
              onChange={(e) => setNewFullName(e.target.value)}
              placeholder="ชื่อ-นามสกุล *"
              className="border border-[var(--wl-border)] bg-[var(--wl-bg)]/55 px-3 py-2 text-sm text-[var(--wl-text)] outline-none focus:border-[var(--wl-accent)] sm:col-span-4"
            />
            <input
              type="text"
              list="directory-departments-datalist"
              maxLength={255}
              value={newDept}
              onChange={(e) => setNewDept(e.target.value)}
              placeholder="แผนก (เลือกหรือพิมพ์ใหม่)"
              className="border border-[var(--wl-border)] bg-[var(--wl-bg)]/55 px-3 py-2 text-sm text-[var(--wl-text)] outline-none focus:border-[var(--wl-accent)] sm:col-span-3"
            />
            <button
              type="submit"
              disabled={isMutatingParticipant || !newFullName.trim()}
              className="btn-atelier-primary flex cursor-pointer items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold disabled:opacity-50 sm:col-span-2"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>
                {isMutatingParticipant ? "กำลังบันทึก..." : "บันทึก"}
              </span>
            </button>
          </div>
        </form>
      )}

      <datalist id="directory-departments-datalist">
        {summary.departments.map((dept) => (
          <option key={dept} value={dept} />
        ))}
      </datalist>

      {/* Sticky Search & Department Filter Bar */}
      <div className="sticky top-0 z-10 -mx-4 border-b border-[var(--wl-border)] bg-[var(--wl-bg)]/96 px-4 py-3.5 sm:-mx-6 sm:px-6">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
          <div className="relative sm:col-span-8">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--wl-accent)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="พิมพ์ชื่อ-นามสกุล, รหัสพนักงาน, เลขลูกบอล (#) หรือแผนก..."
              aria-label="ค้นหารายชื่อพนักงาน"
              className="min-h-[46px] w-full border border-[var(--wl-border-strong)] bg-[var(--wl-surface)] py-2.5 pr-11 pl-10 text-base text-[var(--wl-text)] placeholder:text-[var(--wl-text-muted)]/75 outline-none transition-colors focus:border-[var(--wl-accent)]"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setPage(1);
                }}
                aria-label="ล้างคำค้นหา"
                className="absolute top-1/2 right-1.5 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center text-[var(--wl-text-muted)] hover:text-[var(--wl-text)]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="sm:col-span-4">
            <select
              value={deptKeyFilter}
              onChange={(e) => {
                setDeptKeyFilter(e.target.value);
                setPage(1);
              }}
              aria-label="กรองตามแผนก"
              className="min-h-[46px] w-full border border-[var(--wl-border)] bg-[var(--wl-surface)] px-3.5 py-2.5 text-sm text-[var(--wl-text)] outline-none transition-colors focus:border-[var(--wl-accent)] [&>option]:bg-[var(--wl-surface)]"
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

        {hasActiveFilter && (
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--wl-text-muted)]">
            <span className="tabular-nums">
              พบ{" "}
              <strong className="font-semibold text-[var(--wl-text)]">
                {filtered.length}
              </strong>{" "}
              รายชื่อ
              {activeDeptOption && (
                <>
                  {" "}
                  ใน{" "}
                  <strong className="font-medium text-[var(--wl-text)]">
                    {formatDepartment(activeDeptOption.label)}
                  </strong>
                </>
              )}
              {query.trim() && (
                <>
                  {" "}
                  ที่ตรงกับ &ldquo;
                  <span className="text-[var(--wl-text)]">{query.trim()}</span>
                  &rdquo;
                </>
              )}
            </span>
            <button
              type="button"
              onClick={clearAllFilters}
              className="cursor-pointer border-b border-[var(--wl-border-strong)] text-[var(--wl-text)] transition-colors hover:border-[var(--wl-accent)] hover:text-[var(--wl-accent-text)]"
            >
              ล้างตัวกรองทั้งหมด
            </button>
          </div>
        )}
      </div>

      {/* Highlighted Personal Atelier Raffle Ticket (1-3 matches) */}
      {highlightedMatches.length > 0 && (
        <section
          className="mt-5 space-y-3"
          aria-label="บัตรหมายเลขลูกบอลที่ค้นพบ"
        >
          {highlightedMatches.map((person) => (
            <div
              key={person.id}
              className="border border-[var(--wl-accent)] bg-[var(--wl-surface)] [box-shadow:var(--wl-shadow-card)]"
            >
              <div className="flex flex-col justify-between gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5 text-xs text-[var(--wl-text-muted)]">
                    <span className="inline-flex items-center gap-1.5 font-medium text-emerald-400 [[data-lucky-theme='light']_&]:text-emerald-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      มีสิทธิ์ร่วมจับรางวัล
                    </span>
                    <span className="h-3 w-px bg-[var(--wl-border-strong)]" />
                    <span className="tabular-nums font-mono">
                      รหัสพนักงาน {person.employeeId}
                    </span>
                    {person.isOnline && (
                      <>
                        <span className="h-3 w-px bg-[var(--wl-border-strong)]" />
                        <span className="inline-flex items-center gap-1 text-emerald-300 [[data-lucky-theme='light']_&]:text-emerald-700">
                          <Radio className="h-3 w-3" />
                          ออนไลน์
                        </span>
                      </>
                    )}
                    {person.playedRoomsCount > 0 && (
                      <>
                        <span className="h-3 w-px bg-[var(--wl-border-strong)]" />
                        <span className="inline-flex items-center gap-1 text-sky-300 [[data-lucky-theme='light']_&]:text-sky-700">
                          <Gamepad2 className="h-3 w-3" />
                          เล่นแล้ว {person.playedRoomsCount} ห้อง
                        </span>
                      </>
                    )}
                  </div>

                  <h2 className="font-thai text-2xl font-semibold tracking-tight text-[var(--wl-text)] sm:text-3xl">
                    {person.name}
                  </h2>

                  <div className="font-thai text-sm text-[var(--wl-text-muted)] sm:text-base">
                    {formatDepartment(person.department)}
                  </div>
                </div>

                <div className="flex shrink-0 items-baseline justify-between gap-3 border-t border-[var(--wl-border)] pt-4 sm:flex-col sm:items-end sm:border-t-0 sm:border-l sm:pt-0 sm:pl-7">
                  <span className="text-xs text-[var(--wl-text-muted)]">
                    หมายเลขลูกบอลของคุณ
                  </span>
                  <div className="tabular-nums font-thai text-4xl font-semibold leading-none tracking-tight text-[var(--wl-accent-light)] sm:text-5xl">
                    #{person.ballLabel}
                  </div>
                  <span className="hidden text-[11px] text-[var(--wl-text-muted)] sm:inline">
                    จำเลขนี้ไว้รอลุ้นบนจอเวที
                  </span>
                </div>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Read-Only Directory List */}
      <div className="mt-5 flex-1 border border-[var(--wl-border)] bg-[var(--wl-surface)]">
        {isEligibleLoading ? (
          <div className="px-5 py-16 text-center text-sm text-[var(--wl-text-muted)]">
            กำลังโหลดรายชื่อผู้มีสิทธิ์แบบเรียลไทม์...
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[var(--wl-border)] bg-[var(--wl-bg-secondary)]/55 text-xs font-medium text-[var(--wl-text-muted)]">
                  <tr>
                    <th className="w-28 px-5 py-3">เลขลูกบอล</th>
                    <th className="w-36 px-4 py-3">รหัสพนักงาน</th>
                    <th className="px-4 py-3">ชื่อ-นามสกุล</th>
                    <th className="px-4 py-3">แผนก</th>
                    <th className="w-40 px-4 py-3">สถานะ</th>
                    <th className="w-24 px-4 py-3 text-right">แก้ไข</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--wl-border)]">
                  {pageItems.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-16 text-center text-sm text-[var(--wl-text-muted)]"
                      >
                        <p className="font-medium text-[var(--wl-text)]">
                          ไม่พบรายชื่อที่ค้นหา
                        </p>
                        <p className="mt-1 text-xs">
                          ลองเปลี่ยนคำค้นหา หรือกดปุ่ม "เพิ่มรายชื่อ" ด้านบน
                        </p>
                      </td>
                    </tr>
                  ) : (
                    pageItems.map((p) => {
                      const isEditing = editingUserId === p.userId;
                      return (
                        <tr
                          key={p.id}
                          className="transition-colors hover:bg-[var(--wl-accent)]/[0.06]"
                        >
                          <td className="tabular-nums px-5 py-3 font-mono text-sm font-semibold text-[var(--wl-accent-light)]">
                            #{p.ballLabel}
                          </td>
                          <td className="tabular-nums px-4 py-3 font-mono text-xs text-[var(--wl-text-muted)]">
                            {isEditing ? (
                              <input
                                type="text"
                                maxLength={10}
                                value={editEmpId}
                                onChange={(e) => setEditEmpId(e.target.value)}
                                aria-label="แก้ไขรหัสพนักงาน"
                                className="w-28 border border-[var(--wl-accent)] bg-[var(--wl-bg)] px-2 py-1 text-xs text-[var(--wl-text)] outline-none"
                              />
                            ) : (
                              p.employeeId
                            )}
                          </td>
                          <td className="font-thai px-4 py-3 font-medium text-[var(--wl-text)]">
                            {isEditing ? (
                              <input
                                type="text"
                                maxLength={255}
                                value={editFullName}
                                onChange={(e) =>
                                  setEditFullName(e.target.value)
                                }
                                aria-label="แก้ไขชื่อ-นามสกุล"
                                className="w-full min-w-[160px] border border-[var(--wl-accent)] bg-[var(--wl-bg)] px-2 py-1 text-sm text-[var(--wl-text)] outline-none"
                              />
                            ) : (
                              p.name
                            )}
                          </td>
                          <td className="px-4 py-3 text-xs text-[var(--wl-text-muted)]">
                            {isEditing ? (
                              <input
                                type="text"
                                list="directory-departments-datalist"
                                maxLength={255}
                                value={editDept}
                                onChange={(e) => setEditDept(e.target.value)}
                                aria-label="แก้ไขแผนก"
                                className="w-full min-w-[140px] border border-[var(--wl-accent)] bg-[var(--wl-bg)] px-2 py-1 text-xs text-[var(--wl-text)] outline-none"
                              />
                            ) : (
                              formatDepartment(p.department)
                            )}
                          </td>
                          <td className="px-4 py-3 text-xs">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {p.isOnline && (
                                <span className="inline-flex items-center gap-1 border border-emerald-400/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-300 [[data-lucky-theme='light']_&]:text-emerald-700">
                                  ออนไลน์
                                </span>
                              )}
                              {p.playedRoomsCount > 0 && (
                                <span className="inline-flex items-center gap-1 border border-sky-400/40 bg-sky-500/15 px-2 py-0.5 text-[10px] font-medium text-sky-300 [[data-lucky-theme='light']_&]:text-sky-700">
                                  เล่น {p.playedRoomsCount} ห้อง
                                </span>
                              )}
                              {!p.isOnline && p.playedRoomsCount === 0 && (
                                <span className="text-[11px] text-[var(--wl-text-muted)]">
                                  ในฐานข้อมูล
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right">
                            {isEditing ? (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={
                                    isMutatingParticipant ||
                                    !editFullName.trim()
                                  }
                                  onClick={() => void saveEdit()}
                                  title="บันทึก"
                                  className="cursor-pointer p-1.5 text-emerald-400 hover:bg-emerald-500/15 disabled:opacity-40 [[data-lucky-theme='light']_&]:text-emerald-700"
                                >
                                  <Check className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingUserId(null)}
                                  title="ยกเลิก"
                                  className="cursor-pointer p-1.5 text-[var(--wl-text-muted)] hover:text-[var(--wl-text)]"
                                >
                                  <X className="h-4 w-4" />
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => startEdit(p)}
                                title="แก้ไขรายชื่อ"
                                aria-label={`แก้ไข ${p.name}`}
                                className="cursor-pointer p-1.5 text-[var(--wl-text-muted)] hover:text-[var(--wl-text)]"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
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
            <div className="divide-y divide-[var(--wl-border)] md:hidden">
              {pageItems.length === 0 ? (
                <div className="px-5 py-14 text-center text-sm text-[var(--wl-text-muted)]">
                  ไม่พบรายชื่อที่ค้นหา
                </div>
              ) : (
                pageItems.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-3 px-4 py-3.5"
                  >
                    <div className="min-w-0">
                      <div className="font-thai truncate text-base font-medium text-[var(--wl-text)]">
                        {p.name}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--wl-text-muted)]">
                        <span className="tabular-nums font-mono">
                          {p.employeeId}
                        </span>
                        <span>·</span>
                        <span>{formatDepartment(p.department)}</span>
                      </div>
                    </div>

                    <div className="tabular-nums shrink-0 border border-[var(--wl-border)] bg-[var(--wl-bg)]/45 px-2.5 py-1 font-mono text-sm font-semibold text-[var(--wl-accent-light)]">
                      #{p.ballLabel}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Pagination Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--wl-border)] px-4 py-3 text-xs text-[var(--wl-text-muted)] sm:px-5">
              <span className="tabular-nums">
                แสดง {filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}
                –{Math.min(safePage * PAGE_SIZE, filtered.length)} จาก{" "}
                {filtered.length} รายชื่อ
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="min-h-[38px] cursor-pointer border border-[var(--wl-border)] px-3.5 py-1.5 text-[var(--wl-text)] transition-colors hover:border-[var(--wl-accent)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  ก่อนหน้า
                </button>
                <span className="tabular-nums px-1.5">
                  {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="min-h-[38px] cursor-pointer border border-[var(--wl-border)] px-3.5 py-1.5 text-[var(--wl-text)] transition-colors hover:border-[var(--wl-accent)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  ถัดไป
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Footer */}
      <footer className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--wl-border)] pt-4 text-xs text-[var(--wl-text-muted)]">
        <span>
          {THEME_CONFIG.eventHeadline} · ข้อมูลดึงสดจากฐานข้อมูล Carpet Games
        </span>
        <Link
          to="/admin/lucky-draw/stage"
          className="inline-flex items-center gap-1.5 font-medium text-[var(--wl-accent-light)] hover:underline"
        >
          <span>ไปหน้าเวทีจับรางวัล</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </footer>
    </div>
  );
}
