import AddParticipantsModal from "@/components/admin/lucky-draw/AddParticipantsModal";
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
  Loader2,
  Moon,
  Plus,
  Radio,
  RotateCcw,
  Search,
  Sun,
  Trash2,
  Trophy,
  Users,
  Volume2,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router";

interface QuickAddPrizeFormValues {
  name: string;
  quantity: number;
  tier: PrizeTier;
}

interface EditParticipantFormValues {
  employeeId: string;
  fullName: string;
  department: string;
}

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
    updateParticipant,
    deleteParticipant,
    isMutatingParticipant,
  } = useLuckyDrawStage();

  const [activeTab, setActiveTab] = useState<SetupTab>("participants");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  // Add / Edit / Delete participant state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingUserId, setEditingUserId] = useState<number | null>(null);
  const {
    register: registerEditParticipant,
    handleSubmit: handleEditParticipantSubmit,
    reset: resetEditParticipant,
  } = useForm<EditParticipantFormValues>({
    defaultValues: {
      employeeId: "",
      fullName: "",
      department: "",
    },
  });
  const [confirmDeleteUserId, setConfirmDeleteUserId] = useState<number | null>(
    null,
  );

  // Add prize form (react-hook-form)
  const {
    register: registerQuickPrize,
    handleSubmit: handleQuickPrizeSubmit,
    reset: resetQuickPrize,
    formState: { errors: quickPrizeErrors },
  } = useForm<QuickAddPrizeFormValues>({
    defaultValues: {
      name: "",
      quantity: 3,
      tier: "small",
    },
  });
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

  const startEditParticipant = (user: LuckyEligibleUser) => {
    setConfirmDeleteUserId(null);
    setEditingUserId(user.id);
    resetEditParticipant({
      employeeId: user.employeeId === "-" ? "" : user.employeeId,
      fullName: user.fullName,
      department: user.department === "ไม่ระบุแผนก" ? "" : user.department,
    });
  };

  const handleSaveEditParticipant = async (
    values: EditParticipantFormValues,
  ) => {
    if (editingUserId === null || !values.fullName.trim()) return;
    const ok = await updateParticipant(editingUserId, {
      employeeId: values.employeeId.trim() || undefined,
      fullName: values.fullName.trim(),
      department: values.department.trim(),
    });
    if (ok) {
      setEditingUserId(null);
    }
  };

  const handleAddPrize = async (values: QuickAddPrizeFormValues) => {
    const trimmed = values.name.trim();
    if (!trimmed) return;
    const parsedQuantity = Number.isFinite(values.quantity)
      ? Math.max(1, Math.floor(values.quantity))
      : 1;
    const created = await createPrize({
      name: trimmed,
      quantity: parsedQuantity,
      sortOrder: prizes.length,
      isActive: true,
    });
    if (created) {
      setPrizeTier(created.id, values.tier);
      resetQuickPrize({
        name: "",
        quantity: 3,
        tier: "small",
      });
    }
  };

  const tabClass = (tab: SetupTab) =>
    `cursor-pointer border-b-2 px-1 pb-3 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55] focus-visible:ring-offset-2 ${
      activeTab === tab
        ? "border-[#323b55] text-[#323b55]"
        : "border-transparent text-[#525a6e] hover:text-[#1f2433]"
    }`;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-1 flex items-center gap-2 text-xs font-semibold text-[#525a6e]">
            <span className="text-[#323b55]">Lucky Draw</span>
            <span>/</span>
            <span className="text-[#1f2433]">ตั้งค่ารายชื่อ รางวัล และกติกา</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1f1f24] sm:text-[26px]">
            ตั้งค่ารายชื่อ รางวัล และกติกา
          </h1>
          <p className="mt-0.5 text-xs font-medium text-[#5c5c6b] sm:text-sm">
            จัดการแหล่งรายชื่อผู้มีสิทธิ์ ลำดับ/ระดับของรางวัล
            และตั้งค่าอนิเมชั่นเสียงก่อนเปิดเวที
          </p>
        </div>

        <Link
          to="/admin/lucky-draw/stage"
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#323b55] px-4 text-xs font-bold text-white shadow-[0_1px_2px_rgba(14,18,30,0.2)] transition hover:bg-[#272f45] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55] focus-visible:ring-offset-2 sm:text-sm"
        >
          <span>ไปหน้าเวทีจับรางวัล</span>
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </div>

      {/* Summary Strip (4 KPI Cards) */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#e2e6f0] bg-white p-4 shadow-[0_4px_18px_rgba(14,18,30,0.05)]">
          <div className="text-xs font-semibold text-[#5c5c6b]">
            ออนไลน์ / ร่วมเล่นเกม
          </div>
          <div className="tabular-nums mt-1.5 text-xl font-bold text-[#1f2433]">
            {summary.totalOnline}{" "}
            <span className="text-sm font-medium text-[#6b7488]">
              / {summary.totalParticipants} คน
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-[#e2e6f0] bg-white p-4 shadow-[0_4px_18px_rgba(14,18,30,0.05)]">
          <div className="text-xs font-semibold text-[#5c5c6b]">
            ลูกบอลพร้อมสุ่มตอนนี้
          </div>
          <div className="tabular-nums mt-1.5 text-xl font-bold text-[#1f2433]">
            {eligibleUsers.length}{" "}
            <span className="text-sm font-medium text-[#6b7488]">
              / {summary.totalCombined} ลูก
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-[#e2e6f0] bg-white p-4 shadow-[0_4px_18px_rgba(14,18,30,0.05)]">
          <div className="text-xs font-semibold text-[#5c5c6b]">
            รางวัลทั้งหมด ({prizes.length} หมวด)
          </div>
          <div className="tabular-nums mt-1.5 text-xl font-bold text-[#1f2433]">
            {totalPrizesQuota} รางวัล
          </div>
        </div>

        <div className="rounded-2xl border border-[#d9c79e] bg-[#fbf8f0] p-4 shadow-[0_4px_18px_rgba(14,18,30,0.05)]">
          <div className="text-xs font-semibold text-[#7a673e]">แจกไปแล้ว</div>
          <div className="tabular-nums mt-1.5 text-xl font-bold text-[#7a673e]">
            {confirmedWinners.length} รางวัล
          </div>
        </div>
      </div>

      {/* Underline Tab Navigation */}
      <div
        role="tablist"
        aria-label="หมวดการตั้งค่า"
        className="flex flex-wrap gap-6 border-b border-[#e2e6f0] sm:gap-7"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "participants"}
          onClick={() => setActiveTab("participants")}
          className={tabClass("participants")}
        >
          รายชื่อผู้มีสิทธิ์{" "}
          <span className="tabular-nums ml-1 rounded-full bg-[#eaedf5] px-2 py-0.5 text-xs font-semibold text-[#475375]">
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
          <span className="tabular-nums ml-1 rounded-full bg-[#eaedf5] px-2 py-0.5 text-xs font-semibold text-[#475375]">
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
        <div className="space-y-5">
          {/* Source Selector Radio Cards */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {SOURCE_OPTIONS.map((opt) => {
              const active = activeSource === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleSelectSource(opt.value)}
                  className={`cursor-pointer rounded-2xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55] focus-visible:ring-offset-2 ${
                    active
                      ? "border-[#323b55] bg-[#f4f6fb] shadow-[0_4px_14px_rgba(50,59,85,0.1)] ring-1 ring-[#323b55]/15"
                      : "border-[#e2e6f0] bg-white hover:border-[#cbd2e1] hover:bg-[#fbfcfe]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p
                      className={`text-xs font-bold ${
                        active ? "text-[#323b55]" : "text-[#1f2433]"
                      }`}
                    >
                      {opt.label}
                    </p>
                    <span
                      aria-hidden="true"
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                        active
                          ? "border-[#323b55] bg-[#323b55]"
                          : "border-[#cbd2e1] bg-white"
                      }`}
                    >
                      {active && (
                        <span className="h-1.5 w-1.5 rounded-full bg-white" />
                      )}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-[#5c5c6b]">
                    {opt.desc}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Disqualified (Absent) Notice */}
          {disqualifiedUserIds.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-[#fef2f2] px-5 py-3.5 text-xs">
              <span className="font-medium text-red-800">
                มีผู้ถูกตัดสิทธิ์ชั่วคราว (ไม่อยู่ในงาน / สุ่มใหม่) จำนวน{" "}
                <strong className="tabular-nums font-bold">
                  {disqualifiedUserIds.length}
                </strong>{" "}
                คน — ลูกบอลของบุคคลเหล่านี้จะถูกนำออกจากตู้จนกว่าจะกดคืนสิทธิ์
              </span>
              <button
                type="button"
                onClick={clearDisqualifiedUsers}
                className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-red-300 bg-white px-3 text-xs font-bold text-red-700 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-1"
              >
                คืนสิทธิ์ผู้ไม่อยู่ในงานทั้งหมด
              </button>
            </div>
          )}

          <datalist id="lucky-departments-datalist">
            {summary.departments.map((dept) => (
              <option key={dept} value={dept} />
            ))}
          </datalist>

          {/* Filter & Table Container */}
          <div className="overflow-hidden rounded-2xl border border-[#e2e6f0] bg-white shadow-[0_4px_18px_rgba(14,18,30,0.05)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e2e6f0] px-5 py-4">
              <div className="flex flex-1 flex-wrap items-center gap-2.5">
                <div className="relative min-w-[220px] max-w-xs flex-1">
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6b7488]"
                  />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                    placeholder="ค้นหารหัส, เลขลูกบอล, ชื่อ หรือแผนก..."
                    className="h-10 w-full rounded-lg border border-[#d6dce8] bg-[#f8f9fc] pr-3 pl-9 text-xs font-medium text-[#1f2433] placeholder:text-[#8a94a6] focus:border-[#323b55] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55]/20"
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
                  className="h-10 rounded-lg border border-[#d6dce8] bg-[#f8f9fc] px-3 text-xs font-medium text-[#1f2433] focus:border-[#323b55] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55]/20 disabled:cursor-not-allowed disabled:opacity-45"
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
                  className="h-10 rounded-lg border border-[#d6dce8] bg-[#f8f9fc] px-3 text-xs font-medium text-[#1f2433] focus:border-[#323b55] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55]/20"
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

              <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#1f2433]">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={excludeAdmins}
                    onChange={(e) => setExcludeAdmins(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#323b55]"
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
                    className="h-4 w-4 rounded accent-[#323b55]"
                  />
                  <span>ตัดผู้ได้รางวัลแล้วออก</span>
                </label>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(true)}
                  className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-[#323b55] px-4 text-xs font-bold text-white shadow-[0_1px_2px_rgba(14,18,30,0.2)] transition enabled:hover:bg-[#272f45] enabled:active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55] focus-visible:ring-offset-2"
                >
                  <Plus aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>เพิ่มรายชื่อ</span>
                </button>
              </div>
            </div>

            {isEligibleLoading ? (
              <div className="flex flex-col items-center justify-center gap-2 px-4 py-14 text-center text-sm text-[#5c5c6b]">
                <Loader2
                  aria-hidden="true"
                  className="h-5 w-5 animate-spin text-[#323b55]"
                />
                <span>กำลังตรวจสอบรายชื่อผู้มีสิทธิ์แบบเรียลไทม์...</span>
              </div>
            ) : pageItems.length === 0 ? (
              <div className="px-4 py-14 text-center text-sm text-[#5c5c6b]">
                <Users
                  aria-hidden="true"
                  className="mx-auto mb-2.5 h-8 w-8 text-[#9aa3b5]"
                />
                <p className="font-semibold text-[#1f2433]">
                  ยังไม่พบรายชื่อผู้มีสิทธิ์ตามเงื่อนไขที่เลือก
                </p>
                <p className="mt-1 text-xs text-[#6b7488]">
                  ลองเปลี่ยนเป็นโหมด &ldquo;พนักงานทั้งหมดในระบบ&rdquo;
                  หรือรอพนักงานเข้าสู่ระบบ/เข้าร่วมเกม
                </p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-[#e2e6f0] bg-[#f4f6fb] text-xs font-bold text-[#475375]">
                      <tr>
                        <th className="w-24 px-5 py-3.5">ลูกบอล</th>
                        <th className="w-36 px-4 py-3.5">รหัสพนักงาน</th>
                        <th className="px-4 py-3.5">ชื่อ-นามสกุล</th>
                        <th className="px-4 py-3.5">แผนก</th>
                        <th className="px-4 py-3.5">สถานะสิทธิ์</th>
                        <th className="px-4 py-3.5">ห้องเกม</th>
                        <th className="w-32 px-5 py-3.5 text-right">จัดการ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#eaedf5]">
                      {pageItems.map((u) => {
                        const isEditing = editingUserId === u.id;
                        return (
                          <tr
                            key={u.id}
                            className="transition-colors hover:bg-[#f7f8fc]"
                          >
                            <td className="tabular-nums px-5 py-3 font-mono text-xs font-bold text-[#323b55]">
                              #{toBallLabel(u.employeeId, u.id)}
                            </td>
                            <td className="tabular-nums px-4 py-3 font-mono text-xs text-[#525a6e]">
                              {isEditing ? (
                                <input
                                  type="text"
                                  maxLength={10}
                                  aria-label="แก้ไขรหัสพนักงาน"
                                  {...registerEditParticipant("employeeId")}
                                  className="h-8 w-28 rounded-lg border border-[#cbd2e1] bg-white px-2 text-xs text-[#1f2433] focus:border-[#323b55] focus:outline-none"
                                />
                              ) : (
                                u.employeeId
                              )}
                            </td>
                            <td className="px-4 py-3 font-semibold text-[#1f2433]">
                              {isEditing ? (
                                <input
                                  type="text"
                                  maxLength={255}
                                  aria-label="แก้ไขชื่อ-นามสกุล"
                                  {...registerEditParticipant("fullName", {
                                    required: true,
                                    validate: (v) => v.trim().length > 0,
                                  })}
                                  className="h-8 w-full min-w-[160px] rounded-lg border border-[#cbd2e1] bg-white px-2.5 text-xs font-medium text-[#1f2433] focus:border-[#323b55] focus:outline-none"
                                />
                              ) : (
                                <div className="flex items-center gap-2">
                                  <span
                                    className={`h-2 w-2 shrink-0 rounded-full ${
                                      u.isOnline
                                        ? "bg-emerald-500"
                                        : "bg-[#cbd2e1]"
                                    }`}
                                  />
                                  <span>{u.fullName}</span>
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-3 text-xs text-[#525a6e]">
                              {isEditing ? (
                                <input
                                  type="text"
                                  list="lucky-departments-datalist"
                                  maxLength={255}
                                  aria-label="แก้ไขแผนก"
                                  {...registerEditParticipant("department")}
                                  className="h-8 w-full min-w-[140px] rounded-lg border border-[#cbd2e1] bg-white px-2.5 text-xs text-[#1f2433] focus:border-[#323b55] focus:outline-none"
                                />
                              ) : (
                                <span className="inline-flex items-center gap-1.5">
                                  <Building2
                                    aria-hidden="true"
                                    className="h-3.5 w-3.5 text-[#8a94a6]"
                                  />
                                  {u.department}
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-xs">
                              <div className="flex flex-wrap gap-1.5">
                                {u.isOnline && (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                                    <Radio
                                      aria-hidden="true"
                                      className="h-2.5 w-2.5"
                                    />
                                    ออนไลน์
                                  </span>
                                )}
                                {u.playedRoomsCount > 0 && (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-700 ring-1 ring-sky-200">
                                    <Gamepad2
                                      aria-hidden="true"
                                      className="h-2.5 w-2.5"
                                    />
                                    เล่นเกมแล้ว
                                  </span>
                                )}
                                {u.alreadyWon && (
                                  <span className="inline-flex items-center gap-1 rounded-full border border-[#d9c79e] bg-[#fbf8f0] px-2 py-0.5 text-[11px] font-semibold text-[#7a673e]">
                                    <Trophy
                                      aria-hidden="true"
                                      className="h-2.5 w-2.5"
                                    />
                                    ได้รางวัลแล้ว
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="px-4 py-3 text-xs text-[#525a6e]">
                              {u.playedRooms.length === 0
                                ? "—"
                                : u.playedRooms
                                    .slice(0, 2)
                                    .map((r) => r.code)
                                    .join(", ")}
                            </td>
                            <td className="px-5 py-3 text-right">
                              {isEditing ? (
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    disabled={isMutatingParticipant}
                                    onClick={() =>
                                      void handleEditParticipantSubmit(
                                        handleSaveEditParticipant,
                                      )()
                                    }
                                    title="บันทึกการแก้ไข"
                                    aria-label="บันทึกการแก้ไข"
                                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-emerald-600 text-white transition hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 disabled:opacity-40"
                                  >
                                    <Check
                                      aria-hidden="true"
                                      className="h-4 w-4"
                                    />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingUserId(null)}
                                    title="ยกเลิก"
                                    aria-label="ยกเลิกการแก้ไข"
                                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#cbd2e1] bg-white text-[#525a6e] transition hover:bg-[#f0f3fa] hover:text-[#1f2433] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55]"
                                  >
                                    <X
                                      aria-hidden="true"
                                      className="h-4 w-4"
                                    />
                                  </button>
                                </div>
                              ) : confirmDeleteUserId === u.id ? (
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    disabled={isMutatingParticipant}
                                    onClick={() => {
                                      void deleteParticipant(u.id);
                                      setConfirmDeleteUserId(null);
                                    }}
                                    className="cursor-pointer rounded-lg bg-red-600 px-2.5 py-1 text-[11px] font-bold text-white transition hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                                  >
                                    ลบ
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteUserId(null)}
                                    className="cursor-pointer rounded-lg border border-[#cbd2e1] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#525a6e] transition hover:bg-[#f0f3fa]"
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
                                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-transparent text-[#525a6e] transition hover:border-[#d6dce8] hover:bg-[#f0f3fa] hover:text-[#1f2433] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55]"
                                  >
                                    <Edit3
                                      aria-hidden="true"
                                      className="h-3.5 w-3.5"
                                    />
                                  </button>
                                  {u.role !== "admin" && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setConfirmDeleteUserId(u.id)
                                      }
                                      title="ลบรายชื่อ"
                                      aria-label={`ลบรายชื่อ ${u.fullName}`}
                                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-transparent text-[#525a6e] transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                                    >
                                      <Trash2
                                        aria-hidden="true"
                                        className="h-3.5 w-3.5"
                                      />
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

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e2e6f0] bg-[#fbfcfe] px-5 py-3 text-xs text-[#525a6e]">
                  <span className="tabular-nums font-medium">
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
                      className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-[#cbd2e1] bg-white px-3.5 font-semibold text-[#323b55] transition enabled:hover:bg-[#f0f3fa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55] disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      ก่อนหน้า
                    </button>
                    <span className="tabular-nums px-1.5 font-semibold text-[#1f2433]">
                      หน้า {safePage} / {totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={safePage >= totalPages}
                      onClick={() =>
                        setPage((p) => Math.min(totalPages, p + 1))
                      }
                      className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-[#cbd2e1] bg-white px-3.5 font-semibold text-[#323b55] transition enabled:hover:bg-[#f0f3fa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55] disabled:cursor-not-allowed disabled:opacity-45"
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
            onSubmit={(e) => void handleQuickPrizeSubmit(handleAddPrize)(e)}
            noValidate
            className="rounded-2xl border border-[#e2e6f0] bg-white p-5 shadow-[0_4px_18px_rgba(14,18,30,0.05)]"
          >
            <div className="mb-3.5 text-sm font-bold text-[#1f2433]">
              เพิ่มรายการรางวัล
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
              <div className="sm:col-span-5">
                <input
                  type="text"
                  placeholder="ชื่อรางวัล เช่น ทองคำ 1 สลึง, iPad Air, บัตรกำนัล 1,000 บาท..."
                  aria-invalid={Boolean(quickPrizeErrors.name)}
                  {...registerQuickPrize("name", {
                    required: "กรุณาระบุชื่อรางวัล",
                    validate: (value) =>
                      value.trim().length > 0 || "กรุณาระบุชื่อรางวัล",
                  })}
                  className={`h-10 w-full rounded-lg border bg-[#f8f9fc] px-3.5 text-xs font-medium text-[#1f2433] placeholder:text-[#8a94a6] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55]/20 ${
                    quickPrizeErrors.name
                      ? "border-rose-400 focus:border-rose-500"
                      : "border-[#d6dce8] focus:border-[#323b55]"
                  }`}
                />
                {quickPrizeErrors.name && (
                  <p className="mt-1 text-[11px] font-semibold text-rose-600">
                    {quickPrizeErrors.name.message}
                  </p>
                )}
              </div>
              <input
                type="number"
                min={1}
                max={1000}
                aria-label="จำนวนรางวัล"
                {...registerQuickPrize("quantity", {
                  valueAsNumber: true,
                  min: 1,
                  max: 1000,
                })}
                className="tabular-nums h-10 rounded-lg border border-[#d6dce8] bg-[#f8f9fc] px-3 text-xs font-semibold text-[#1f2433] focus:border-[#323b55] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55]/20 sm:col-span-2"
              />
              <select
                aria-label="ระดับเอฟเฟกต์รางวัล"
                {...registerQuickPrize("tier")}
                className="h-10 rounded-lg border border-[#d6dce8] bg-[#f8f9fc] px-3 text-xs font-medium text-[#1f2433] focus:border-[#323b55] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55]/20 sm:col-span-3"
              >
                <option value="small">เล็ก (Small)</option>
                <option value="medium">กลาง (Medium)</option>
                <option value="grand">ใหญ่พิเศษ (Grand — เอฟเฟกต์พิเศษ)</option>
              </select>
              <button
                type="submit"
                disabled={isMutatingPrize}
                aria-busy={isMutatingPrize}
                className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#323b55] px-4 text-xs font-bold text-white shadow-[0_1px_2px_rgba(14,18,30,0.2)] transition enabled:hover:bg-[#272f45] enabled:active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2 sm:text-sm"
              >
                {isMutatingPrize ? (
                  <Loader2
                    aria-hidden="true"
                    className="h-4 w-4 animate-spin"
                  />
                ) : (
                  <Plus aria-hidden="true" className="h-4 w-4" />
                )}
                <span>เพิ่มรางวัล</span>
              </button>
            </div>
          </form>

          {/* Prize Sequence Ledger */}
          <div className="overflow-hidden rounded-2xl border border-[#e2e6f0] bg-white shadow-[0_4px_18px_rgba(14,18,30,0.05)]">
            {prizes.length === 0 ? (
              <div className="px-5 py-12 text-center text-sm text-[#5c5c6b]">
                ยังไม่มีของรางวัลในฐานข้อมูล กรุณาเพิ่มรายการด้านบน
              </div>
            ) : (
              <div className="divide-y divide-[#eaedf5]">
                {prizes.map((prize, idx) => {
                  const tier = getPrizeTier(prize.id, prize.name);
                  const isGrand = tier === "grand";
                  const progressPct =
                    prize.quantity > 0
                      ? Math.min(
                          100,
                          Math.round((prize.awardedCount / prize.quantity) * 100),
                        )
                      : 0;

                  return (
                    <div
                      key={prize.id}
                      className={`flex flex-wrap items-center justify-between gap-4 px-5 py-4 transition-colors ${
                        isGrand ? "bg-[#fbf8f0]/60" : "hover:bg-[#f7f8fc]"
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
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#d6dce8] bg-white text-[#525a6e] transition enabled:hover:border-[#323b55] enabled:hover:text-[#1f2433] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55] disabled:cursor-not-allowed disabled:opacity-35"
                          >
                            <ArrowUp aria-hidden="true" className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={
                              idx === prizes.length - 1 || isMutatingPrize
                            }
                            onClick={() =>
                              void movePrizeOrder(prize.id, "down")
                            }
                            title="เลื่อนลง"
                            aria-label={`เลื่อนรางวัล ${prize.name} ลง`}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#d6dce8] bg-white text-[#525a6e] transition enabled:hover:border-[#323b55] enabled:hover:text-[#1f2433] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55] disabled:cursor-not-allowed disabled:opacity-35"
                          >
                            <ArrowDown
                              aria-hidden="true"
                              className="h-3.5 w-3.5"
                            />
                          </button>
                        </div>

                        <span className="tabular-nums w-6 font-mono text-xs font-semibold text-[#6b7488]">
                          {String(idx + 1).padStart(2, "0")}
                        </span>

                        <div className="min-w-[180px] flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-[#1f2433] sm:text-base">
                              {prize.name}
                            </span>
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                                isGrand
                                  ? "border-[#d9c79e] bg-[#fbf8f0] text-[#7a673e]"
                                  : "border-[#e2e6f0] bg-[#f4f6fb] text-[#475375]"
                              }`}
                            >
                              {isGrand
                                ? "Grand Prize"
                                : tier === "medium"
                                  ? "Medium"
                                  : "Small"}
                            </span>
                            {!prize.isActive && (
                              <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-700">
                                ปิดใช้งาน
                              </span>
                            )}
                          </div>
                          {prize.description && (
                            <div className="mt-0.5 text-xs text-[#5c5c6b]">
                              {prize.description}
                            </div>
                          )}
                          {/* Remaining Progress Bar */}
                          <div className="mt-2 flex max-w-xs items-center gap-2.5">
                            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#eaedf5]">
                              <div
                                className={`h-full rounded-full transition-all duration-300 ${
                                  isGrand ? "bg-[#af9c71]" : "bg-[#323b55]"
                                }`}
                                style={{ width: `${progressPct}%` }}
                              />
                            </div>
                            <span className="tabular-nums text-[11px] font-medium text-[#5c5c6b]">
                              แจกแล้ว {prize.awardedCount}/{prize.quantity}
                            </span>
                          </div>
                        </div>

                        <select
                          value={tier}
                          onChange={(e) =>
                            setPrizeTier(prize.id, e.target.value as PrizeTier)
                          }
                          aria-label={`ระดับรางวัลของ ${prize.name}`}
                          className="h-9 rounded-lg border border-[#d6dce8] bg-white px-3 text-xs font-medium text-[#1f2433] focus:border-[#323b55] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55]/20"
                        >
                          {(Object.keys(TIER_LABELS) as PrizeTier[]).map(
                            (t) => (
                              <option key={t} value={t}>
                                {TIER_LABELS[t]}
                              </option>
                            ),
                          )}
                        </select>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <div className="tabular-nums mr-1 text-right text-xs">
                          <div className="font-bold text-[#1f2433]">
                            เหลือ {prize.remainingCount} รางวัล
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setEditingPrize(prize)}
                          title="แก้ไขรายละเอียดรางวัล"
                          aria-label={`แก้ไขรางวัล ${prize.name}`}
                          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#cbd2e1] bg-white text-[#323b55] transition hover:bg-[#f0f3fa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55]"
                        >
                          <Edit3 aria-hidden="true" className="h-4 w-4" />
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
                              className="inline-flex h-9 cursor-pointer items-center rounded-lg bg-red-600 px-3 text-xs font-bold text-white transition hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                            >
                              ยืนยันลบ
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeletePrizeId(null)}
                              className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-[#cbd2e1] bg-white px-3 text-xs font-semibold text-[#525a6e] transition hover:bg-[#f0f3fa]"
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
                            aria-label={`ลบรางวัล ${prize.name}`}
                            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-red-200 bg-white text-red-600 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 disabled:opacity-35"
                          >
                            <Trash2 aria-hidden="true" className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Rules, Wind, Countdown, Theme, Audio & Reset */}
      {activeTab === "rules" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Column 1: Draw Rules & Timers */}
          <div className="divide-y divide-[#eaedf5] overflow-hidden rounded-2xl border border-[#e2e6f0] bg-white shadow-[0_4px_18px_rgba(14,18,30,0.05)]">
            <div className="bg-[#f4f6fb] px-6 py-4">
              <h3 className="text-sm font-bold text-[#1f2433]">
                กติกาการสุ่มและความยุติธรรม
              </h3>
            </div>

            <label className="flex cursor-pointer items-start justify-between gap-4 px-6 py-5">
              <div>
                <div className="text-sm font-bold text-[#1f2433]">
                  ห้ามได้รางวัลซ้ำ (No Duplicate Winners)
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#5c5c6b]">
                  เมื่อยืนยันผู้โชคดีแล้ว ระบบจะตัดรายชื่อออกจากตู้ทันที
                </p>
              </div>
              <input
                type="checkbox"
                checked={excludePreviousWinners}
                onChange={(e) => setExcludePreviousWinners(e.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded accent-[#323b55]"
              />
            </label>

            <div className="px-6 py-5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#1f2433]">
                  ระยะเวลาลมเป่าปั่นลูกบอล
                </span>
                <span className="tabular-nums rounded-md bg-[#f0f3fa] px-2.5 py-0.5 font-mono text-xs font-bold text-[#323b55]">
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
                className="mt-3 w-full accent-[#323b55]"
              />
              <div className="mt-1.5 flex justify-between text-[11px] font-medium text-[#6b7488]">
                <span>5 วินาที</span>
                <span>6.5 วินาที</span>
                <span>8 วินาที</span>
              </div>
            </div>

            <div className="px-6 py-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#1f2433]">
                  เวลานับถอยหลังรอผู้โชคดีแสดงตัว
                </span>
                <span className="tabular-nums rounded-md bg-[#f0f3fa] px-2.5 py-0.5 font-mono text-xs font-bold text-[#323b55]">
                  {settings.claimCountdownSec === 0
                    ? "ปิดอยู่"
                    : `${settings.claimCountdownSec} วินาที`}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#5c5c6b]">
                หลังผืนพรมคลี่เปิดชื่อผู้โชคดี ระบบจะนับถอยหลังพร้อมเสียงติ๊กใน
                5 วินาทีสุดท้าย (ตั้งเป็น 0 เพื่อปิด)
              </p>

              <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-7">
                {COUNTDOWN_PRESETS.map((sec) => {
                  const active = settings.claimCountdownSec === sec;
                  return (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => updateSettings({ claimCountdownSec: sec })}
                      className={`tabular-nums cursor-pointer rounded-lg border py-1.5 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55] ${
                        active
                          ? "border-[#323b55] bg-[#323b55] text-white"
                          : "border-[#d6dce8] bg-white text-[#475375] hover:bg-[#f0f3fa]"
                      }`}
                    >
                      {sec === 0 ? "ปิด" : `${sec} วิ`}
                    </button>
                  );
                })}
              </div>

              <div className="mt-3.5 flex items-center gap-3">
                <label
                  htmlFor="custom-claim-countdown"
                  className="text-xs font-medium text-[#5c5c6b]"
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
                  className="tabular-nums h-9 w-20 rounded-lg border border-[#d6dce8] bg-[#f8f9fc] px-2.5 font-mono text-xs font-semibold text-[#1f2433] focus:border-[#323b55] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55]/20"
                />
              </div>
            </div>

            <div className="bg-[#fbfcfe] px-6 py-4 text-xs leading-relaxed text-[#5c5c6b]">
              <strong className="font-bold text-[#1f2433]">
                มาตรฐานการสุ่ม (Server-Side CSPRNG):
              </strong>{" "}
              เซิร์ฟเวอร์สุ่มผู้ชนะด้วย{" "}
              <code className="rounded border border-[#d6dce8] bg-white px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#323b55]">
                node:crypto randomInt()
              </code>{" "}
              ภายใน MySQL Transaction ก่อนเริ่มอนิเมชั่นตู้ลูกบอลเสมอ
            </div>
          </div>

          {/* Column 2: Appearance, Audio & Reset */}
          <div className="divide-y divide-[#eaedf5] overflow-hidden rounded-2xl border border-[#e2e6f0] bg-white shadow-[0_4px_18px_rgba(14,18,30,0.05)]">
            <div className="bg-[#f4f6fb] px-6 py-4">
              <h3 className="text-sm font-bold text-[#1f2433]">
                ธีมหน้าเวที เสียง และการรีเซ็ต
              </h3>
            </div>

            {/* Stage Theme Mode */}
            <div className="px-6 py-5">
              <div className="mb-1 text-sm font-bold text-[#1f2433]">
                ธีมหน้าจอเวทีจับรางวัล
              </div>
              <p className="mb-3 text-xs text-[#5c5c6b]">
                มีผลเฉพาะหน้าเวที (Stage) เพื่อความคมชัดเมื่อฉายโปรเจกเตอร์
              </p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => updateSettings({ themeMode: "dark" })}
                  className={`flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55] ${
                    settings.themeMode === "dark"
                      ? "border-[#323b55] bg-[#343b53] text-white"
                      : "border-[#d6dce8] bg-white text-[#475375] hover:bg-[#f4f6fb]"
                  }`}
                >
                  <Moon aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>ธีมเข้ม (#343b53)</span>
                </button>
                <button
                  type="button"
                  onClick={() => updateSettings({ themeMode: "light" })}
                  className={`flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55] ${
                    settings.themeMode === "light"
                      ? "border-[#d9c79e] bg-[#fbf8f0] text-[#7a673e] ring-1 ring-[#d9c79e]"
                      : "border-[#d6dce8] bg-white text-[#475375] hover:bg-[#f4f6fb]"
                  }`}
                >
                  <Sun
                    aria-hidden="true"
                    className="h-3.5 w-3.5 text-[#af9c71]"
                  />
                  <span>ธีมสว่าง (#f7f6f2)</span>
                </button>
              </div>
            </div>

            {/* Audio Volume */}
            <div className="px-6 py-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-sm font-bold text-[#1f2433]">
                  <Volume2
                    aria-hidden="true"
                    className="h-4 w-4 text-[#323b55]"
                  />
                  ระดับเสียงเอฟเฟกต์ (Howler.js)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => soundManager.playCelebrate(false)}
                    className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-[#cbd2e1] bg-white px-3 text-xs font-semibold text-[#323b55] transition hover:bg-[#f0f3fa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55]"
                  >
                    ทดสอบเสียงปกติ
                  </button>
                  <button
                    type="button"
                    onClick={() => soundManager.playCelebrate(true)}
                    className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-[#d9c79e] bg-[#fbf8f0] px-3 text-xs font-semibold text-[#7a673e] transition hover:bg-[#f4ebd4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7a673e]"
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
                className="mt-3 w-full accent-[#323b55]"
              />
            </div>

            {/* Reset MySQL Draw History */}
            <div className="px-6 py-5">
              <div className="text-sm font-bold text-[#1f2433]">
                รีเซ็ตประวัติการจับรางวัลทั้งหมด (MySQL)
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#5c5c6b]">
                ล้างประวัติผู้โชคดีในตาราง{" "}
                <code className="rounded bg-[#f4f6fb] px-1 py-0.5 font-mono text-[11px] text-[#323b55]">
                  lucky_draws
                </code>{" "}
                และคืนสิทธิ์ผู้ไม่อยู่ในงานทั้งหมด
                (รายการของรางวัลและรายชื่อพนักงานยังคงอยู่)
              </p>

              {!confirmReset ? (
                <button
                  type="button"
                  disabled={isResettingDraws}
                  onClick={() => setConfirmReset(true)}
                  className="mt-3.5 inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-red-200 bg-white px-4 text-xs font-bold text-red-600 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>รีเซ็ตประวัติการสุ่มทั้งหมด</span>
                </button>
              ) : (
                <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={isResettingDraws}
                    aria-busy={isResettingDraws}
                    onClick={() => {
                      void resetAllDraws();
                      setConfirmReset(false);
                    }}
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-red-600 px-4 text-xs font-bold text-white transition enabled:hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 disabled:opacity-50"
                  >
                    {isResettingDraws && (
                      <Loader2
                        aria-hidden="true"
                        className="h-3.5 w-3.5 animate-spin"
                      />
                    )}
                    <span>ยืนยันล้างประวัติในฐานข้อมูล</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-[#cbd2e1] bg-white px-4 text-xs font-semibold text-[#525a6e] transition hover:bg-[#f0f3fa]"
                  >
                    ยกเลิก
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {isAddModalOpen && (
        <AddParticipantsModal onClose={() => setIsAddModalOpen(false)} />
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
