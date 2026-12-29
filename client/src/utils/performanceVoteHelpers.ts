import type { PerformanceTeamResult } from "@/types/performance-vote";

export type PerformanceVotesKey = "beautyVotes" | "creativeVotes";

export interface RankedPerformanceTeam {
  team: PerformanceTeamResult;
  votes: number;
  percent: number;
  rank: number;
}

/** เรียงทีมจากคะแนนมากไปน้อย คะแนนเท่ากันได้อันดับเดียวกันและเรียงตามหมายเลขทีม */
export function rankPerformanceTeams(
  teams: PerformanceTeamResult[],
  votesKey: PerformanceVotesKey,
  totalVoters: number,
): RankedPerformanceTeam[] {
  const sorted = [...teams].sort(
    (a, b) => b[votesKey] - a[votesKey] || a.teamNo - b.teamNo,
  );

  return sorted.map((team) => {
    const votes = team[votesKey];
    return {
      team,
      votes,
      percent: totalVoters > 0 ? (votes / totalVoters) * 100 : 0,
      rank: sorted.findIndex((item) => item[votesKey] === votes) + 1,
    };
  });
}
