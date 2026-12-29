import { useAuth } from "@/contexts/AuthProvider";
import { useGameSession } from "@/contexts/GameSessionProvider";
import ScoreContaniner from "@/layouts/users/ScoreContaniner";
import { useUserRoomLeaderboard } from "@/services/users/rooms.service";
import { getAvatarBg } from "@/utils/adminData";
import {
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Crown,
  Loader2,
  SkipForward,
  Trophy,
} from "lucide-react";
import { useState } from "react";
import { useLocation } from "react-router";

const PAGE_SIZE = 5;
/** จำนวนอันดับที่ API ส่งต่อครั้ง ต้องหารด้วย PAGE_SIZE ลงตัว */
const LEADERBOARD_CHUNK = 50;

type PaginationItem = number | "ellipsis-left" | "ellipsis-right";

const getPaginationItems = (
  currentPage: number,
  totalPages: number,
): PaginationItem[] => {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const items: PaginationItem[] = [1];
  const windowStart = Math.max(2, currentPage - 1);
  const windowEnd = Math.min(totalPages - 1, currentPage + 1);

  if (windowStart > 2) {
    items.push("ellipsis-left");
  }

  for (let page = windowStart; page <= windowEnd; page++) {
    items.push(page);
  }

  if (windowEnd < totalPages - 1) {
    items.push("ellipsis-right");
  }

  items.push(totalPages);
  return items;
};

