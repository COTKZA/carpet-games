import CategoryResultRow from "@/components/admin/performance-vote/CategoryResultRow";
import type { PerformanceTeamResult } from "@/types/performance-vote";
import { LayoutGroup, MotionConfig } from "framer-motion";

interface CategoryResultsProps {
  title: string;
  votesKey: "beautyVotes" | "creativeVotes";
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
  const rankedTeams = [...teams].sort(
    (a, b) => b[votesKey] - a[votesKey] || a.teamNo - b.teamNo,
  );

  return (
    <section
      aria-label={`ผลโหวตหัวข้อ${title}`}
      className="rounded-2xl border border-[#e3e7f1] bg-white p-5"
    >
      <h2 className="text-xl font-bold text-[#1f2433]">{title}</h2>
      <MotionConfig reducedMotion="user">
        <LayoutGroup>
          <ol className="isolate mt-4 space-y-4">
            {rankedTeams.map((team, index) => {
              const votes = team[votesKey];

              return (
                <CategoryResultRow
                  key={team.id}
                  team={team}
                  votes={votes}
                  percent={totalVoters > 0 ? (votes / totalVoters) * 100 : 0}
                  rank={
                    rankedTeams.findIndex((item) => item[votesKey] === votes) +
                    1
                  }
                  index={index}
                />
              );
            })}
          </ol>
        </LayoutGroup>
      </MotionConfig>
    </section>
  );
};

export default CategoryResults;
