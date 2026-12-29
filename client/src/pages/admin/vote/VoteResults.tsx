import { useFullscreen } from "@/hooks/useFullscreen";
import {
  resolveVoteImageUrl,
  useAdminVoteRealtimeSync,
  useAdminVoteResults,
  useResetVotes,
  useUpdateVoteSettings,
} from "@/services/admin/vote.service";
import { AnimatePresence, motion } from "framer-motion";
import {
  Clock,
  Crown,
  ImagePlus,
  Lock,
  Maximize2,
  Minimize2,
  Power,
  Radio,
  RotateCcw,
  Trophy,
  Users,
  Vote as VoteIcon,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router";

const BAR_COLORS = [
  "bg-gradient-to-r from-[#d4a017] to-[#f0c040]",
  "bg-gradient-to-r from-[#323b55] to-[#52608a]",
  "bg-gradient-to-r from-[#0f766e] to-[#14b8a6]",
  "bg-gradient-to-r from-[#1368ce] to-[#3b82f6]",
  "bg-gradient-to-r from-[#7c3aed] to-[#a78bfa]",
  "bg-gradient-to-r from-[#be123c] to-[#f43f5e]",
];

function formatThaiTime(isoString: string): string {
  try {
    return new Date(isoString).toLocaleTimeString("th-TH", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  } catch {
    return "-";
  }
}

const VoteResults = () => {
  const { isConnected } = useAdminVoteRealtimeSync();
  const { data, isLoading } = useAdminVoteResults();
  const updateSettingsMutation = useUpdateVoteSettings();
  const resetVotesMutation = useResetVotes();
  const { isFullscreen, toggleFullscreen } = useFullscreen();

  const [isResetModalOpen, setIsResetModalOpen] = useState(false);

  const settings = data?.settings;
  const candidates = data?.candidates ?? [];
  const recentVotes = data?.recentVotes ?? [];
  const totalVotes = data?.totalVotes ?? 0;
  const totalCandidates = data?.totalCandidates ?? 0;
  const isOpen = settings?.isOpen ?? false;

  const leader =
    candidates.length > 0 && candidates[0].voteCount > 0 ? candidates[0] : null;
  const topThree = candidates.slice(0, 3);
  // คะแนนเท่ากันได้อันดับ 1 ร่วมกัน (rank คำนวณจาก server)
  const winners = candidates.filter((c) => c.rank === 1 && c.voteCount > 0);

  // แสดง popup อันดับ 1 เฉพาะตอนสถานะเปลี่ยนจากเปิดเป็นปิดโหวต ไม่แสดงซ้ำเมื่อรีเฟรชหน้า
  const [isWinnerModalOpen, setIsWinnerModalOpen] = useState(false);
  const [prevIsOpen, setPrevIsOpen] = useState(settings?.isOpen);
  if (settings && settings.isOpen !== prevIsOpen) {
    setPrevIsOpen(settings.isOpen);
    setIsWinnerModalOpen(prevIsOpen === true && !settings.isOpen);
  }
  const showWinnerModal = isWinnerModalOpen && winners.length > 0;

  useEffect(() => {
    if (!showWinnerModal) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsWinnerModalOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showWinnerModal]);

  const handleToggleOpen = () => {
    updateSettingsMutation.mutate({ isOpen: !isOpen });
  };

  const handleConfirmReset = () => {
    resetVotesMutation.mutate(undefined, {
      onSuccess: () => setIsResetModalOpen(false),
    });
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-[#1f1f24] sm:text-[26px]">
              ผลโหวตแบบเรียลไทม์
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
            {settings?.title || "กิจกรรมโหวตขวัญใจ"} — คะแนนอัปเดตทันทีเมื่อพนักงานกดโหวต
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={updateSettingsMutation.isPending}
            onClick={handleToggleOpen}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-white shadow-sm transition active:scale-[0.99] disabled:opacity-60 ${
              isOpen
                ? "bg-amber-600 hover:bg-amber-700"
                : "bg-emerald-600 hover:bg-emerald-700"
            }`}
          >
            <Power aria-hidden="true" className="h-4 w-4" />
            <span>{isOpen ? "ปิดรับโหวต" : "เปิดรับโหวต"}</span>
          </button>

          <Link
            to="/admin/vote/manage"
            className="inline-flex items-center gap-2 rounded-xl border border-[#d6dce8] bg-white px-4 py-2.5 text-sm font-bold text-[#323b55] shadow-xs transition hover:bg-[#f4f6fb]"
          >
            <ImagePlus aria-hidden="true" className="h-4 w-4" />
            <span>จัดการรูปภาพ</span>
          </Link>

          <button
            type="button"
            onClick={() => void toggleFullscreen()}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#d6dce8] bg-white px-3.5 py-2.5 text-sm font-bold text-[#323b55] shadow-xs transition hover:bg-[#f4f6fb]"
            title={isFullscreen ? "ออกจากเต็มจอ" : "แสดงผลเต็มจอ"}
          >
            {isFullscreen ? (
              <Minimize2 aria-hidden="true" className="h-4 w-4" />
            ) : (
              <Maximize2 aria-hidden="true" className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">
              {isFullscreen ? "ออกเต็มจอ" : "เต็มจอ"}
            </span>
          </button>

          <button
            type="button"
            disabled={totalVotes === 0}
            onClick={() => setIsResetModalOpen(true)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-red-200 bg-white px-3.5 py-2.5 text-sm font-bold text-red-600 shadow-xs transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw aria-hidden="true" className="h-4 w-4" />
            <span>รีเซ็ตผลโหวต</span>
          </button>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <section
        aria-label="สรุปผลโหวต"
        className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div className="rounded-2xl bg-[#323b55] p-5 text-white shadow-[0_8px_20px_rgba(50,59,85,0.22)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white/75 uppercase">
              คะแนนโหวตรวม
            </span>
            <VoteIcon aria-hidden="true" className="h-5 w-5 text-[#d4c5a3]" />
          </div>
          <p className="mt-2 font-['Fredoka','Anuphan',system-ui,sans-serif] text-3xl font-bold tabular-nums">
            {totalVotes.toLocaleString("th-TH")}
          </p>
          <p className="mt-1 text-xs text-white/70">จำนวนผู้มาใช้สิทธิ์ทั้งหมด</p>
        </div>

        <div className="rounded-2xl border border-[#e3e7f1] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#667085] uppercase">
              ผู้เข้าโหวตทั้งหมด
            </span>
            <Users aria-hidden="true" className="h-5 w-5 text-[#323b55]" />
          </div>
          <p className="mt-2 font-['Fredoka','Anuphan',system-ui,sans-serif] text-3xl font-bold text-[#1f2433] tabular-nums">
            {totalCandidates}
          </p>
          <p className="mt-1 text-xs text-[#667085]">รูปภาพที่พร้อมให้โหวต</p>
        </div>

        <div className="rounded-2xl border border-[#e3e7f1] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#667085] uppercase">
              สถานะระบบโหวต
            </span>
            {isOpen ? (
              <Radio
                aria-hidden="true"
                className="h-5 w-5 animate-pulse text-emerald-500"
              />
            ) : (
              <Lock aria-hidden="true" className="h-5 w-5 text-amber-500" />
            )}
          </div>
          <p
            className={`mt-2 text-2xl font-bold ${
              isOpen ? "text-emerald-600" : "text-amber-600"
            }`}
          >
            {isOpen ? "เปิดรับโหวตอยู่" : "ปิดรับโหวต"}
          </p>
          <p className="mt-1 text-xs text-[#667085]">
            {isOpen
              ? "พนักงานสามารถกดโหวตที่ /vote ได้ทันที"
              : "กดปุ่มเปิดรับโหวตเพื่อให้พนักงานโหวต"}
          </p>
        </div>

        <div className="rounded-2xl border border-[#d4c5a3]/60 bg-gradient-to-br from-[#fffdf7] to-[#f8f3e6] p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#8b7346] uppercase">
              ผู้นำอันดับ 1
            </span>
            <Crown aria-hidden="true" className="h-5 w-5 text-[#c89620]" />
          </div>
          <div className="mt-2 flex items-center gap-3">
            {leader && (
              <img
                src={resolveVoteImageUrl(leader.imageUrl)}
                alt={`หมายเลข ${leader.orderNo}`}
                className="h-10 w-10 shrink-0 rounded-lg object-cover shadow-xs"
              />
            )}
            <div className="min-w-0">
              <p className="truncate text-xl font-bold text-[#1f2433]">
                {leader ? `หมายเลข ${leader.orderNo}` : "ยังไม่มีคะแนน"}
              </p>
              <p className="text-xs font-semibold text-[#8b7346] tabular-nums">
                {leader
                  ? `${leader.voteCount.toLocaleString("th-TH")} โหวต (${leader.percentage}%)`
                  : "รอผลโหวตแรกเข้ามา"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {isLoading ? (
        <div className="rounded-2xl border border-[#e3e7f1] bg-white p-12 text-center text-sm font-semibold text-[#525a6e]">
          กำลังโหลดผลโหวตแบบเรียลไทม์...
        </div>
      ) : candidates.length === 0 ? (
        <div className="rounded-2xl border border-[#e3e7f1] bg-white p-12 text-center">
          <Trophy
            aria-hidden="true"
            className="mx-auto h-10 w-10 text-[#98a2b3]"
          />
          <p className="mt-3 text-base font-bold text-[#1f2433]">
            ยังไม่มีรูปผู้เข้าโหวตในระบบ
          </p>
          <p className="mt-1 text-sm text-[#667085]">
            เริ่มต้นด้วยการอัปโหลดรูปภาพผู้เข้าโหวตก่อนเปิดรับโหวต
          </p>
          <Link
            to="/admin/vote/manage"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#323b55] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#272f45]"
          >
            <ImagePlus aria-hidden="true" className="h-4 w-4" />
            <span>ไปหน้าจัดการรูปภาพ</span>
          </Link>
        </div>
      ) : (
        <>
          {/* Top 3 Podium */}
          {topThree.length > 0 && (
            <section
              aria-label="อันดับสูงสุด 3 อันดับแรก"
              className="grid grid-cols-1 gap-4 md:grid-cols-3"
            >
              {topThree.map((candidate, idx) => {
                const medalStyles =
                  idx === 0
                    ? "border-amber-300 bg-gradient-to-b from-amber-50/90 to-white ring-1 ring-amber-200"
                    : idx === 1
                      ? "border-slate-300 bg-gradient-to-b from-slate-50 to-white"
                      : "border-orange-200 bg-gradient-to-b from-orange-50/70 to-white";
                const badgeStyles =
                  idx === 0
                    ? "bg-amber-500 text-white"
                    : idx === 1
                      ? "bg-slate-600 text-white"
                      : "bg-orange-600 text-white";

                return (
                  <motion.div
                    layout
                    key={candidate.id}
                    transition={{ type: "spring", stiffness: 320, damping: 28 }}
                    className={`flex items-center gap-4 rounded-2xl border p-4 shadow-xs ${medalStyles}`}
                  >
                    <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[#1e2436] shadow-sm">
                      <img
                        src={resolveVoteImageUrl(candidate.imageUrl)}
                        alt={`หมายเลข ${candidate.orderNo}`}
                        className="h-full w-full object-cover"
                      />
                      <span
                        className={`absolute top-1.5 left-1.5 rounded-md px-2 py-0.5 text-[11px] font-bold shadow ${badgeStyles}`}
                      >
                        อันดับ {candidate.rank}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-lg font-bold text-[#1f2433]">
                        หมายเลข {candidate.orderNo}
                      </p>
                      <div className="mt-2 flex items-baseline gap-2">
                        <span className="font-['Fredoka','Anuphan',system-ui,sans-serif] text-2xl font-bold text-[#1f2433] tabular-nums">
                          {candidate.voteCount.toLocaleString("th-TH")}
                        </span>
                        <span className="text-xs font-bold text-[#525a6e] tabular-nums">
                          โหวต ({candidate.percentage}%)
                        </span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </section>
          )}

          {/* Main Live Leaderboard + Recent Feed */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            {/* Ranked Bar Chart */}
            <section
              aria-label="ตารางคะแนนโหวตทั้งหมด"
              className="rounded-2xl border border-[#e3e7f1] bg-white p-5 shadow-xs xl:col-span-2"
            >
              <div className="mb-4 flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-[#1f2433]">
                    อันดับคะแนนโหวตทั้งหมด
                  </h2>
                  <p className="text-xs text-[#667085]">
                    เรียงตามคะแนนจากมากไปน้อยแบบเรียลไทม์
                  </p>
                </div>
                {data?.updatedAt && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#667085] tabular-nums">
                    <Clock aria-hidden="true" className="h-3.5 w-3.5" />
                    อัปเดต {formatThaiTime(data.updatedAt)}
                  </span>
                )}
              </div>

              <div className="space-y-3.5">
                {candidates.map((candidate, index) => {
                  const barColor = BAR_COLORS[index % BAR_COLORS.length];
                  return (
                    <motion.div
                      layout
                      key={candidate.id}
                      transition={{ type: "spring", stiffness: 300, damping: 28 }}
                      className="rounded-xl border border-[#edf0f7] bg-[#fafbfe] p-3.5"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#323b55] font-['Fredoka','Anuphan',system-ui,sans-serif] text-sm font-bold text-white tabular-nums">
                          {candidate.rank}
                        </div>

                        <img
                          src={resolveVoteImageUrl(candidate.imageUrl)}
                          alt={`หมายเลข ${candidate.orderNo}`}
                          className="h-14 w-14 shrink-0 rounded-xl object-cover shadow-xs"
                        />

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <p className="truncate text-sm font-bold text-[#1f2433] sm:text-base">
                              หมายเลข {candidate.orderNo}
                            </p>

                            <div className="flex items-baseline gap-1.5 tabular-nums">
                              <span className="font-['Fredoka','Anuphan',system-ui,sans-serif] text-xl font-bold text-[#1f2433]">
                                {candidate.voteCount.toLocaleString("th-TH")}
                              </span>
                              <span className="text-xs font-semibold text-[#525a6e]">
                                โหวต ({candidate.percentage}%)
                              </span>
                            </div>
                          </div>

                          <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-[#e6eaf3]">
                            <motion.div
                              initial={false}
                              animate={{
                                width: `${Math.max(candidate.percentage, candidate.voteCount > 0 ? 3 : 0)}%`,
                              }}
                              transition={{ duration: 0.45, ease: "easeOut" }}
                              className={`h-full rounded-full ${barColor}`}
                            />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </section>

            {/* Recent Votes Live Feed */}
            <section
              aria-label="ความเคลื่อนไหวการโหวตล่าสุด"
              className="rounded-2xl border border-[#e3e7f1] bg-white p-5 shadow-xs"
            >
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-[#1f2433]">
                    การโหวตล่าสุด
                  </h2>
                  <p className="text-xs text-[#667085]">
                    แสดง 20 รายการล่าสุดแบบเรียลไทม์
                  </p>
                </div>
                <span className="rounded-full bg-[#eef2fb] px-2.5 py-0.5 text-xs font-bold text-[#323b55] tabular-nums">
                  {recentVotes.length}
                </span>
              </div>

              {recentVotes.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#dce1ee] p-8 text-center text-xs font-medium text-[#667085]">
                  ยังไม่มีรายการโหวตเข้ามา
                </div>
              ) : (
                <ul className="max-h-[540px] space-y-2.5 overflow-y-auto pr-1">
                  {recentVotes.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center gap-3 rounded-xl border border-[#edf0f7] bg-[#fafbfe] px-3.5 py-2.5"
                    >
                      <img
                        src={resolveVoteImageUrl(item.candidateImageUrl)}
                        alt={`หมายเลข ${item.candidateOrderNo}`}
                        className="h-10 w-10 shrink-0 rounded-lg object-cover shadow-xs"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="truncate text-sm font-bold text-[#1f2433]">
                            {item.userName}
                          </p>
                          <span className="shrink-0 text-[11px] font-semibold text-[#667085] tabular-nums">
                            {formatThaiTime(item.votedAt)}
                          </span>
                        </div>
                        <p className="truncate text-[11px] text-[#667085]">
                          {item.employeeId} • {item.department}
                        </p>
                        <p className="mt-0.5 text-xs font-semibold text-emerald-700">
                          โหวตให้ หมายเลข {item.candidateOrderNo}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}

      {/* Reset Confirmation Modal */}
      {isResetModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-vote-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e8ebf4] px-5 py-4">
              <h2
                id="reset-vote-title"
                className="text-base font-bold text-red-700"
              >
                ยืนยันการรีเซ็ตผลโหวตทั้งหมด
              </h2>
              <button
                type="button"
                onClick={() => setIsResetModalOpen(false)}
                disabled={resetVotesMutation.isPending}
                aria-label="ปิดหน้าต่าง"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#667085] transition hover:bg-[#f0f3fa]"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5">
              <p className="text-sm text-[#475375]">
                คะแนนโหวตทั้งหมดจำนวน{" "}
                <span className="font-bold text-[#1f2433]">
                  {totalVotes.toLocaleString("th-TH")} คะแนน
                </span>{" "}
                จะถูกล้างออกเป็น 0 และพนักงานทุกคนจะสามารถกลับมาโหวตใหม่ได้ (รูปภาพผู้เข้าโหวตทั้งหมดจะยังคงอยู่ครบ)
              </p>

              <div className="mt-5 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsResetModalOpen(false)}
                  disabled={resetVotesMutation.isPending}
                  className="cursor-pointer rounded-xl border border-[#d6dce8] px-4 py-2 text-sm font-bold text-[#475375] hover:bg-[#f4f6fb]"
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  onClick={handleConfirmReset}
                  disabled={resetVotesMutation.isPending}
                  className="cursor-pointer rounded-xl bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-60"
                >
                  {resetVotesMutation.isPending
                    ? "กำลังรีเซ็ต..."
                    : "ยืนยันรีเซ็ตผลโหวต"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Winner Popup: แสดงเฉพาะอันดับ 1 เมื่อปิดโหวต */}
      <AnimatePresence>
        {showWinnerModal && (
          <motion.div
            key="vote-winner"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="vote-winner-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#141726]/85 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{
                opacity: 0,
                y: 12,
                scale: 0.97,
                transition: { duration: 0.18 },
              }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              className={`relative max-h-full w-full overflow-y-auto rounded-3xl border border-amber-300 bg-gradient-to-b from-amber-50 to-white p-6 text-center shadow-2xl sm:p-8 ${
                winners.length > 1 ? "max-w-4xl" : "max-w-xl"
              }`}
            >
              <button
                type="button"
                onClick={() => setIsWinnerModalOpen(false)}
                aria-label="ปิดหน้าต่าง"
                autoFocus
                className="absolute top-4 right-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#667085] transition hover:bg-amber-100"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>

              <Crown
                aria-hidden="true"
                className="mx-auto h-12 w-12 text-[#c89620]"
              />
              <h2
                id="vote-winner-title"
                className="mt-2 text-3xl font-bold text-[#1f2433] sm:text-4xl"
              >
                {winners.length > 1 ? "อันดับ 1 ร่วมกัน" : "อันดับ 1"}
              </h2>
              <p className="mt-1 text-sm font-semibold text-[#8b7346]">
                {settings?.title || "กิจกรรมโหวตขวัญใจ"}
              </p>

              <div className="mt-6 flex flex-wrap items-start justify-center gap-6">
                {winners.map((winner) => (
                  <div key={winner.id} className="min-w-0">
                    <img
                      src={resolveVoteImageUrl(winner.imageUrl)}
                      alt={`หมายเลข ${winner.orderNo}`}
                      className={`mx-auto max-w-full rounded-2xl object-contain shadow-lg ring-4 ring-amber-300 ${
                        winners.length > 1 ? "max-h-[36vh]" : "max-h-[48vh]"
                      }`}
                    />
                    <p className="mt-5 text-2xl font-bold text-[#1f2433] sm:text-3xl">
                      หมายเลข {winner.orderNo}
                    </p>
                    <p className="mt-1 text-lg font-bold text-[#8b7346] tabular-nums">
                      {winner.voteCount.toLocaleString("th-TH")} โหวต (
                      {winner.percentage}%)
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default VoteResults;
