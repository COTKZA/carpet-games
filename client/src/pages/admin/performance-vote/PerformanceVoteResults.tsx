import CategoryResults from "@/components/admin/performance-vote/CategoryResults";
import ConfirmDangerModal from "@/components/admin/performance-vote/ConfirmDangerModal";
import PerformanceVoteQrModal from "@/components/admin/performance-vote/PerformanceVoteQrModal";
import PerformanceVoteResultsModal from "@/components/admin/performance-vote/PerformanceVoteResultsModal";
import VoteOpenButton from "@/components/admin/performance-vote/VoteOpenButton";
import { useFullscreen } from "@/hooks/useFullscreen";
import {
  usePerformanceResults,
  usePerformanceResultsRealtimeSync,
  useResetPerformanceVotes,
} from "@/services/admin/performance-vote.service";
import { AnimatePresence, motion } from "framer-motion";
import {
  Maximize2,
  Minimize2,
  QrCode,
  Radio,
  RotateCcw,
  Trophy,
  Users,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";

const SECONDARY_BUTTON =
  "inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-[#d6dce8] bg-white px-4 text-sm font-bold text-[#323b55] transition hover:bg-[#f4f6fb]";

const PerformanceVoteResults = () => {
  const { isConnected } = usePerformanceResultsRealtimeSync();
  const { data, isError, refetch } = usePerformanceResults();
  const resetVotesMutation = useResetPerformanceVotes();
  const { isFullscreen, toggleFullscreen } = useFullscreen();
  const [isQrOpen, setIsQrOpen] = useState(false);
  const [isResetOpen, setIsResetOpen] = useState(false);

  // ประกาศผลได้เฉพาะตอนปิดโหวตและมีคะแนนแล้ว ถ้าเปิดโหวตใหม่ให้ modal ปิดเอง
  const canAnnounce = data?.isOpen === false && data.totalVoters > 0;
  const [isResultsModalOpen, setIsResultsModalOpen] = useState(false);
  if (isResultsModalOpen && !canAnnounce) setIsResultsModalOpen(false);

  const voterCount = (data?.totalVoters ?? 0).toLocaleString("th-TH");

  return (
    // เต็มจอแล้วบังเมนู admin ไว้ เพื่อฉายขึ้นจอใหญ่
    // layoutScroll ให้ animation อันดับคิดตำแหน่งถูกเมื่อเลื่อนหน้าในโหมดเต็มจอ
    <motion.div
      layoutScroll
      className={`space-y-6 ${
        isFullscreen
          ? "fixed inset-0 z-40 overflow-y-auto bg-[#f3f4f8] p-6 lg:p-10"
          : ""
      }`}
    >
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1f1f24] lg:text-3xl">
            ผลโหวตการแสดง
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm font-semibold text-[#525a6e]">
            <span className="inline-flex items-center gap-1.5">
              <Users aria-hidden="true" className="h-4 w-4" />
              โหวตแล้ว {voterCount} เครื่อง
            </span>
            <span className={data?.isOpen ? "text-emerald-700" : ""}>
              {data?.isOpen ? "กำลังเปิดโหวต" : "ปิดโหวตอยู่"}
            </span>
            <span
              role="status"
              className={`inline-flex items-center gap-1.5 ${
                isConnected ? "" : "text-amber-800"
              }`}
            >
              <Radio aria-hidden="true" className="h-4 w-4" />
              {isConnected ? "อัปเดตเรียลไทม์" : "กำลังเชื่อมต่อ..."}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <VoteOpenButton results={data} />
          {canAnnounce && (
            <button
              type="button"
              onClick={() => setIsResultsModalOpen(true)}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-[#f0c040] px-4 text-sm font-bold text-[#1f2433] transition hover:bg-[#e5b32f]"
            >
              <Trophy aria-hidden="true" className="h-4 w-4" />
              <span>ประกาศผล</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsQrOpen(true)}
            className={SECONDARY_BUTTON}
          >
            <QrCode aria-hidden="true" className="h-4 w-4" />
            <span>QR Code</span>
          </button>
          <button
            type="button"
            onClick={() => void toggleFullscreen()}
            className={SECONDARY_BUTTON}
          >
            {isFullscreen ? (
              <Minimize2 aria-hidden="true" className="h-4 w-4" />
            ) : (
              <Maximize2 aria-hidden="true" className="h-4 w-4" />
            )}
            <span>{isFullscreen ? "ออกจากเต็มจอ" : "เต็มจอ"}</span>
          </button>
          {!isFullscreen && (
            <>
              <Link
                to="/admin/performance-vote/manage"
                className={SECONDARY_BUTTON}
              >
                จัดการทีม
              </Link>
              <button
                type="button"
                disabled={!data?.totalVoters}
                onClick={() => setIsResetOpen(true)}
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-red-200 bg-white px-4 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RotateCcw aria-hidden="true" className="h-4 w-4" />
                <span>ล้างคะแนน</span>
              </button>
            </>
          )}
        </div>
      </div>

      {!data ? (
        <div className="rounded-2xl border border-[#e3e7f1] bg-white p-12 text-center text-sm font-semibold text-[#525a6e]">
          {isError ? (
            <>
              <p>โหลดผลโหวตไม่สำเร็จ</p>
              <button
                type="button"
                onClick={() => void refetch()}
                className="mt-2 cursor-pointer font-bold text-[#323b55] underline"
              >
                ลองใหม่
              </button>
            </>
          ) : (
            <p>กำลังโหลดผลโหวต...</p>
          )}
        </div>
      ) : data.teams.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#cfd6e6] bg-white p-12 text-center">
          <p className="text-base font-bold text-[#1f2433]">ยังไม่มีทีม</p>
          <Link
            to="/admin/performance-vote/manage"
            className="mt-2 inline-block text-sm font-bold text-[#323b55] underline"
          >
            ไปเพิ่มทีมการแสดง
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <CategoryResults
            title="สวยงาม"
            votesKey="beautyVotes"
            teams={data.teams}
            totalVoters={data.totalVoters}
          />
          <CategoryResults
            title="สร้างสรรค์"
            votesKey="creativeVotes"
            teams={data.teams}
            totalVoters={data.totalVoters}
          />
        </div>
      )}

      <AnimatePresence>
        {isResultsModalOpen && canAnnounce && (
          <PerformanceVoteResultsModal
            key="performance-vote-results"
            results={data}
            onClose={() => setIsResultsModalOpen(false)}
          />
        )}
      </AnimatePresence>

      {isQrOpen && (
        <PerformanceVoteQrModal onClose={() => setIsQrOpen(false)} />
      )}

      {isResetOpen && (
        <ConfirmDangerModal
          title="ล้างคะแนนโหวตการแสดงทั้งหมด"
          confirmLabel="ล้างคะแนน"
          isPending={resetVotesMutation.isPending}
          onClose={() => setIsResetOpen(false)}
          onConfirm={() =>
            resetVotesMutation.mutate(undefined, {
              onSuccess: () => setIsResetOpen(false),
            })
          }
        >
          คะแนนจาก {voterCount} เครื่องจะถูกลบและกู้คืนไม่ได้ ทุกเครื่องจะโหวตใหม่ได้
          ส่วนทีมและรูปยังอยู่ครบ
        </ConfirmDangerModal>
      )}
    </motion.div>
  );
};

export default PerformanceVoteResults;
