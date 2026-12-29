import CategoryResultRow from "@/components/admin/performance-vote/CategoryResultRow";
import type { PerformanceTeamResult } from "@/types/performance-vote";
import {
  rankPerformanceTeams,
  type PerformanceVotesKey,
} from "@/utils/performanceVoteHelpers";
import { LayoutGroup, MotionConfig } from "framer-motion";

interface CategoryResultsProps {
  title: string;
  votesKey: PerformanceVotesKey;
  teams: PerformanceTeamResult[];
  totalVoters: number;
}

/** คะแนนของหัวข้อเดียว เรียงจากคะแนนมากไปน้อย คะแนนเท่ากันเรียงตามหมายเลขทีม */
const CategoryResults = ({
  title,
  votesKey,
  teams,
  totalVoters,
}: CategoryResultsProps) => {
  const ranking = rankPerformanceTeams(teams, votesKey, totalVoters);

  return (
    <section
      aria-label={`ผลโหวตหัวข้อ${title}`}
      className="rounded-2xl border border-[#e3e7f1] bg-white p-5"
    >
      <h2 className="text-xl font-bold text-[#1f2433]">{title}</h2>
      <MotionConfig reducedMotion="user">
        <LayoutGroup>
          <ol className="isolate mt-4 space-y-4">
            {ranking.map((item, index) => (
              <CategoryResultRow key={item.team.id} {...item} index={index} />
            ))}
          </ol>
        </LayoutGroup>
      </MotionConfig>
    </section>
  );
};

export default CategoryResults;
