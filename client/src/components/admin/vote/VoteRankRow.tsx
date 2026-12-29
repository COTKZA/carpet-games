import AnimatedNumber from "@/components/admin/vote/AnimatedNumber";
import { useIsRising } from "@/hooks/useIsRising";
import { resolveVoteImageUrl } from "@/services/admin/vote.service";
import type { VoteCandidateResult } from "@/types/vote";
import { motion } from "framer-motion";

const BAR_COLORS = [
  "bg-linear-to-r from-[#d4a017] to-[#f0c040]",
  "bg-linear-to-r from-[#323b55] to-[#52608a]",
  "bg-linear-to-r from-[#0f766e] to-[#14b8a6]",
  "bg-linear-to-r from-[#1368ce] to-[#3b82f6]",
  "bg-linear-to-r from-[#7c3aed] to-[#a78bfa]",
  "bg-linear-to-r from-[#be123c] to-[#f43f5e]",
];

interface VoteRankRowProps {
  candidate: VoteCandidateResult;
  /** ตำแหน่งในรายการ เริ่มจาก 0 */
  index: number;
}

const VoteRankRow = ({ candidate, index }: VoteRankRowProps) => {
  const { isRising, clearRising } = useIsRising(index);
  // สีผูกกับหมายเลข ไม่ใช่อันดับ สีจึงไม่เปลี่ยนเมื่อสลับที่
  const barColor = BAR_COLORS[(candidate.orderNo - 1) % BAR_COLORS.length];

  return (
    <motion.div
      layout="position"
      transition={{ type: "spring", stiffness: 220, damping: 28 }}
      onLayoutAnimationComplete={clearRising}
      className={`relative rounded-xl border border-[#edf0f7] bg-[#fafbfe] p-3.5 transition-shadow duration-300 ${
        isRising ? "z-10 shadow-lg" : ""
      }`}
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
                <AnimatedNumber value={candidate.voteCount} />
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
              transition={{ duration: 0.6, ease: "easeOut" }}
              className={`h-full rounded-full ${barColor}`}
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default VoteRankRow;
