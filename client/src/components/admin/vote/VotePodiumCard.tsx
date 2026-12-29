import AnimatedNumber from "@/components/admin/vote/AnimatedNumber";
import { useIsRising } from "@/hooks/useIsRising";
import { resolveVoteImageUrl } from "@/services/admin/vote.service";
import type { VoteCandidateResult } from "@/types/vote";
import { motion } from "framer-motion";
import type { Ref } from "react";

const MEDAL_STYLES = [
  {
    card: "border-amber-300 bg-linear-to-b from-amber-50 to-white ring-1 ring-amber-200",
    badge: "bg-amber-500 text-white",
  },
  {
    card: "border-slate-300 bg-linear-to-b from-slate-50 to-white",
    badge: "bg-slate-600 text-white",
  },
  {
    card: "border-orange-200 bg-linear-to-b from-orange-50 to-white",
    badge: "bg-orange-600 text-white",
  },
];

interface VotePodiumCardProps {
  candidate: VoteCandidateResult;
  /** ตำแหน่งในแถว 0 ถึง 2 */
  index: number;
  /** AnimatePresence ใช้วัดตำแหน่งการ์ดที่หลุดจาก 3 อันดับแรก */
  ref?: Ref<HTMLDivElement>;
}

const VotePodiumCard = ({ candidate, index, ref }: VotePodiumCardProps) => {
  const { isRising, clearRising } = useIsRising(index);
  const medal = MEDAL_STYLES[index];

  return (
    <motion.div
      ref={ref}
      layout="position"
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.92 }}
      transition={{
        duration: 0.3,
        ease: "easeOut",
        layout: { type: "spring", stiffness: 220, damping: 28 },
      }}
      onLayoutAnimationComplete={clearRising}
      className={`relative flex items-center gap-4 rounded-2xl border p-4 ${
        isRising ? "z-10 shadow-lg" : "shadow-xs"
      } ${medal.card}`}
    >
      <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[#1e2436] shadow-sm">
        <img
          src={resolveVoteImageUrl(candidate.imageUrl)}
          alt={`หมายเลข ${candidate.orderNo}`}
          className="h-full w-full object-cover"
        />
        <span
          className={`absolute top-1.5 left-1.5 rounded-md px-2 py-0.5 text-[11px] font-bold shadow ${medal.badge}`}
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
            <AnimatedNumber value={candidate.voteCount} />
          </span>
          <span className="text-xs font-bold text-[#525a6e] tabular-nums">
            โหวต ({candidate.percentage}%)
          </span>
        </div>
      </div>
    </motion.div>
  );
};

export default VotePodiumCard;
