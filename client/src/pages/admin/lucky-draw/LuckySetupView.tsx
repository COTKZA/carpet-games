import PrizeManagerModal from "@/components/admin/lucky-draw/PrizeManagerModal";
import { useLuckyDrawStage } from "@/contexts/luckyDrawStageStore";
import { soundManager } from "@/lib/lucky-draw/sound";
import { toBallLabel } from "@/utils/luckyDrawHelpers";
import type { PrizeTier } from "@/types/lucky-draw";
import type {
  LuckyEligibilityMode,
  LuckyEligibleUser,
  LuckyPrize,
} from "@/types/admin";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Building2,
  Check,
  Edit3,
  Gamepad2,
  Moon,
  Plus,
  Radio,
  RotateCcw,
  Search,
  Sun,
  Trash2,
  Trophy,
  UserPlus,
  Users,
  Volume2,
  X,
} from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router";

type SetupTab = "participants" | "prizes" | "rules";

const COUNTDOWN_PRESETS = [0, 10, 15, 20, 30, 45, 60] as const;

const TIER_LABELS: Record<PrizeTier, string> = {
  small: "เล็ก (Small)",
  medium: "กลาง (Medium)",
  grand: "ใหญ่พิเศษ (Grand)",
};

type SourceSelection = LuckyEligibilityMode | "all_users";

const SOURCE_OPTIONS: {
  value: SourceSelection;
  label: string;
  desc: string;
}[] = [
  {
    value: "both",
    label: "ออนไลน์หรือเข้าร่วมเกม",
    desc: "รวมทุกคนที่ออนไลน์อยู่หรือเคยเข้าร่วมเล่นเกม",
  },
  {
    value: "online",
    label: "เฉพาะออนไลน์ตอนนี้",
    desc: "เฉพาะผู้ที่เปิดใช้งานระบบอยู่ในขณะนี้",
  },
  {
    value: "participants",
    label: "เฉพาะผู้เข้าร่วมเกม",
    desc: "เฉพาะผู้ที่เข้าร่วมห้องเล่นเกมในฐานข้อมูล",
  },
  {
    value: "all_users",
    label: "พนักงานทั้งหมดในระบบ",
    desc: "ดึงรายชื่อพนักงานทุกคนจากฐานข้อมูล MySQL",
  },
];

