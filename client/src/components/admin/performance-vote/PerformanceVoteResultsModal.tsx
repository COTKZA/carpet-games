import AnimatedNumber from "@/components/admin/vote/AnimatedNumber";
import PerformanceTeamImage from "@/components/common/PerformanceTeamImage";
import ResultsModalShell from "@/components/common/ResultsModalShell";
import RevealScoreBar from "@/components/common/RevealScoreBar";
import WinnerSpotlight, {
  WinnerCrown,
} from "@/components/common/WinnerSpotlight";
import { buildRevealSteps, useRankReveal } from "@/hooks/useRankReveal";
import type { PerformanceResults } from "@/types/performance-vote";
import {
  rankPerformanceTeams,
  type RankedPerformanceTeam,
} from "@/utils/performanceVoteHelpers";
import { motion } from "framer-motion";

interface CategoryRankingProps {
  title: string;
  /** คำนำหน้าชื่อขั้นการประกาศของหัวข้อนี้ */
  revealPrefix: string;
  ranking: RankedPerformanceTeam[];
  isRevealed: (key: string) => boolean;
}

const CategoryRanking = ({
  title,
  revealPrefix,
  ranking,
  isRevealed,
}: CategoryRankingProps) => {
  const isWinnerShown = isRevealed(`${revealPrefix}1`);
  const winners = ranking.filter((item) => item.rank === 1 && item.votes > 0);
  const others = ranking.filter((item) => !winners.includes(item));

  return (
    <section
      aria-label={`ผลโหวตหัวข้อ${title}`}
      className="min-w-0 rounded-2xl border border-amber-200 bg-white p-4"
    >
      <h3 className="text-center text-2xl font-bold text-[#1f2433]">{title}</h3>

      {winners.length > 0 && (
        <div className="mt-2">
          <WinnerSpotlight
            revealKey={`${revealPrefix}1`}
            isRevealed={isWinnerShown}
          >
            {winners.length > 1 && (
              <>
                <WinnerCrown
                  isRevealed={isWinnerShown}
                  className="flex justify-center"
                />
                <p className="text-lg font-bold text-[#7a5a0c]">อันดับ 1 ร่วมกัน</p>
              </>
            )}
            <div className="mt-2 flex flex-wrap items-start justify-center gap-6">
              {winners.map(({ team, votes, percent }) => (
                <div
                  key={team.id}
                  className={
                    winners.length > 1
                      ? ""
                      : "flex items-center gap-5 text-left"
                  }
                >
                  <PerformanceTeamImage
                    team={team}
                    className={`mx-auto shrink-0 rounded-2xl shadow-lg ring-4 ring-amber-300 ${
                      winners.length > 1
                        ? "h-24 w-24 text-4xl"
                        : "h-40 w-40 text-7xl landscape:h-48 landscape:w-48"
                    }`}
                  />
                  <div className={winners.length > 1 ? "mt-2" : ""}>
                    {winners.length === 1 && (
                      <>
                        <WinnerCrown isRevealed={isWinnerShown} />
                        <p className="mt-1 text-xl font-bold text-[#7a5a0c]">
                          อันดับ 1
                        </p>
                      </>
                    )}
                    <p className="text-3xl font-bold text-[#1f2433]">
                      ทีมที่ {team.teamNo}
                    </p>
                    <p className="text-base font-bold text-[#7a5a0c] tabular-nums">
                      <AnimatedNumber value={isWinnerShown ? votes : 0} /> คะแนน
                      ({percent.toFixed(1)}%)
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </WinnerSpotlight>
        </div>
      )}

      {others.length > 0 && (
        <ol className="mt-4 space-y-2">
          {others.map(({ team, votes, percent, rank }) => {
            const revealKey = `${revealPrefix}${rank}`;
            const isShown = isRevealed(revealKey);
            return (
              <motion.li
                key={team.id}
                data-reveal={revealKey}
                aria-hidden={!isShown}
                initial={false}
                animate={
                  isShown
                    ? { opacity: 1, y: 0, scale: 1 }
                    : { opacity: 0, y: 24, scale: 0.94 }
                }
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
                className="flex items-center gap-3"
              >
                <span className="w-8 shrink-0 text-center text-xl font-bold text-[#1f2433] tabular-nums">
                  <span className="sr-only">อันดับ </span>
                  {rank}
                </span>
                <PerformanceTeamImage
                  team={team}
                  className="h-12 w-12 shrink-0 rounded-xl text-xl"
                />
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex flex-wrap items-baseline justify-between gap-x-3">
                    <p className="text-base font-bold text-[#1f2433]">
                      ทีมที่ {team.teamNo}
                    </p>
                    <p className="text-sm font-semibold text-[#525a6e] tabular-nums">
                      <AnimatedNumber value={isShown ? votes : 0} /> คะแนน (
                      {percent.toFixed(1)}%)
                    </p>
                  </div>
                  <RevealScoreBar
                    percent={percent}
                    isRevealed={isShown}
                    className="bg-[#52608a]"
                  />
                </div>
              </motion.li>
            );
          })}
        </ol>
      )}
    </section>
  );
};

interface PerformanceVoteResultsModalProps {
  results: PerformanceResults;
  onClose: () => void;
}

/** ประกาศผลของหน้า PerformanceVoteResults หัวข้อสวยงามจนจบก่อน แล้วค่อยเริ่มสร้างสรรค์ */
const PerformanceVoteResultsModal = ({
  results,
  onClose,
}: PerformanceVoteResultsModalProps) => {
  const { teams, totalVoters } = results;
  const beauty = rankPerformanceTeams(teams, "beautyVotes", totalVoters);
  const creative = rankPerformanceTeams(teams, "creativeVotes", totalVoters);

  const { currentKey, isDone, isRevealed, revealAll } = useRankReveal([
    ...buildRevealSteps(
      beauty.map((item) => item.rank),
      { prefix: "beauty-" },
    ),
    // เว้นให้คนดูเห็นอันดับ 1 ของสวยงามก่อนเริ่มหัวข้อถัดไป
    ...buildRevealSteps(
      creative.map((item) => item.rank),
      { prefix: "creative-", startDelay: 2000 },
    ),
  ]);

  return (
    <ResultsModalShell
      title="ประกาศผลโหวตการแสดง"
      currentKey={currentKey}
      isDone={isDone}
      onRevealAll={revealAll}
      onClose={onClose}
    >
      <div className="grid items-start gap-5 landscape:grid-cols-2">
        <CategoryRanking
          title="สวยงาม"
          revealPrefix="beauty-"
          ranking={beauty}
          isRevealed={isRevealed}
        />
        <CategoryRanking
          title="สร้างสรรค์"
          revealPrefix="creative-"
          ranking={creative}
          isRevealed={isRevealed}
        />
      </div>
    </ResultsModalShell>
  );
};

export default PerformanceVoteResultsModal;