const Score = () => {
  const location = useLocation();
  const { user } = useAuth();
  const {
    code,
    phase,
    lobby,
    scoreboard,
    myRank,
    scoreboardTimeLeft,
    isAdvancing,
    nextQuestion,
  } = useGameSession();
  const { data: fallback, isLoading } = useUserRoomLeaderboard(
    code,
    !scoreboard,
  );
  const [currentPage, setCurrentPage] = useState(1);

  const isAdmin = user?.role === "admin";
  const fromResult =
    (location.state as { from?: string } | null)?.from === "result";
  const isFinished =
    fromResult ||
    phase === "finished" ||
    lobby?.room.status === "finished" ||
    fallback?.room.status === "finished";
  const hasNextQuestion =
    scoreboard?.hasNextQuestion ?? fallback?.room.hasNextQuestion ?? false;
  const showCountdownBar =
    !isFinished &&
    phase === "scoreboard" &&
    Boolean(scoreboard?.autoAdvanceAt);
  const countdownValue = scoreboardTimeLeft ?? scoreboard?.countdownSec ?? 3;
  const isTransitioning = isAdvancing || countdownValue <= 0;

  const topPlayers = scoreboard?.leaderboard ?? fallback?.players ?? [];
  const totalPlayers =
    scoreboard?.totalPlayers ?? fallback?.totalPlayers ?? topPlayers.length;
  const roomTitle = scoreboard?.roomTitle ?? fallback?.room.title ?? "";

  const isMyRankCurrent =
    myRank !== null &&
    (!scoreboard || myRank.questionNumber === scoreboard.questionNumber);
  const currentUserEntry =
    (isMyRankCurrent ? myRank.entry : null) ??
    topPlayers.find(
      (player) => player.isCurrentUser || player.userId === user?.id,
    ) ??
    fallback?.myEntry ??
    null;

  const totalPages = Math.max(1, Math.ceil(totalPlayers / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;

  // อันดับต้น ๆ มากับกระดานคะแนนแล้ว ที่เหลือโหลดเมื่อเปิดถึงหน้านั้น
  const needsChunk =
    startIndex >= topPlayers.length && startIndex < totalPlayers;
  const chunkOffset =
    Math.floor(startIndex / LEADERBOARD_CHUNK) * LEADERBOARD_CHUNK;
  const chunk = useUserRoomLeaderboard(code, needsChunk, {
    offset: chunkOffset,
    round: scoreboard?.questionNumber ?? 0,
  });
  const visiblePlayers = needsChunk
    ? (chunk.data?.players.slice(
        startIndex - chunkOffset,
        startIndex - chunkOffset + PAGE_SIZE,
      ) ?? [])
    : topPlayers.slice(startIndex, startIndex + PAGE_SIZE);
  const rangeStart = totalPlayers > 0 ? startIndex + 1 : 0;
  const rangeEnd = Math.min(startIndex + PAGE_SIZE, totalPlayers);
  const paginationItems = getPaginationItems(safePage, totalPages);

  const handlePrevPage = () => {
    setCurrentPage((prev) => Math.max(1, prev - 1));
  };

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(totalPages, prev + 1));
  };

  return (
    <ScoreContaniner>
      {/* 3-2-1 Auto-Advance Countdown Banner + Skip Button */}
      {showCountdownBar && (
        <div
          role="status"
          aria-live="polite"
          className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300/45 bg-[#1b2234]/95 px-4 py-3 text-white shadow-[0_12px_28px_rgba(10,14,26,0.42)] sm:px-5"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-amber-300 bg-amber-400/15 font-['Fredoka','Anuphan',system-ui,sans-serif] text-2xl font-bold text-amber-300 tabular-nums shadow-[0_0_20px_rgba(251,191,36,0.28)]">
              {isTransitioning ? (
                <Loader2
                  aria-label="กำลังเปลี่ยนหน้า"
                  className="h-5 w-5 animate-spin text-amber-300"
                />
              ) : (
                countdownValue
              )}
            </div>

            <div>
              <p className="text-sm font-bold text-white sm:text-base">
                {isTransitioning
                  ? hasNextQuestion
                    ? "กำลังไปยังคำถามข้อถัดไป..."
                    : "กำลังไปยังหน้าสรุปผลรางวัล..."
                  : hasNextQuestion
                    ? `กำลังไปข้อถัดไปใน ${countdownValue} วินาที`
                    : `กำลังไปหน้าสรุปผลรางวัลใน ${countdownValue} วินาที`}
              </p>
              <p className="text-xs text-white/70">
                {hasNextQuestion
                  ? "เตรียมตัวให้พร้อมสำหรับคำถามข้อถัดไป"
                  : "จบคำถามครบทุกข้อแล้ว เตรียมดูผู้ชนะ 3 อันดับแรก"}
              </p>
            </div>
          </div>

          {isAdmin && (
            <button
              type="button"
              onClick={nextQuestion}
              disabled={isAdvancing}
              className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-white px-4 text-sm font-bold text-[#1f2433] shadow-[0_4px_0_#cfd5e4] transition hover:bg-[#f2f4fa] active:translate-y-0.5 active:shadow-[0_2px_0_#cfd5e4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-60 sm:px-5"
            >
              {isAdvancing ? (
                <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
              ) : (
                <SkipForward aria-hidden="true" className="h-4 w-4" />
              )}
              <span>ข้าม</span>
            </button>
          )}
        </div>
      )}

      {/* Top Leaderboard Summary Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 px-1 text-xs font-semibold text-white/85 sm:text-sm">
        <span className="inline-flex items-center gap-2">
          <Trophy aria-hidden="true" className="h-4 w-4 text-amber-300" />
          <span>สรุปผลคะแนนสูงสุด{roomTitle ? ` — ${roomTitle}` : ""}</span>
        </span>
        <span className="text-white/80 tabular-nums">
          อันดับที่ {rangeStart}–{rangeEnd} จาก{" "}
          {totalPlayers.toLocaleString()} คน
        </span>
      </div>

      {/* Pinned Current User Rank Card */}
      {currentUserEntry && (
        <div
          aria-label="อันดับของคุณ"
          className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-amber-300/60 bg-[#323b55]/95 px-4 py-3 text-white shadow-[0_10px_26px_rgba(14,18,30,0.36)] sm:px-5"
        >
          <div className="flex min-w-0 items-center gap-3">
            <span className="rounded-lg bg-amber-300 px-2.5 py-1 font-['Fredoka','Anuphan',system-ui,sans-serif] text-sm font-bold text-[#1f2433] tabular-nums">
              #{currentUserEntry.rank}
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold tracking-wide text-amber-200">
                  อันดับของคุณ
                </span>
                <span className="truncate text-sm font-bold text-white sm:text-base">
                  {currentUserEntry.name}
                </span>
              </div>
              <p className="truncate text-xs font-medium text-white/80">
                {currentUserEntry.department}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <span className="font-['Fredoka','Anuphan',system-ui,sans-serif] text-lg font-bold text-amber-200 tabular-nums sm:text-xl">
              {currentUserEntry.score.toLocaleString()}
            </span>
            {currentUserEntry.climbed && (
              <ArrowUp
                aria-label="อันดับเพิ่มขึ้น"
                className="h-4 w-4 stroke-[2.75] text-emerald-300"
              />
            )}
          </div>
        </div>
      )}

      {/* 5-Row Scoreboard Stack */}
      <section aria-label="อันดับผู้ได้คะแนนสูงสุด">
        {(isLoading && topPlayers.length === 0) ||
        (needsChunk && chunk.isFetching && visiblePlayers.length === 0) ? (
          <div className="rounded-xl border border-white/10 bg-[#21283b]/90 px-5 py-10 text-center text-sm font-medium text-white/80">
            กำลังโหลดกระดานคะแนน...
          </div>
        ) : needsChunk && chunk.isError ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-white/10 bg-[#21283b]/90 px-5 py-8 text-center text-sm font-medium text-white/80">
            <p>โหลดอันดับหน้านี้ไม่สำเร็จ</p>
            <button
              type="button"
              onClick={() => void chunk.refetch()}
              className="h-11 cursor-pointer rounded-lg bg-white px-4 text-sm font-bold text-[#1f2433] transition hover:bg-[#f2f4fa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              ลองอีกครั้ง
            </button>
          </div>
        ) : visiblePlayers.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#21283b]/90 px-5 py-10 text-center text-sm font-medium text-white/80">
            ยังไม่มีคะแนนผู้เล่นในห้องนี้
          </div>
        ) : (
          <ol className="space-y-2.5 sm:space-y-3">
            {visiblePlayers.map((player) => {
              const isFirstPlace = player.rank === 1;
              const isCurrentUser =
                player.isCurrentUser || player.userId === user?.id;
              const initial = player.name.trim().charAt(0).toUpperCase();
              const avatarBg = getAvatarBg(player.userId);

              return (
                <li
                  key={player.userId}
                  className={`flex items-center justify-between gap-3 rounded-xl px-4 py-3.5 transition sm:px-5 sm:py-4 ${
                    isFirstPlace
                      ? "bg-white text-[#1f2433] shadow-[0_14px_34px_rgba(14,18,30,0.38)]"
                      : isCurrentUser
                        ? "border border-white/45 bg-[#3e4969]/95 text-white shadow-[0_8px_22px_rgba(14,18,30,0.34)]"
                        : "border border-white/10 bg-[#21283b]/90 text-white shadow-[0_6px_18px_rgba(14,18,30,0.28)] hover:bg-[#2a334b]"
                  }`}
                >
                  {/* Left: Rank + Avatar + Name */}
                  <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                    {/* Rank badge */}
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-['Fredoka','Anuphan',system-ui,sans-serif] text-base font-bold tabular-nums sm:h-9 sm:w-9 sm:text-lg ${
                        isFirstPlace
                          ? "bg-amber-100 text-amber-700"
                          : player.rank === 2
                            ? "bg-white/20 text-slate-100"
                            : player.rank === 3
                              ? "bg-amber-400/20 text-amber-200"
                              : "bg-white/10 text-white/85"
                      }`}
                    >
                      {isFirstPlace ? (
                        <Crown
                          aria-label="อันดับ 1"
                          className="h-5 w-5 text-amber-600"
                        />
                      ) : (
                        player.rank
                      )}
                    </div>

                    {/* Initial letter avatar */}
                    <span
                      aria-hidden="true"
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border max-[380px]:hidden text-base font-bold text-white shadow-sm sm:h-11 sm:w-11 sm:text-lg ${
                        isFirstPlace ? "border-[#dfe3ee]" : "border-white/35"
                      } ${avatarBg}`}
                    >
                      {initial}
                    </span>

                    {/* Name & Department */}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p
                          className={`truncate text-base font-bold sm:text-xl ${
                            isFirstPlace ? "text-[#1f1f24]" : "text-white"
                          }`}
                        >
                          {player.name}
                        </p>
                        {isCurrentUser && (
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                              isFirstPlace
                                ? "bg-[#323b55] text-white"
                                : "bg-white text-[#323b55]"
                            }`}
                          >
                            คุณ
                          </span>
                        )}
                      </div>
                      <p
                        className={`truncate text-xs font-medium ${
                          isFirstPlace ? "text-[#5c5c6b]" : "text-white/75"
                        }`}
                      >
                        {player.department}
                      </p>
                    </div>
                  </div>

                  {/* Right: Score & Rank-up indicator */}
                  <div className="flex shrink-0 items-center gap-2">
                    <span
                      className={`font-['Fredoka','Anuphan',system-ui,sans-serif] text-xl font-bold tabular-nums sm:text-2xl ${
                        isFirstPlace ? "text-[#1f1f24]" : "text-white"
                      }`}
                    >
                      {player.score.toLocaleString()}
                    </span>

                    <span className="flex w-5 items-center justify-center">
                      {player.climbed && (
                        <ArrowUp
                          aria-label="อันดับเพิ่มขึ้น"
                          className={`h-4 w-4 stroke-[2.75] ${
                            isFirstPlace
                              ? "text-emerald-600"
                              : "text-emerald-300"
                          }`}
                        />
                      )}
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      {/* Pagination Controls (5 players per page) */}
      {totalPages > 1 && (
        <nav
          aria-label="เปลี่ยนหน้าอันดับคะแนน"
          className="mt-5 flex items-center justify-between gap-2 sm:mt-6 sm:flex-wrap sm:justify-center sm:gap-5"
        >
          <button
            type="button"
            onClick={handlePrevPage}
            disabled={safePage === 1}
            className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-lg bg-white px-3 sm:px-4 text-sm font-bold text-[#1f2433] shadow-[0_4px_0_#cfd5e4] transition hover:bg-[#f2f4fa] active:translate-y-0.5 active:shadow-[0_2px_0_#cfd5e4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:bg-white/25 disabled:text-white/55 disabled:shadow-none"
          >
            <ChevronLeft aria-hidden="true" className="h-4 w-4" />
            <span>ก่อนหน้า</span>
          </button>

          <span className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold whitespace-nowrap text-white tabular-nums sm:hidden">
            หน้า {safePage} / {totalPages}
          </span>

          <div className="hidden items-center gap-1.5 sm:flex">
            {paginationItems.map((item) => {
              if (typeof item !== "number") {
                return (
                  <span
                    key={item}
                    aria-hidden="true"
                    className="flex h-9 w-7 items-center justify-center text-sm font-bold text-white/65"
                  >
                    ...
                  </span>
                );
              }

              const isActive = item === safePage;

              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCurrentPage(item)}
                  aria-current={isActive ? "page" : undefined}
                  aria-label={`หน้า ${item}`}
                  className={`flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-full px-2 text-sm font-bold tabular-nums transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                    isActive
                      ? "bg-white text-[#323b55] shadow-[0_4px_12px_rgba(14,18,30,0.34)]"
                      : "bg-white/15 text-white/90 hover:bg-white/25"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleNextPage}
            disabled={safePage === totalPages}
            className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-lg bg-white px-3 sm:px-4 text-sm font-bold text-[#1f2433] shadow-[0_4px_0_#cfd5e4] transition hover:bg-[#f2f4fa] active:translate-y-0.5 active:shadow-[0_2px_0_#cfd5e4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:bg-white/25 disabled:text-white/55 disabled:shadow-none"
          >
            <span>ถัดไป</span>
            <ChevronRight aria-hidden="true" className="h-4 w-4" />
          </button>
        </nav>
      )}
    </ScoreContaniner>
  );
};

export default Score;