export function LuckySetupView() {
  const {
    rooms,
    eligibleUsers,
    summary,
    prizes,
    confirmedWinners,
    isEligibleLoading,
    mode,
    setMode,
    includeAllUsers,
    setIncludeAllUsers,
    roomId,
    setRoomId,
    department,
    setDepartment,
    excludeAdmins,
    setExcludeAdmins,
    excludePreviousWinners,
    setExcludePreviousWinners,
    getPrizeTier,
    setPrizeTier,
    disqualifiedUserIds,
    clearDisqualifiedUsers,
    settings,
    updateSettings,
    createPrize,
    deletePrize,
    movePrizeOrder,
    resetAllDraws,
    isMutatingPrize,
    isResettingDraws,
    createParticipant,
    updateParticipant,
    deleteParticipant,
    isMutatingParticipant,
  } = useLuckyDrawStage();

  const [activeTab, setActiveTab] = useState<SetupTab>("participants");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  // Add / Edit / Delete participant state
  const [showAddParticipant, setShowAddParticipant] = useState(false);
  const [newEmpId, setNewEmpId] = useState("");
  const [newFullName, setNewFullName] = useState("");
  const [newDepartment, setNewDepartment] = useState("");
  const [editingUserId, setEditingUserId] = useState<number | null>(null);
  const [editEmpId, setEditEmpId] = useState("");
  const [editFullName, setEditFullName] = useState("");
  const [editDepartment, setEditDepartment] = useState("");
  const [confirmDeleteUserId, setConfirmDeleteUserId] = useState<number | null>(
    null,
  );

  // Add prize form state
  const [newPrizeName, setNewPrizeName] = useState("");
  const [newPrizeCount, setNewPrizeCount] = useState(3);
  const [newPrizeTier, setNewPrizeTier] = useState<PrizeTier>("small");
  const [editingPrize, setEditingPrize] = useState<LuckyPrize | null>(null);
  const [confirmDeletePrizeId, setConfirmDeletePrizeId] = useState<
    number | null
  >(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const activeSource: SourceSelection = includeAllUsers ? "all_users" : mode;
  const totalPrizesQuota = prizes.reduce((sum, p) => sum + p.quantity, 0);

  const filteredPool = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return eligibleUsers;
    return eligibleUsers.filter((u) => {
      const ball = toBallLabel(u.employeeId, u.id);
      return (
        u.fullName.toLowerCase().includes(q) ||
        u.employeeId.toLowerCase().includes(q) ||
        ball.toLowerCase().includes(q) ||
        u.department.toLowerCase().includes(q)
      );
    });
  }, [eligibleUsers, search]);

  const PAGE_SIZE = 50;
  const totalPages = Math.max(1, Math.ceil(filteredPool.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filteredPool.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const handleSelectSource = (source: SourceSelection) => {
    if (source === "all_users") {
      setIncludeAllUsers(true);
    } else {
      setIncludeAllUsers(false);
      setMode(source);
    }
    setPage(1);
  };

  const handleAddParticipant = async (e: FormEvent) => {
    e.preventDefault();
    if (!newFullName.trim()) return;
    const created = await createParticipant({
      employeeId: newEmpId.trim() || undefined,
      fullName: newFullName.trim(),
      department: newDepartment.trim() || undefined,
    });
    if (created) {
      setNewEmpId("");
      setNewFullName("");
      setNewDepartment("");
      setShowAddParticipant(false);
    }
  };

  const startEditParticipant = (user: LuckyEligibleUser) => {
    setConfirmDeleteUserId(null);
    setEditingUserId(user.id);
    setEditEmpId(user.employeeId === "-" ? "" : user.employeeId);
    setEditFullName(user.fullName);
    setEditDepartment(
      user.department === "ไม่ระบุแผนก" ? "" : user.department,
    );
  };

  const handleSaveEditParticipant = async () => {
    if (editingUserId === null || !editFullName.trim()) return;
    const ok = await updateParticipant(editingUserId, {
      employeeId: editEmpId.trim() || undefined,
      fullName: editFullName.trim(),
      department: editDepartment.trim(),
    });
    if (ok) {
      setEditingUserId(null);
    }
  };

  const handleAddPrize = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newPrizeName.trim();
    if (!trimmed) return;
    const created = await createPrize({
      name: trimmed,
      quantity: Math.max(1, newPrizeCount),
      sortOrder: prizes.length,
      isActive: true,
    });
    if (created) {
      setPrizeTier(created.id, newPrizeTier);
      setNewPrizeName("");
      setNewPrizeCount(3);
      setNewPrizeTier("small");
    }
  };

  const tabClass = (tab: SetupTab) =>
    `cursor-pointer border-b-2 px-1 pb-3 font-thai text-sm font-medium transition-colors ${
      activeTab === tab
        ? "border-[var(--wl-accent)] text-[var(--wl-text)] [[data-lucky-theme='light']_&]:border-[#343b53]"
        : "border-transparent text-[var(--wl-text-muted)] hover:text-[var(--wl-text)]"
    }`;

  return (
    <div className="mx-auto w-full max-w-[1520px] flex-1 space-y-6 px-4 py-6 sm:px-6 sm:py-7">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-thai text-2xl font-semibold tracking-tight text-[var(--wl-text)]">
            ตั้งค่ารายชื่อ รางวัล และกติกา
          </h1>
          <p className="mt-1 text-xs text-[var(--wl-text-muted)]">
            จัดการแหล่งรายชื่อผู้มีสิทธิ์ ลำดับ/ระดับของรางวัล และตั้งค่าอนิเมชั่นเสียงก่อนเปิดเวที
          </p>
        </div>

        <Link
          to="/admin/lucky-draw/stage"
          className="btn-atelier-primary inline-flex items-center gap-2.5 px-5 py-2.5 font-thai text-sm font-semibold"
        >
          <span>ไปหน้าเวทีจับรางวัล</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Compact Horizontal Summary Strip */}
      <div className="grid grid-cols-2 gap-px border border-[var(--wl-border)] bg-[var(--wl-border)] sm:grid-cols-4">
        <div className="bg-[var(--wl-surface)] px-5 py-3.5">
          <div className="text-xs text-[var(--wl-text-muted)]">
            ออนไลน์ / ร่วมเล่นเกม
          </div>
          <div className="tabular-nums font-thai mt-1 text-xl font-semibold text-[var(--wl-text)]">
            {summary.totalOnline}{" "}
            <span className="text-sm font-normal text-[var(--wl-text-muted)]">
              / {summary.totalParticipants} คน
            </span>
          </div>
        </div>
        <div className="bg-[var(--wl-surface)] px-5 py-3.5">
          <div className="text-xs text-[var(--wl-text-muted)]">
            ลูกบอลพร้อมสุ่มตอนนี้
          </div>
          <div className="tabular-nums font-thai mt-1 text-xl font-semibold text-[var(--wl-text)]">
            {eligibleUsers.length}{" "}
            <span className="text-sm font-normal text-[var(--wl-text-muted)]">
              / {summary.totalCombined} ลูก
            </span>
          </div>
        </div>
        <div className="bg-[var(--wl-surface)] px-5 py-3.5">
          <div className="text-xs text-[var(--wl-text-muted)]">
            รางวัลทั้งหมด ({prizes.length} หมวด)
          </div>
          <div className="tabular-nums font-thai mt-1 text-xl font-semibold text-[var(--wl-text)]">
            {totalPrizesQuota} รางวัล
          </div>
        </div>
        <div className="bg-[var(--wl-surface)] px-5 py-3.5">
          <div className="text-xs text-[var(--wl-text-muted)]">แจกไปแล้ว</div>
          <div className="tabular-nums font-thai mt-1 text-xl font-semibold text-[var(--wl-accent-text)]">
            {confirmedWinners.length} รางวัล
          </div>
        </div>
      </div>

      {/* Underline Tab Navigation */}
      <div
        role="tablist"
        aria-label="หมวดการตั้งค่า"
        className="flex flex-wrap gap-6 border-b border-[var(--wl-border)] sm:gap-7"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "participants"}
          onClick={() => setActiveTab("participants")}
          className={tabClass("participants")}
        >
          รายชื่อผู้มีสิทธิ์{" "}
          <span className="tabular-nums ml-1 text-xs text-[var(--wl-text-muted)]">
            {eligibleUsers.length}
          </span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "prizes"}
          onClick={() => setActiveTab("prizes")}
          className={tabClass("prizes")}
        >
          รายการรางวัล{" "}
          <span className="tabular-nums ml-1 text-xs text-[var(--wl-text-muted)]">
            {prizes.length}
          </span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "rules"}
          onClick={() => setActiveTab("rules")}
          className={tabClass("rules")}
        >
          กติกา ธีม เสียง และรีเซ็ต
        </button>
      </div>

      {/* Tab 1: Participants / Eligible Pool */}
      {activeTab === "participants" && (
        <div className="space-y-4">
          {/* Source Selector Cards */}
          <div className="grid grid-cols-1 gap-px border border-[var(--wl-border)] bg-[var(--wl-border)] sm:grid-cols-2 lg:grid-cols-4">
            {SOURCE_OPTIONS.map((opt) => {
              const active = activeSource === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleSelectSource(opt.value)}
                  className={`cursor-pointer px-4 py-3.5 text-left transition-colors ${
                    active
                      ? "bg-[var(--wl-accent)] text-[#1f2235] [[data-lucky-theme='light']_&]:bg-[#343b53] [[data-lucky-theme='light']_&]:text-white"
                      : "bg-[var(--wl-surface)] text-[var(--wl-text)] hover:bg-[var(--wl-surface-elevated)]"
                  }`}
                >
                  <p className="font-thai text-xs font-semibold">{opt.label}</p>
                  <p
                    className={`mt-1 text-[11px] leading-relaxed ${
                      active ? "opacity-85" : "text-[var(--wl-text-muted)]"
                    }`}
                  >
                    {opt.desc}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Disqualified (Absent) Notice */}
          {disqualifiedUserIds.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border border-rose-400/50 bg-rose-500/12 px-5 py-3 text-xs">
              <span className="text-rose-200 [[data-lucky-theme='light']_&]:text-rose-800">
                มีผู้ถูกตัดสิทธิ์ชั่วคราว (ไม่อยู่ในงาน / สุ่มใหม่) จำนวน{" "}
                <strong className="tabular-nums font-semibold">
                  {disqualifiedUserIds.length}
                </strong>{" "}
                คน — ลูกบอลของบุคคลเหล่านี้จะถูกนำออกจากตู้จนกว่าจะกดคืนสิทธิ์
              </span>
              <button
                type="button"
                onClick={clearDisqualifiedUsers}
                className="cursor-pointer border border-rose-300/60 px-3 py-1 font-medium text-rose-100 transition-colors hover:bg-rose-500/25 [[data-lucky-theme='light']_&]:border-rose-600/50 [[data-lucky-theme='light']_&]:text-rose-800"
              >
                คืนสิทธิ์ผู้ไม่อยู่ในงานทั้งหมด
              </button>
            </div>
          )}

          {/* Add Participant Form */}
          {showAddParticipant && (
            <form
              onSubmit={(e) => void handleAddParticipant(e)}
              className="border border-[var(--wl-accent)] bg-[var(--wl-surface)] p-5"
            >
              <div className="mb-3.5 flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-thai text-sm font-semibold text-[var(--wl-text)]">
                    เพิ่มรายชื่อผู้มีสิทธิ์สุ่มจับรางวัล
                  </h3>
                  <p className="mt-0.5 text-xs text-[var(--wl-text-muted)]">
                    บันทึกลงฐานข้อมูลและนำลูกบอลเข้าตู้สุ่มให้ทันที
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddParticipant(false)}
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
                  list="lucky-departments-datalist"
                  maxLength={255}
                  value={newDepartment}
                  onChange={(e) => setNewDepartment(e.target.value)}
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
                    {isMutatingParticipant ? "กำลังบันทึก..." : "บันทึกรายชื่อ"}
                  </span>
                </button>
              </div>
            </form>
          )}

          <datalist id="lucky-departments-datalist">
            {summary.departments.map((dept) => (
              <option key={dept} value={dept} />
            ))}
          </datalist>

          {/* Filter & Table Container */}
          <div className="border border-[var(--wl-border)] bg-[var(--wl-surface)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--wl-border)] px-4 py-3">
              <div className="flex flex-1 flex-wrap items-center gap-2.5">
                <div className="relative min-w-[220px] max-w-sm flex-1">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--wl-text-muted)]" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                    placeholder="ค้นหารหัส, เลขลูกบอล, ชื่อ หรือแผนก..."
                    className="w-full border border-[var(--wl-border)] bg-[var(--wl-bg)]/50 py-1.5 pr-3 pl-9 text-sm text-[var(--wl-text)] outline-none focus:border-[var(--wl-accent)]"
                  />
                </div>

                <select
                  aria-label="กรองตามห้องเล่นเกม"
                  value={roomId ?? ""}
                  disabled={includeAllUsers || mode === "online"}
                  onChange={(e) => {
                    setRoomId(e.target.value ? Number(e.target.value) : null);
                    setPage(1);
                  }}
                  className="border border-[var(--wl-border)] bg-[var(--wl-bg)]/50 px-3 py-1.5 text-xs text-[var(--wl-text)] outline-none focus:border-[var(--wl-accent)] disabled:opacity-40 [&>option]:bg-[var(--wl-surface)]"
                >
                  <option value="">ทุกห้องเล่นเกม</option>
                  {rooms.map((room) => (
                    <option key={room.id} value={room.id}>
                      [{room.code}] {room.title}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="กรองตามแผนก"
                  value={department}
                  onChange={(e) => {
                    setDepartment(e.target.value);
                    setPage(1);
                  }}
                  className="border border-[var(--wl-border)] bg-[var(--wl-bg)]/50 px-3 py-1.5 text-xs text-[var(--wl-text)] outline-none focus:border-[var(--wl-accent)] [&>option]:bg-[var(--wl-surface)]"
                >
                  <option value="all">
                    ทุกแผนก ({summary.departments.length})
                  </option>
                  {summary.departments.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--wl-text)]">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={excludeAdmins}
                    onChange={(e) => setExcludeAdmins(e.target.checked)}
                    className="h-4 w-4 accent-[#af9c71]"
                  />
                  <span>ไม่รวมแอดมิน</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={excludePreviousWinners}
                    onChange={(e) =>
                      setExcludePreviousWinners(e.target.checked)
                    }
                    className="h-4 w-4 accent-[#af9c71]"
                  />
                  <span>ตัดผู้ได้รางวัลแล้วออก</span>
                </label>
                <button
                  type="button"
                  onClick={() => setShowAddParticipant((prev) => !prev)}
                  className="btn-atelier-primary inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>เพิ่มรายชื่อ</span>
                </button>
              </div>
            </div>

            {isEligibleLoading ? (
              <div className="px-4 py-12 text-center text-sm text-[var(--wl-text-muted)]">
                กำลังตรวจสอบรายชื่อผู้มีสิทธิ์แบบเรียลไทม์...
              </div>
            ) : pageItems.length === 0 ? (
              <div className="px-4 py-12 text-center text-sm text-[var(--wl-text-muted)]">
                <Users className="mx-auto mb-2 h-8 w-8 opacity-50" />
                <p className="font-medium text-[var(--wl-text)]">
                  ยังไม่พบรายชื่อผู้มีสิทธิ์ตามเงื่อนไขที่เลือก
                </p>
                <p className="mt-1 text-xs">
                  ลองเปลี่ยนเป็นโหมด "พนักงานทั้งหมดในระบบ" หรือรอพนักงานเข้าสู่ระบบ/เข้าร่วมเกม
                </p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-[var(--wl-border)] bg-[var(--wl-bg-secondary)]/55 text-xs font-medium text-[var(--wl-text-muted)]">
                      <tr>
                        <th className="w-24 px-4 py-3">ลูกบอล</th>
                        <th className="w-36 px-4 py-3">รหัสพนักงาน</th>
                        <th className="px-4 py-3">ชื่อ-นามสกุล</th>
                        <th className="px-4 py-3">แผนก</th>
                        <th className="px-4 py-3">สถานะสิทธิ์</th>
                        <th className="px-4 py-3">ห้องเกม</th>
                        <th className="w-32 px-4 py-3 text-right">จัดการ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--wl-border)]">
                      {pageItems.map((u) => {
                        const isEditing = editingUserId === u.id;
                        return (
                          <tr
                            key={u.id}
                            className="transition-colors hover:bg-[var(--wl-accent)]/[0.06]"
                          >
                            <td className="tabular-nums px-4 py-2.5 font-mono text-xs font-semibold text-[var(--wl-accent-text)]">
                              #{toBallLabel(u.employeeId, u.id)}
                            </td>
                            <td className="tabular-nums px-4 py-2.5 font-mono text-xs text-[var(--wl-text-muted)]">
                              {isEditing ? (
                                <input
                                  type="text"
                                  maxLength={10}
                                  aria-label="แก้ไขรหัสพนักงาน"
                                  value={editEmpId}
                                  onChange={(e) => setEditEmpId(e.target.value)}
                                  className="w-28 border border-[var(--wl-accent)] bg-[var(--wl-bg)] px-2 py-1 text-xs text-[var(--wl-text)] outline-none"
                                />
                              ) : (
                                u.employeeId
                              )}
                            </td>
                            <td className="font-thai px-4 py-2.5 font-medium text-[var(--wl-text)]">
                              {isEditing ? (
                                <input
                                  type="text"
                                  maxLength={255}
                                  aria-label="แก้ไขชื่อ-นามสกุล"
                                  value={editFullName}
                                  onChange={(e) =>
                                    setEditFullName(e.target.value)
                                  }
                                  className="w-full min-w-[160px] border border-[var(--wl-accent)] bg-[var(--wl-bg)] px-2 py-1 text-sm text-[var(--wl-text)] outline-none"
                                />
                              ) : (
                                <div className="flex items-center gap-2">
                                  <span
                                    className={`h-2 w-2 shrink-0 rounded-full ${
                                      u.isOnline
                                        ? "bg-emerald-400"
                                        : "bg-slate-400/50"
                                    }`}
                                  />
                                  <span>{u.fullName}</span>
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-2.5 text-xs text-[var(--wl-text-muted)]">
                              {isEditing ? (
                                <input
                                  type="text"
                                  list="lucky-departments-datalist"
                                  maxLength={255}
                                  aria-label="แก้ไขแผนก"
                                  value={editDepartment}
                                  onChange={(e) =>
                                    setEditDepartment(e.target.value)
                                  }
                                  className="w-full min-w-[140px] border border-[var(--wl-accent)] bg-[var(--wl-bg)] px-2 py-1 text-xs text-[var(--wl-text)] outline-none"
                                />
                              ) : (
                                <span className="inline-flex items-center gap-1.5">
                                  <Building2 className="h-3.5 w-3.5 opacity-60" />
                                  {u.department}
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-2.5 text-xs">
                              <div className="flex flex-wrap gap-1.5">
                                {u.isOnline && (
                                  <span className="inline-flex items-center gap-1 border border-emerald-400/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-300 [[data-lucky-theme='light']_&]:text-emerald-700">
                                    <Radio className="h-2.5 w-2.5" />
                                    ออนไลน์
                                  </span>
                                )}
                                {u.playedRoomsCount > 0 && (
                                  <span className="inline-flex items-center gap-1 border border-sky-400/40 bg-sky-500/15 px-2 py-0.5 text-[10px] font-medium text-sky-300 [[data-lucky-theme='light']_&]:text-sky-700">
                                    <Gamepad2 className="h-2.5 w-2.5" />
                                    เล่นเกมแล้ว
                                  </span>
                                )}
                                {u.alreadyWon && (
                                  <span className="inline-flex items-center gap-1 border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 text-[10px] font-medium text-amber-300 [[data-lucky-theme='light']_&]:text-amber-700">
                                    <Trophy className="h-2.5 w-2.5" />
                                    ได้รางวัลแล้ว
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="px-4 py-2.5 text-xs text-[var(--wl-text-muted)]">
                              {u.playedRooms.length === 0
                                ? "—"
                                : u.playedRooms
                                    .slice(0, 2)
                                    .map((r) => r.code)
                                    .join(", ")}
                            </td>
                            <td className="px-4 py-2.5 text-right">
                              {isEditing ? (
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    disabled={
                                      isMutatingParticipant ||
                                      !editFullName.trim()
                                    }
                                    onClick={() =>
                                      void handleSaveEditParticipant()
                                    }
                                    title="บันทึกการแก้ไข"
                                    aria-label="บันทึกการแก้ไข"
                                    className="cursor-pointer p-1.5 text-emerald-400 hover:bg-emerald-500/15 disabled:opacity-40 [[data-lucky-theme='light']_&]:text-emerald-700"
                                  >
                                    <Check className="h-4 w-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingUserId(null)}
                                    title="ยกเลิก"
                                    aria-label="ยกเลิกการแก้ไข"
                                    className="cursor-pointer p-1.5 text-[var(--wl-text-muted)] hover:text-[var(--wl-text)]"
                                  >
                                    <X className="h-4 w-4" />
                                  </button>
                                </div>
                              ) : confirmDeleteUserId === u.id ? (
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    disabled={isMutatingParticipant}
                                    onClick={() => {
                                      void deleteParticipant(u.id);
                                      setConfirmDeleteUserId(null);
                                    }}
                                    className="cursor-pointer bg-rose-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-rose-500"
                                  >
                                    ลบ
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteUserId(null)}
                                    className="cursor-pointer border border-[var(--wl-border)] px-2 py-1 text-[11px] text-[var(--wl-text-muted)] hover:text-[var(--wl-text)]"
                                  >
                                    ยกเลิก
                                  </button>
                                </div>
                              ) : (
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => startEditParticipant(u)}
                                    title="แก้ไขชื่อ/รหัส/แผนก"
                                    aria-label={`แก้ไขข้อมูลของ ${u.fullName}`}
                                    className="cursor-pointer p-1.5 text-[var(--wl-text-muted)] hover:text-[var(--wl-text)]"
                                  >
                                    <Edit3 className="h-3.5 w-3.5" />
                                  </button>
                                  {u.role !== "admin" && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setConfirmDeleteUserId(u.id)
                                      }
                                      title="ลบรายชื่อ"
                                      aria-label={`ลบรายชื่อ ${u.fullName}`}
                                      className="cursor-pointer p-1.5 text-[var(--wl-text-muted)] hover:text-rose-400"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  )}
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="flex items-center justify-between border-t border-[var(--wl-border)] px-4 py-3 text-xs text-[var(--wl-text-muted)]">
                  <span className="tabular-nums">
                    แสดง{" "}
                    {filteredPool.length === 0
                      ? 0
                      : (safePage - 1) * PAGE_SIZE + 1}
                    –{Math.min(safePage * PAGE_SIZE, filteredPool.length)} จาก{" "}
                    {filteredPool.length} รายการ
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={safePage <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="cursor-pointer border border-[var(--wl-border)] px-3 py-1 text-[var(--wl-text)] hover:border-[var(--wl-accent)] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      ก่อนหน้า
                    </button>
                    <span className="tabular-nums px-1.5">
                      หน้า {safePage} / {totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={safePage >= totalPages}
                      onClick={() =>
                        setPage((p) => Math.min(totalPages, p + 1))
                      }
                      className="cursor-pointer border border-[var(--wl-border)] px-3 py-1 text-[var(--wl-text)] hover:border-[var(--wl-accent)] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      ถัดไป
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Prize Manager with Tier & Reorder */}
      {activeTab === "prizes" && (
        <div className="space-y-5">
          {/* Quick Add Prize Form */}
          <form
            onSubmit={(e) => void handleAddPrize(e)}
            className="border border-[var(--wl-border)] bg-[var(--wl-surface)] p-5"
          >
            <div className="mb-3 text-sm font-semibold text-[var(--wl-text)]">
              เพิ่มรายการรางวัล (บันทึกลง MySQL พร้อมระดับเอฟเฟกต์)
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
              <input
                type="text"
                value={newPrizeName}
                onChange={(e) => setNewPrizeName(e.target.value)}
                placeholder="ชื่อรางวัล เช่น ทองคำ 1 สลึง, iPad Air, บัตรกำนัล 1,000 บาท..."
                required
                className="border border-[var(--wl-border)] bg-[var(--wl-bg)]/50 px-3.5 py-2 text-sm text-[var(--wl-text)] outline-none focus:border-[var(--wl-accent)] sm:col-span-5"
              />
              <input
                type="number"
                min={1}
                max={1000}
                value={newPrizeCount}
                onChange={(e) =>
                  setNewPrizeCount(Math.max(1, Number(e.target.value) || 1))
                }
                aria-label="จำนวนรางวัล"
                className="tabular-nums border border-[var(--wl-border)] bg-[var(--wl-bg)]/50 px-3 py-2 text-sm text-[var(--wl-text)] outline-none focus:border-[var(--wl-accent)] sm:col-span-2"
              />
              <select
                value={newPrizeTier}
                onChange={(e) => setNewPrizeTier(e.target.value as PrizeTier)}
                aria-label="ระดับเอฟเฟกต์รางวัล"
                className="border border-[var(--wl-border)] bg-[var(--wl-bg)]/50 px-3 py-2 text-sm text-[var(--wl-text)] outline-none focus:border-[var(--wl-accent)] sm:col-span-3 [&>option]:bg-[var(--wl-surface)]"
              >
                <option value="small">เล็ก (Small)</option>
                <option value="medium">กลาง (Medium)</option>
                <option value="grand">ใหญ่พิเศษ (Grand — เอฟเฟกต์พิเศษ)</option>
              </select>
              <button
                type="submit"
                disabled={isMutatingPrize || !newPrizeName.trim()}
                className="btn-atelier-primary flex cursor-pointer items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold disabled:opacity-50 sm:col-span-2"
              >
                <Plus className="h-4 w-4" />
                <span>เพิ่มรางวัล</span>
              </button>
            </div>
          </form>

          {/* Prize Sequence Ledger */}
          <div className="divide-y divide-[var(--wl-border)] border border-[var(--wl-border)] bg-[var(--wl-surface)]">
            {prizes.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-[var(--wl-text-muted)]">
                ยังไม่มีของรางวัลในฐานข้อมูล กรุณาเพิ่มรายการด้านบน
              </div>
            ) : (
              prizes.map((prize, idx) => {
                const tier = getPrizeTier(prize.id, prize.name);
                return (
                  <div
                    key={prize.id}
                    className={`flex flex-wrap items-center justify-between gap-4 px-5 py-4 ${
                      tier === "grand" ? "bg-[var(--wl-accent)]/[0.08]" : ""
                    }`}
                  >
                    <div className="flex flex-1 flex-wrap items-center gap-3.5">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0 || isMutatingPrize}
                          onClick={() => void movePrizeOrder(prize.id, "up")}
                          title="เลื่อนขึ้น"
                          aria-label={`เลื่อนรางวัล ${prize.name} ขึ้น`}
                          className="cursor-pointer border border-[var(--wl-border)] p-2 text-[var(--wl-text-muted)] hover:border-[var(--wl-accent)] hover:text-[var(--wl-text)] disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={
                            idx === prizes.length - 1 || isMutatingPrize
                          }
                          onClick={() => void movePrizeOrder(prize.id, "down")}
                          title="เลื่อนลง"
                          aria-label={`เลื่อนรางวัล ${prize.name} ลง`}
                          className="cursor-pointer border border-[var(--wl-border)] p-2 text-[var(--wl-text-muted)] hover:border-[var(--wl-accent)] hover:text-[var(--wl-text)] disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <span className="tabular-nums w-6 font-mono text-xs text-[var(--wl-text-muted)]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>

                      <div className="min-w-[180px] flex-1">
                        <div className="font-thai text-base font-semibold text-[var(--wl-text)]">
                          {prize.name}
                          {!prize.isActive && (
                            <span className="ml-2 text-xs font-normal text-rose-300">
                              (ปิดใช้งาน)
                            </span>
                          )}
                        </div>
                        {prize.description && (
                          <div className="text-xs text-[var(--wl-text-muted)]">
                            {prize.description}
                          </div>
                        )}
                      </div>

                      <select
                        value={tier}
                        onChange={(e) =>
                          setPrizeTier(prize.id, e.target.value as PrizeTier)
                        }
                        aria-label={`ระดับรางวัลของ ${prize.name}`}
                        className="border border-[var(--wl-border)] bg-[var(--wl-bg)]/50 px-3 py-1.5 text-xs font-medium text-[var(--wl-text)] outline-none focus:border-[var(--wl-accent)] [&>option]:bg-[var(--wl-surface)]"
                      >
                        {(Object.keys(TIER_LABELS) as PrizeTier[]).map((t) => (
                          <option key={t} value={t}>
                            {TIER_LABELS[t]}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="tabular-nums text-right text-xs">
                        <div className="font-semibold text-[var(--wl-text)]">
                          เหลือ {prize.remainingCount} รางวัล
                        </div>
                        <div className="text-[11px] text-[var(--wl-text-muted)]">
                          แจกแล้ว {prize.awardedCount} / {prize.quantity}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setEditingPrize(prize)}
                        title="แก้ไขรายละเอียดรางวัล"
                        className="cursor-pointer border border-[var(--wl-border)] p-2 text-[var(--wl-text-muted)] transition-colors hover:border-[var(--wl-accent)] hover:text-[var(--wl-text)]"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>

                      {confirmDeletePrizeId === prize.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={isMutatingPrize}
                            onClick={() => {
                              void deletePrize(prize.id);
                              setConfirmDeletePrizeId(null);
                            }}
                            className="cursor-pointer bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-500"
                          >
                            ยืนยันลบ
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeletePrizeId(null)}
                            className="cursor-pointer border border-[var(--wl-border)] px-2.5 py-1.5 text-xs text-[var(--wl-text-muted)] hover:text-[var(--wl-text)]"
                          >
                            ยกเลิก
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={isMutatingPrize}
                          onClick={() => setConfirmDeletePrizeId(prize.id)}
                          title="ลบรางวัล"
                          className="cursor-pointer border border-[var(--wl-border)] p-2 text-[var(--wl-text-muted)] transition-colors hover:border-rose-400/70 hover:text-rose-400 disabled:opacity-30"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Rules, Wind, Countdown, Theme, Audio & Reset */}
      {activeTab === "rules" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Column 1: Draw Rules & Timers */}
          <div className="divide-y divide-[var(--wl-border)] border border-[var(--wl-border)] bg-[var(--wl-surface)]">
            <div className="px-6 py-4">
              <h3 className="font-thai text-base font-semibold text-[var(--wl-text)]">
                กติกาการสุ่มและความยุติธรรม
              </h3>
            </div>

            <label className="flex cursor-pointer items-start justify-between gap-4 px-6 py-5">
              <div>
                <div className="font-thai text-sm font-semibold text-[var(--wl-text)]">
                  ห้ามได้รางวัลซ้ำ (No Duplicate Winners)
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--wl-text-muted)]">
                  เมื่อยืนยันผู้โชคดีแล้ว ระบบจะตัดรายชื่อออกจากตู้ทันที
                </p>
              </div>
              <input
                type="checkbox"
                checked={excludePreviousWinners}
                onChange={(e) => setExcludePreviousWinners(e.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-[#af9c71]"
              />
            </label>

            <div className="px-6 py-5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[var(--wl-text)]">
                  ระยะเวลาลมเป่าปั่นลูกบอล
                </span>
                <span className="tabular-nums font-mono text-sm font-semibold text-[var(--wl-accent-light)]">
                  {settings.windDurationSec} วินาที
                </span>
              </div>
              <input
                type="range"
                min={5}
                max={8}
                step={0.5}
                value={settings.windDurationSec}
                onChange={(e) =>
                  updateSettings({ windDurationSec: Number(e.target.value) })
                }
                className="mt-3 w-full accent-[#af9c71]"
              />
              <div className="mt-1.5 flex justify-between text-[11px] text-[var(--wl-text-muted)]">
                <span>5 วินาที</span>
                <span>6.5 วินาที</span>
                <span>8 วินาที</span>
              </div>
            </div>

            <div className="px-6 py-5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-thai text-sm font-semibold text-[var(--wl-text)]">
                  เวลานับถอยหลังรอผู้โชคดีแสดงตัว
                </span>
                <span className="tabular-nums font-mono text-sm font-semibold text-[var(--wl-accent-light)]">
                  {settings.claimCountdownSec === 0
                    ? "ปิดอยู่"
                    : `${settings.claimCountdownSec} วินาที`}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[var(--wl-text-muted)]">
                หลังผืนพรมคลี่เปิดชื่อผู้โชคดี ระบบจะนับถอยหลังพร้อมเสียงติ๊กใน 5
                วินาทีสุดท้าย (ตั้งเป็น 0 เพื่อปิด)
              </p>

              <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-7">
                {COUNTDOWN_PRESETS.map((sec) => {
                  const active = settings.claimCountdownSec === sec;
                  return (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => updateSettings({ claimCountdownSec: sec })}
                      className={`tabular-nums cursor-pointer border py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? "border-[var(--wl-accent)] bg-[var(--wl-accent)]/20 text-[var(--wl-text)]"
                          : "border-[var(--wl-border)] text-[var(--wl-text-muted)] hover:text-[var(--wl-text)]"
                      }`}
                    >
                      {sec === 0 ? "ปิด" : `${sec} วิ`}
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 flex items-center gap-3">
                <label
                  htmlFor="custom-claim-countdown"
                  className="text-xs text-[var(--wl-text-muted)]"
                >
                  กำหนดเวลาเอง (0–180 วินาที):
                </label>
                <input
                  id="custom-claim-countdown"
                  type="number"
                  min={0}
                  max={180}
                  step={1}
                  value={settings.claimCountdownSec}
                  onChange={(e) => {
                    const parsed = Number(e.target.value);
                    const clamped = Number.isFinite(parsed)
                      ? Math.max(0, Math.min(180, Math.round(parsed)))
                      : 0;
                    updateSettings({ claimCountdownSec: clamped });
                  }}
                  className="tabular-nums w-20 border border-[var(--wl-border-strong)] bg-[var(--wl-bg)]/50 px-2.5 py-1 font-mono text-xs text-[var(--wl-text)] outline-none focus:border-[var(--wl-accent)]"
                />
              </div>
            </div>

            <div className="px-6 py-4 text-xs leading-relaxed text-[var(--wl-text-muted)]">
              <strong className="font-semibold text-[var(--wl-text)]">
                มาตรฐานการสุ่ม (Server-Side CSPRNG):
              </strong>{" "}
              เซิร์ฟเวอร์สุ่มผู้ชนะด้วย{" "}
              <code className="border border-[var(--wl-border)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--wl-text)]">
                node:crypto randomInt()
              </code>{" "}
              ภายใน MySQL Transaction ก่อนเริ่มอนิเมชั่นตู้ลูกบอลเสมอ
            </div>
          </div>

          {/* Column 2: Appearance, Audio & Reset */}
          <div className="divide-y divide-[var(--wl-border)] border border-[var(--wl-border)] bg-[var(--wl-surface)]">
            <div className="px-6 py-4">
              <h3 className="font-thai text-base font-semibold text-[var(--wl-text)]">
                ธีมหน้าจอ เสียง และการรีเซ็ต
              </h3>
            </div>

            {/* Theme Mode */}
            <div className="px-6 py-5">
              <div className="mb-3 text-sm font-semibold text-[var(--wl-text)]">
                ธีมหน้าจอเวที
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => updateSettings({ themeMode: "dark" })}
                  className={`flex cursor-pointer items-center justify-center gap-2 border py-2.5 text-xs font-semibold transition-colors ${
                    settings.themeMode === "dark"
                      ? "border-[#af9c71] bg-[#343b53] text-white"
                      : "border-[var(--wl-border)] text-[var(--wl-text-muted)] hover:text-[var(--wl-text)]"
                  }`}
                >
                  <Moon className="h-3.5 w-3.5" />
                  <span>ธีมเข้ม (#343b53)</span>
                </button>
                <button
                  type="button"
                  onClick={() => updateSettings({ themeMode: "light" })}
                  className={`flex cursor-pointer items-center justify-center gap-2 border py-2.5 text-xs font-semibold transition-colors ${
                    settings.themeMode === "light"
                      ? "border-[#343b53] bg-[#f7f6f2] text-[#343b53]"
                      : "border-[var(--wl-border)] text-[var(--wl-text-muted)] hover:text-[var(--wl-text)]"
                  }`}
                >
                  <Sun className="h-3.5 w-3.5 text-[#af9c71]" />
                  <span>ธีมสว่าง (#f7f6f2)</span>
                </button>
              </div>
            </div>

            {/* Audio Volume */}
            <div className="px-6 py-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-sm font-semibold text-[var(--wl-text)]">
                  <Volume2 className="h-4 w-4 text-[var(--wl-accent-text)]" />
                  ระดับเสียงเอฟเฟกต์ (Howler.js)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => soundManager.playCelebrate(false)}
                    className="cursor-pointer border border-[var(--wl-border-strong)] px-3 py-1 text-xs font-medium text-[var(--wl-text)] transition-colors hover:border-[var(--wl-accent)] hover:text-[var(--wl-accent-text)]"
                  >
                    ทดสอบเสียงปกติ
                  </button>
                  <button
                    type="button"
                    onClick={() => soundManager.playCelebrate(true)}
                    className="cursor-pointer border border-[var(--wl-accent)] bg-[var(--wl-accent)]/15 px-3 py-1 text-xs font-medium text-[var(--wl-accent-text)] transition-colors hover:bg-[var(--wl-accent)]/25"
                  >
                    ทดสอบเสียง Grand
                  </button>
                </div>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.volume}
                onChange={(e) =>
                  updateSettings({ volume: Number(e.target.value), muted: false })
                }
                className="mt-3 w-full accent-[#af9c71]"
              />
            </div>

            {/* Reset MySQL Draw History */}
            <div className="px-6 py-5">
              <div className="font-thai text-sm font-semibold text-[var(--wl-text)]">
                รีเซ็ตประวัติการจับรางวัลทั้งหมด (MySQL)
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[var(--wl-text-muted)]">
                ล้างประวัติผู้โชคดีในตาราง <code>lucky_draws</code> และคืนสิทธิ์ผู้ไม่อยู่ในงานทั้งหมด
                (รายการของรางวัลและรายชื่อพนักงานยังคงอยู่)
              </p>

              {!confirmReset ? (
                <button
                  type="button"
                  disabled={isResettingDraws}
                  onClick={() => setConfirmReset(true)}
                  className="mt-3.5 inline-flex cursor-pointer items-center gap-2 border border-rose-400/60 px-4 py-2 text-xs font-semibold text-rose-300 transition-colors hover:bg-rose-500/15 disabled:opacity-40 [[data-lucky-theme='light']_&]:text-rose-700"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>รีเซ็ตประวัติการสุ่มทั้งหมด</span>
                </button>
              ) : (
                <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={isResettingDraws}
                    onClick={() => {
                      void resetAllDraws();
                      setConfirmReset(false);
                    }}
                    className="cursor-pointer bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500"
                  >
                    ยืนยันล้างประวัติในฐานข้อมูล
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="cursor-pointer border border-[var(--wl-border)] px-4 py-2 text-xs text-[var(--wl-text)]"
                  >
                    ยกเลิก
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {editingPrize && (
        <PrizeManagerModal
          prize={editingPrize}
          onClose={() => setEditingPrize(null)}
        />
      )}
    </div>
  );
}
