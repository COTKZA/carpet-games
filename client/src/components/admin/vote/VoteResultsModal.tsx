import AnimatedNumber from "@/components/admin/vote/AnimatedNumber";
import ResultsModalShell from "@/components/common/ResultsModalShell";
import RevealScoreBar from "@/components/common/RevealScoreBar";
import WinnerSpotlight, {
  WinnerCrown,
} from "@/components/common/WinnerSpotlight";
import { buildRevealSteps, useRankReveal } from "@/hooks/useRankReveal";
import { resolveVoteImageUrl } from "@/services/admin/vote.service";
import type { VoteCandidateResult } from "@/types/vote";
import { motion } from "framer-motion";
import type { CSSProperties } from "react";

interface VoteResultsModalProps {
  title: string;
  /** เรียงจากอันดับ 1 ลงมา ตามที่ server ส่งให้ */
  candidates: VoteCandidateResult[];
  onClose: () => void;
}

/** ประกาศผลของหน้า VoteResults ทีละอันดับจากท้ายสุดไปหาอันดับ 1 */
const VoteResultsModal = ({
  title,
  candidates,
  onClose,
}: VoteResultsModalProps) => {
  const { currentKey, isDone, isRevealed, revealAll } = useRankReveal(
    buildRevealSteps(candidates.map((candidate) => candidate.rank)),
  );

  const isPodium = (candidate: VoteCandidateResult) =>
    candidate.rank <= 3 && candidate.voteCount > 0;
  const winners = candidates.filter((c) => isPodium(c) && c.rank === 1);
  const runnersUp = candidates.filter((c) => isPodium(c) && c.rank > 1);
  const others = candidates.filter((c) => !isPodium(c));
  // จอแนวนอนแบ่งอันดับที่เหลือเป็น 2 คอลัมน์ เพื่อให้พอดีจอโดยไม่ต้องเลื่อน
  const hasManyOthers = others.length > 6;

  return (
    <ResultsModalShell
      title="ประกาศผลโหวต"
      subtitle={title}
      currentKey={currentKey}
      isDone={isDone}
      onRevealAll={revealAll}
      onClose={onClose}
    >
      <div
        className={`grid items-center gap-6 ${
          others.length === 0
            ? ""
            : hasManyOthers
              ? "landscape:grid-cols-2"
              : "landscape:grid-cols-[3fr_2fr]"
        }`}
      >
        <div className="min-w-0 space-y-6">
          <WinnerSpotlight revealKey="1" isRevealed={isRevealed("1")}>
            <WinnerCrown
              isRevealed={isRevealed("1")}
              className="flex justify-center"
            />
            <p className="mt-1 text-2xl font-bold text-[#7a5a0c]">
              {winners.length > 1 ? "อันดับ 1 ร่วมกัน" : "อันดับ 1"}
            </p>
            <div className="mt-3 flex flex-wrap items-start justify-center gap-6">
              {winners.map((winner) => (
                <div key={winner.id} className="min-w-0">
                  <img
                    src={resolveVoteImageUrl(winner.imageUrl)}
                    alt={`หมายเลข ${winner.orderNo}`}
                    className={`mx-auto max-w-full rounded-2xl object-contain shadow-lg ring-4 ring-amber-300 ${
                      winners.length > 1
                        ? "portrait:max-h-[18vh] landscape:h-[26vh]"
                        : "portrait:max-h-[32vh] landscape:h-[36vh]"
                    }`}
                  />
                  <p className="mt-3 text-3xl font-bold text-[#1f2433]">
                    หมายเลข {winner.orderNo}
                  </p>
                  <p className="text-lg font-bold text-[#7a5a0c] tabular-nums">
                    <AnimatedNumber
                      value={isRevealed("1") ? winner.voteCount : 0}
                    />{" "}
                    โหวต ({winner.percentage}%)
                  </p>
                </div>
              ))}
            </div>
          </WinnerSpotlight>

          {runnersUp.length > 0 && (
            <ol className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,calc(var(--spacing)*64)),1fr))] gap-4">
              {runnersUp.map((candidate) => {
                const isShown = isRevealed(String(candidate.rank));
                return (
                  <motion.li
                    key={candidate.id}
                    data-reveal={candidate.rank}
                    aria-hidden={!isShown}
                    initial={false}
                    animate={
                      isShown
                        ? { opacity: 1, y: 0, scale: 1 }
                        : { opacity: 0, y: 28, scale: 0.9 }
                    }
                    transition={{ type: "spring", stiffness: 260, damping: 18 }}
                    className={`flex items-center gap-4 rounded-2xl border bg-white p-4 shadow-xs ${
                      candidate.rank === 2
                        ? "border-slate-300"
                        : "border-orange-200"
                    }`}
                  >
                    <img
                      src={resolveVoteImageUrl(candidate.imageUrl)}
                      alt={`หมายเลข ${candidate.orderNo}`}
                      className="h-24 w-24 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-bold ${
                          candidate.rank === 2
                            ? "text-slate-600"
                            : "text-orange-700"
                        }`}
                      >
                        อันดับ {candidate.rank}
                      </p>
                      <p className="text-lg font-bold text-[#1f2433]">
                        หมายเลข {candidate.orderNo}
                      </p>
                      <p className="mb-2 text-sm font-semibold text-[#525a6e] tabular-nums">
                        <AnimatedNumber
                          value={isShown ? candidate.voteCount : 0}
                        />{" "}
                        โหวต ({candidate.percentage}%)
                      </p>
                      <RevealScoreBar
                        percent={candidate.percentage}
                        isRevealed={isShown}
                        className={
                          candidate.rank === 2
                            ? "bg-slate-500"
                            : "bg-orange-500"
                        }
                      />
                    </div>
                  </motion.li>
                );
              })}
            </ol>
          )}
        </div>

        {others.length > 0 && (
          <ol
            style={{ "--rows": Math.ceil(others.length / 2) } as CSSProperties}
            className={`grid min-w-0 gap-3 ${
              hasManyOthers
                ? "landscape:auto-cols-fr landscape:grid-flow-col landscape:grid-rows-[repeat(var(--rows),auto)]"
                : ""
            }`}
          >
            {others.map((candidate) => {
              const isShown = isRevealed(String(candidate.rank));
              return (
                <motion.li
                  key={candidate.id}
                  data-reveal={candidate.rank}
                  aria-hidden={!isShown}
                  initial={false}
                  animate={
                    isShown ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }
                  }
                  transition={{ duration: 0.35, ease: "easeOut" }}
                  className="flex items-center gap-3 rounded-xl border border-[#edf0f7] bg-white p-3"
                >
                  <span className="w-8 shrink-0 text-center text-lg font-bold text-[#1f2433] tabular-nums">
                    <span className="sr-only">อันดับ </span>
                    {candidate.rank}
                  </span>
                  <img
                    src={resolveVoteImageUrl(candidate.imageUrl)}
                    alt={`หมายเลข ${candidate.orderNo}`}
                    className="h-12 w-12 shrink-0 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-2">
                      <p className="text-sm font-bold text-[#1f2433]">
                        หมายเลข {candidate.orderNo}
                      </p>
                      <p className="text-xs font-semibold text-[#525a6e] tabular-nums">
                        <AnimatedNumber
                          value={isShown ? candidate.voteCount : 0}
                        />{" "}
                        โหวต ({candidate.percentage}%)
                      </p>
                    </div>
                    <RevealScoreBar
                      percent={candidate.percentage}
                      isRevealed={isShown}
                      className="bg-[#52608a]"
                    />
                  </div>
                </motion.li>
              );
            })}
          </ol>
        )}
      </div>
    </ResultsModalShell>
  );
};

export default VoteResultsModal;
