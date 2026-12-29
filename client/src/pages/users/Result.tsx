import { useAuth } from "@/contexts/AuthProvider";
import { useGameSession } from "@/contexts/GameSessionProvider";
import ResultContaniner from "@/layouts/users/ResultContaniner";
import { useUserRoomResult } from "@/services/users/rooms.service";
import type { PodiumWinner, RoomResultResponse } from "@/types/users";
import { getAvatarBg } from "@/utils/adminData";
import { CheckCircle2, Crown, Home, Trophy } from "lucide-react";
import { useMemo } from "react";
import { useNavigate } from "react-router";

const renderMedalBadge = (rank: 1 | 2 | 3) => {
  const palette =
    rank === 1
      ? { fill: "#fbbf24", stroke: "#d97706" }
      : rank === 2
        ? { fill: "#cbd5e1", stroke: "#64748b" }
        : { fill: "#f97316", stroke: "#c2410c" };

  return (
    <div className="relative flex h-14 w-14 items-center justify-center sm:h-16 sm:w-16">
      <svg
        aria-hidden="true"
        viewBox="0 0 64 64"
        className="h-full w-full drop-shadow-[0_4px_10px_rgba(0,0,0,0.3)]"
      >
        <polygon
          points="32,4 58,23 48,56 16,56 6,23"
          fill={palette.fill}
          stroke={palette.stroke}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
      </svg>
      <span className="absolute font-['Fredoka','Anuphan',system-ui,sans-serif] text-2xl font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)] sm:text-3xl">
        {rank}
      </span>
    </div>
  );
};

