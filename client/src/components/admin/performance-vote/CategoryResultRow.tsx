import AnimatedNumber from "@/components/admin/vote/AnimatedNumber";
import PerformanceTeamImage from "@/components/common/PerformanceTeamImage";
import { useIsRising } from "@/hooks/useIsRising";
import type { PerformanceTeam } from "@/types/performance-vote";
import { Crown } from "lucide-react";
import { motion } from "framer-motion";

interface CategoryResultRowProps {
  team: PerformanceTeam;
  votes: number;
  percent: number;
  /** คะแนนเท่ากันได้อันดับเดียวกัน */
  rank: number;
  /** ตำแหน่งในรายการ เริ่มจาก 0 */
  index: number;
}

const CategoryResultRow = ({
  team,
  votes,
  percent,
  rank,
  index,
}: CategoryResultRowProps) => {
  const { isRising, clearRising } = useIsRising(index);
  const isLeading = rank === 1 && votes > 0;

  return (
    <motion.li
      layout="position"
      transition={{ type: "spring", stiffness: 220, damping: 28 }}
      onLayoutAnimationComplete={clearRising}
      className={`relative flex items-center gap-4 bg-white ${
        isRising ? "z-10" : ""
      }`}
    >
      <span className="w-8 shrink-0 text-center font-['Fredoka','Anuphan',system-ui,sans-serif] text-2xl font-bold text-[#1f2433] tabular-nums">
        <span className="sr-only">อันดับ </span>
        {rank}
      </span>
      <PerformanceTeamImage
        team={team}
        className={`h-16 w-16 shrink-0 rounded-xl text-2xl ${
          isLeading ? "ring-3 ring-[#c89620]" : ""
        }`}
      />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          <p className="flex items-center gap-2 text-base font-bold text-[#1f2433]">
            ทีมที่ {team.teamNo}
            {isLeading && (
              <span className="inline-flex items-center gap-1 text-sm text-[#7a5a0c]">
                <Crown aria-hidden="true" className="h-4 w-4" />
                นำอยู่
              </span>
            )}
          </p>
          <p className="text-sm font-semibold text-[#525a6e] tabular-nums">
            <span className="text-2xl font-bold text-[#1f2433]">
              <AnimatedNumber value={votes} />
            </span>{" "}
            คะแนน ({percent.toFixed(1)}%)
          </p>
        </div>
        <div className="mt-1.5 h-4 overflow-hidden rounded-full bg-[#e6eaf3]">
          <div
            className={`h-full rounded-full transition-[width] duration-500 ease-out motion-reduce:transition-none ${
              isLeading ? "bg-[#c89620]" : "bg-[#52608a]"
            }`}
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
    </motion.li>
  );
};

export default CategoryResultRow;
