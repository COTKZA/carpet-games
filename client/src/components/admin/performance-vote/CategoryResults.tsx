import PerformanceTeamImage from "@/components/common/PerformanceTeamImage";
import type { PerformanceTeamResult } from "@/types/performance-vote";
import { Crown } from "lucide-react";

interface CategoryResultsProps {
  title: string;
  votesKey: "beautyVotes" | "creativeVotes";
  teams: PerformanceTeamResult[];
  totalVoters: number;
}

/** คะแนนของหัวข้อเดียว เรียงตามหมายเลขทีมเสมอ เพื่อไม่ให้แถวสลับที่ระหว่างโหวต */
const CategoryResults = ({
  title,
  votesKey,
  teams,
  totalVoters,
}: CategoryResultsProps) => {
  const topVotes = Math.max(0, ...teams.map((team) => team[votesKey]));

  return (
    <section
      aria-label={`ผลโหวตหัวข้อ${title}`}
      className="rounded-2xl border border-[#e3e7f1] bg-white p-5"
    >
      <h2 className="text-xl font-bold text-[#1f2433]">{title}</h2>
      <ul className="mt-4 space-y-4">
        {teams.map((team) => {
          const votes = team[votesKey];
          const percent = totalVoters > 0 ? (votes / totalVoters) * 100 : 0;
          const isLeading = votes > 0 && votes === topVotes;

          return (
            <li key={team.id} className="flex items-center gap-4">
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
                      {votes.toLocaleString("th-TH")}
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
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default CategoryResults;