const Result = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { code, finishedResult, scoreboard, myRank } = useGameSession();

  const currentUserId = user?.id;
  const myEntry =
    myRank?.entry ??
    scoreboard?.leaderboard.find((item) => item.userId === currentUserId) ??
    null;
  const hasMyResult =
    myEntry !== null ||
    Boolean(finishedResult?.podium.some((w) => w.userId === currentUserId));
  // เข้าหน้านี้ใหม่หลังเกมจบจะไม่มีอันดับของตัวเอง จึงขอจาก API แทน
  const { data: apiResult, isLoading } = useUserRoomResult(
    code,
    !finishedResult || !hasMyResult,
  );

  const result = useMemo<RoomResultResponse | null>(() => {
    if (finishedResult) {
      const podium: PodiumWinner[] = finishedResult.podium.map((winner) => ({
        ...winner,
        isCurrentUser: winner.userId === currentUserId,
      }));

      let myResult: PodiumWinner | null =
        podium.find((winner) => winner.isCurrentUser) ?? null;

      if (!myResult && myEntry) {
        myResult = {
          id: myEntry.id,
          userId: myEntry.userId,
          rank: myEntry.rank,
          name: myEntry.name,
          department: myEntry.department,
          score: myEntry.score,
          correctCount: myEntry.correctCount,
          totalQuestions: finishedResult.room.totalQuestions,
          isCurrentUser: true,
        };
      }

      return {
        room: finishedResult.room,
        podium,
        totalPlayers: finishedResult.totalPlayers,
        myResult: myResult ?? apiResult?.myResult ?? null,
      };
    }

    return apiResult ?? null;
  }, [finishedResult, apiResult, myEntry, currentUserId]);

  const first = result?.podium.find((p) => p.rank === 1) ?? null;
  const second = result?.podium.find((p) => p.rank === 2) ?? null;
  const third = result?.podium.find((p) => p.rank === 3) ?? null;
  const myResult = result?.myResult ?? null;

  return (
    <ResultContaniner>
      <section aria-label="แท่นรับรางวัลผู้ชนะ 3 อันดับแรก" className="w-full">
        {isLoading && !result ? (
          <div className="mx-auto max-w-xl rounded-2xl border border-white/15 bg-[#1e2436]/80 p-10 text-center text-sm font-semibold text-white/85">
            กำลังโหลดผลสรุปรางวัล...
          </div>
        ) : !first ? (
          <div className="mx-auto max-w-xl rounded-2xl border border-white/15 bg-[#1e2436]/80 p-10 text-center text-sm font-semibold text-white/85">
            ยังไม่มีผู้เล่นที่ได้รับคะแนนในห้องนี้
          </div>
        ) : (
          <div className="mx-auto grid w-full max-w-3xl grid-cols-3 items-end">
            {/* 2nd Place (Left) */}
            <div className="flex flex-col items-center">
              {second ? (
                <>
                  <div className="relative z-10 -mb-6 flex h-16 w-16 items-center justify-center rounded-full border-4 border-white/90 text-2xl font-bold text-white shadow-[0_8px_22px_rgba(14,3,36,0.4)] sm:-mb-7 sm:h-20 sm:w-20 sm:text-3xl">
                    <span
                      aria-hidden="true"
                      className={`flex h-full w-full items-center justify-center rounded-full ${getAvatarBg(second.userId)}`}
                    >
                      {second.name.charAt(0)}
                    </span>
                  </div>

                  <div className="flex min-h-52 w-full flex-col items-center rounded-tl-xl border-t border-l border-white/15 bg-[#323b55] px-1.5 pt-10 pb-8 text-center short:pb-6 shadow-[0_-10px_28px_rgba(14,18,30,0.36)] sm:min-h-72 short:min-h-0 sm:px-4 sm:pt-12 sm:pb-20">
                    {renderMedalBadge(2)}

                    <p className="mt-3 line-clamp-2 text-sm font-bold text-white sm:text-lg">
                      {second.name}
                    </p>
                    <p className="mt-0.5 hidden text-xs text-white/75 sm:block">
                      {second.department}
                    </p>

                    <p className="mt-2 font-['Fredoka','Anuphan',system-ui,sans-serif] text-xl font-bold text-white tabular-nums sm:text-2xl">
                      {second.score.toLocaleString()}
                    </p>

                    <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-white/12 px-2 py-0.5 text-xs font-semibold whitespace-nowrap text-white/90">
                      <CheckCircle2
                        aria-hidden="true"
                        className="h-3 w-3 text-emerald-300"
                      />
                      {second.correctCount} / {second.totalQuestions} ข้อ
                    </span>
                  </div>
                </>
              ) : (
                <div className="min-h-40 w-full rounded-tl-xl border-t border-l border-white/10 bg-[#323b55]/45" />
              )}
            </div>

            {/* 1st Place (Center - Tallest) */}
            <div className="relative z-10 flex flex-col items-center">
              <Crown
                aria-hidden="true"
                className="mb-1 h-7 w-7 text-amber-300 drop-shadow-[0_2px_8px_rgba(251,191,36,0.5)] sm:h-9 sm:w-9"
              />
              <div className="relative z-10 -mb-7 flex h-20 w-20 items-center justify-center rounded-full border-4 border-amber-300 text-3xl font-bold text-white shadow-[0_12px_28px_rgba(14,3,36,0.46)] sm:-mb-8 sm:h-24 sm:w-24 sm:text-4xl">
                <span
                  aria-hidden="true"
                  className={`flex h-full w-full items-center justify-center rounded-full ${getAvatarBg(first.userId)}`}
                >
                  {first.name.charAt(0)}
                </span>
              </div>

              <div className="flex min-h-64 w-full flex-col items-center rounded-t-xl border-x border-t border-white/25 bg-[#3e4a6b] px-1.5 pt-11 pb-10 text-center short:pb-6 shadow-[0_-14px_38px_rgba(14,18,30,0.46)] sm:min-h-88 short:min-h-0 sm:px-4 sm:pt-14 sm:pb-20">
                {renderMedalBadge(1)}

                <p className="mt-3 line-clamp-2 text-base font-bold text-white sm:text-xl">
                  {first.name}
                </p>
                <p className="mt-0.5 hidden text-xs text-white/80 sm:block">
                  {first.department}
                </p>

                <p className="mt-2 font-['Fredoka','Anuphan',system-ui,sans-serif] text-2xl font-bold text-amber-200 tabular-nums sm:text-3xl">
                  {first.score.toLocaleString()}
                </p>

                <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-0.5 text-xs font-semibold text-white">
                  <CheckCircle2
                    aria-hidden="true"
                    className="h-3.5 w-3.5 text-emerald-300"
                  />
                  {first.correctCount} / {first.totalQuestions} ข้อ
                </span>
              </div>
            </div>

            {/* 3rd Place (Right) */}
            <div className="flex flex-col items-center">
              {third ? (
                <>
                  <div className="relative z-10 -mb-6 flex h-16 w-16 items-center justify-center rounded-full border-4 border-white/85 text-2xl font-bold text-white shadow-[0_8px_22px_rgba(14,3,36,0.4)] sm:-mb-7 sm:h-20 sm:w-20 sm:text-3xl">
                    <span
                      aria-hidden="true"
                      className={`flex h-full w-full items-center justify-center rounded-full ${getAvatarBg(third.userId)}`}
                    >
                      {third.name.charAt(0)}
                    </span>
                  </div>

                  <div className="flex min-h-44 w-full flex-col items-center rounded-tr-xl border-t border-r border-white/15 bg-[#283047] px-1.5 pt-10 pb-8 text-center short:pb-6 shadow-[0_-10px_28px_rgba(14,18,30,0.36)] sm:min-h-64 short:min-h-0 sm:px-4 sm:pt-12 sm:pb-20">
                    {renderMedalBadge(3)}

                    <p className="mt-3 line-clamp-2 text-sm font-bold text-white sm:text-lg">
                      {third.name}
                    </p>
                    <p className="mt-0.5 hidden text-xs text-white/75 sm:block">
                      {third.department}
                    </p>

                    <p className="mt-2 font-['Fredoka','Anuphan',system-ui,sans-serif] text-xl font-bold text-white tabular-nums sm:text-2xl">
                      {third.score.toLocaleString()}
                    </p>

                    <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-white/12 px-2 py-0.5 text-xs font-semibold whitespace-nowrap text-white/90">
                      <CheckCircle2
                        aria-hidden="true"
                        className="h-3 w-3 text-emerald-300"
                      />
                      {third.correctCount} / {third.totalQuestions} ข้อ
                    </span>
                  </div>
                </>
              ) : (
                <div className="min-h-36 w-full rounded-tr-xl border-t border-r border-white/10 bg-[#283047]/45" />
              )}
            </div>
          </div>
        )}

        {/* Personal Summary Pill */}
        {myResult && (
          <div className="mt-5 flex justify-center">
            <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-white/20 bg-[#1e2436]/85 px-4 py-2 text-sm font-bold text-white shadow-sm">
              <span className="text-amber-300">อันดับของคุณ #{myResult.rank}</span>
              <span className="text-white/40">•</span>
              <span className="tabular-nums">
                {myResult.score.toLocaleString()} คะแนน
              </span>
              <span className="text-white/40">•</span>
              <span className="text-emerald-300 tabular-nums">
                ถูก {myResult.correctCount}/{myResult.totalQuestions} ข้อ
              </span>
            </div>
          </div>
        )}

        {/* Bottom Action Buttons */}
        <div className="mt-5 flex flex-col items-stretch justify-center gap-3 min-[400px]:flex-row min-[400px]:flex-wrap min-[400px]:items-center sm:mt-6">
          <button
            type="button"
            onClick={() =>
              void navigate(`/score/${code}`, { state: { from: "result" } })
            }
            className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-white px-5 text-sm font-bold text-[#1f2433] shadow-[0_4px_0_#cfd5e4] transition hover:bg-[#f2f4fa] active:translate-y-0.5 active:shadow-[0_2px_0_#cfd5e4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <Trophy aria-hidden="true" className="h-4 w-4 text-amber-600" />
            <span>ดูอันดับทั้งหมด</span>
          </button>

          <button
            type="button"
            onClick={() => void navigate("/")}
            className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#1d2334] px-5 text-sm font-bold text-white shadow-[0_4px_0_#111520] transition hover:bg-[#161b29] active:translate-y-0.5 active:shadow-[0_2px_0_#111520] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <Home aria-hidden="true" className="h-4 w-4" />
            <span>กลับหน้าเลือกห้อง</span>
          </button>
        </div>
      </section>
    </ResultContaniner>
  );
};

export default Result;
