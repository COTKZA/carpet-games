import cmtLogo from "@/assets/cmt-logo.png";
import UserProfileMenu from "@/components/layout/users/UserProfileMenu";
import { useAuth } from "@/contexts/AuthProvider";
import { useGameSession } from "@/contexts/GameSessionProvider";
import GameContaniner from "@/layouts/users/GameContaniner";
import { getAvatarBg } from "@/utils/adminData";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Flame,
  Loader2,
  Maximize2,
  Trophy,
  WifiOff,
  XCircle,
} from "lucide-react";

const CHOICE_THEMES = [
  {
    shape: "triangle" as const,
    bgClass: "bg-[#e21b3c] hover:bg-[#cc1635]",
    shadowClass: "shadow-[0_4px_0_#a8112a] active:shadow-[0_2px_0_#a8112a]",
  },
  {
    shape: "diamond" as const,
    bgClass: "bg-[#1368ce] hover:bg-[#0f5bb5]",
    shadowClass: "shadow-[0_4px_0_#0c4994] active:shadow-[0_2px_0_#0c4994]",
  },
  {
    shape: "circle" as const,
    bgClass: "bg-[#d89e00] hover:bg-[#c28d00]",
    shadowClass: "shadow-[0_4px_0_#a17500] active:shadow-[0_2px_0_#a17500]",
  },
  {
    shape: "square" as const,
    bgClass: "bg-[#26890c] hover:bg-[#1f7409]",
    shadowClass: "shadow-[0_4px_0_#195c07] active:shadow-[0_2px_0_#195c07]",
  },
];

const renderShape = (shape: (typeof CHOICE_THEMES)[number]["shape"]) => {
  switch (shape) {
    case "triangle":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 32 32"
          className="h-8 w-8 shrink-0 fill-white sm:h-10 sm:w-10"
        >
          <polygon points="16,4 30,28 2,28" />
        </svg>
      );
    case "diamond":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 32 32"
          className="h-8 w-8 shrink-0 fill-white sm:h-10 sm:w-10"
        >
          <polygon points="16,2 30,16 16,30 2,16" />
        </svg>
      );
    case "circle":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 32 32"
          className="h-8 w-8 shrink-0 fill-white sm:h-10 sm:w-10"
        >
          <circle cx="16" cy="16" r="13" />
        </svg>
      );
    case "square":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 32 32"
          className="h-8 w-8 shrink-0 fill-white sm:h-10 sm:w-10"
        >
          <rect x="4" y="4" width="24" height="24" rx="2" />
        </svg>
      );
  }
};

const Game = () => {
  const { user } = useAuth();
  const {
    isConnected,
    activeQuestion,
    timeLeft,
    answersCount,
    myAnswer,
    pendingChoiceId,
    questionEnded,
    phase,
    submitAnswer,
    skipQuestion,
    showScoreboard,
  } = useGameSession();

  const isAdmin = user?.role === "admin";
  const isRevealing = phase === "reveal" && questionEnded !== null;

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen().catch(() => {});
    } else {
      void document.exitFullscreen().catch(() => {});
    }
  };

  if (!activeQuestion) {
    return (
      <GameContaniner>
        <header className="relative z-30 flex justify-end px-4 pt-4 sm:px-6">
          <UserProfileMenu />
        </header>
        <div className="flex flex-1 flex-col items-center justify-center px-4 text-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#323b55] border-t-transparent" />
          <p className="mt-4 text-base font-bold text-[#1f2433]">
            กำลังโหลดคำถามจากห้องแข่งขัน...
          </p>
          <p className="mt-1 text-xs text-[#525a6e]">
            กรุณารอสักครู่ ระบบกำลังซิงค์เวลาและข้อคำถามล่าสุด
          </p>
        </div>
      </GameContaniner>
    );
  }

  const { question, questionNumber, totalQuestions } = activeQuestion;
  const hasAnswered = myAnswer !== null && myAnswer.questionId === question.id;
  const isSubmitting = pendingChoiceId !== null && !hasAnswered;

  const myRevealResult = isRevealing
    ? (questionEnded.playerResults.find((r) => r.userId === user?.id) ?? null)
    : null;
  const totalCorrectCount = isRevealing
    ? (questionEnded.correctCount ?? questionEnded.correctPlayers.length)
    : 0;
  const visibleCorrectPlayers = isRevealing
    ? questionEnded.correctPlayers.slice(0, 20)
    : [];

  return (
    <GameContaniner>
      {/* Reconnecting Banner */}
      {!isConnected && (
        <div
          role="status"
          aria-live="polite"
          className="relative z-40 flex items-center justify-center gap-2 bg-amber-400 px-4 py-1.5 text-xs font-bold text-[#1f2433]"
        >
          <WifiOff aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
          <span>กำลังเชื่อมต่อห้องแข่งขันใหม่...</span>
        </div>
      )}
      {/* Top Question Header Bar */}
      <header className="relative z-30 flex min-h-18 items-center justify-center border-b border-[#dfe3ee] bg-white py-4 pr-28 pl-4 shadow-[0_2px_8px_rgba(14,18,30,0.06)] sm:min-h-22 sm:px-32">
        <span className="absolute left-4 hidden rounded-full bg-[#eaedf5] px-3 py-1 text-xs font-bold text-[#323b55] sm:inline-flex">
          ข้อ {questionNumber} / {totalQuestions}
        </span>

        <h1 className="max-w-4xl text-center text-xl leading-snug font-bold text-[#1f2433] sm:text-3xl">
          {question.text}
        </h1>

        <div className="absolute right-4 flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label="ขยายเต็มหน้าจอ"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#323b55] text-white shadow-sm transition hover:bg-[#272f45] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#323b55]"
          >
            <Maximize2 aria-hidden="true" className="h-4 w-4" />
          </button>

          <UserProfileMenu />
        </div>
      </header>

      {/* Center Arena: Timer | Media Frame or Correct Players Reveal | Action & Answers Count */}
      <main className="relative flex flex-1 flex-col justify-between">
        <div className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col items-center justify-center gap-6 px-4 py-6 md:grid md:grid-cols-[150px_1fr_170px] md:items-center md:gap-4 lg:grid-cols-[180px_1fr_190px] lg:px-8">
          {/* Mobile top utility strip */}
          <div className="flex w-full items-center justify-between md:hidden">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#a89772] bg-[#323b55] font-['Fredoka','Anuphan',system-ui,sans-serif] text-2xl font-bold text-white tabular-nums shadow-[0_6px_16px_rgba(50,59,85,0.34)]">
              {timeLeft}
            </div>

            <div className="text-center">
              <p className="font-['Fredoka','Anuphan',system-ui,sans-serif] text-3xl leading-none font-bold text-[#1f1f24] tabular-nums">
                {answersCount}
              </p>
              <p className="mt-1 text-xs font-bold text-[#3f3f4a]">คำตอบ</p>
            </div>

            {isAdmin ? (
              isRevealing ? (
                <button
                  type="button"
                  onClick={showScoreboard}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-[#323b55] px-3.5 py-2 text-xs font-bold text-white shadow-[0_3px_0_#1c2233] transition hover:bg-[#272f45] active:translate-y-px"
                >
                  <span>กระดานคะแนน</span>
                  <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={skipQuestion}
                  className="cursor-pointer rounded-md bg-[#2589e8] px-4 py-2 text-sm font-bold text-white shadow-[0_3px_0_#1467b8] transition hover:bg-[#1b7ad4] active:translate-y-px active:shadow-[0_2px_0_#1467b8]"
                >
                  ข้าม
                </button>
              )
            ) : (
              <span className="rounded-full bg-[#eaedf5] px-3 py-1 text-xs font-bold text-[#323b55]">
                ข้อ {questionNumber}/{totalQuestions}
              </span>
            )}
          </div>

          {/* Desktop Left Column: Circular Countdown Timer */}
          <div className="hidden items-center justify-center md:flex">
            <div
              aria-label={`เวลาที่เหลือ ${timeLeft} วินาที`}
              className={`flex h-24 w-24 items-center justify-center rounded-full border-4 font-['Fredoka','Anuphan',system-ui,sans-serif] text-4xl font-bold text-white tabular-nums shadow-[0_8px_22px_rgba(50,59,85,0.35)] transition-colors lg:h-28 lg:w-28 lg:text-[42px] ${
                isRevealing
                  ? "border-emerald-300 bg-emerald-600"
                  : timeLeft <= 5
                    ? "border-rose-300 bg-[#e21b3c]"
                    : "border-[#a89772]/80 bg-[#323b55]"
              }`}
            >
              {isRevealing ? (
                <CheckCircle2 aria-label="เฉลยคำตอบ" className="h-12 w-12" />
              ) : (
                timeLeft
              )}
            </div>
          </div>

          {/* Center Panel: Question Visual (answering) OR Correct Players Reveal List (reveal) */}
          <div className="flex w-full flex-col items-center justify-center gap-3">
            {isRevealing ? (
              <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#dfe3ee] bg-white shadow-[0_14px_34px_rgba(16,24,40,0.14)]">
                {/* Reveal Header: Personal Result + Correct Count */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e8ebf4] bg-[#f4f6fb] px-5 py-3.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Trophy
                      aria-hidden="true"
                      className="h-5 w-5 text-amber-500"
                    />
                    <h2 className="text-sm font-bold text-[#1f2433] sm:text-base">
                      ผู้ตอบถูกในข้อนี้ ({totalCorrectCount.toLocaleString()} /{" "}
                      {questionEnded.totalPlayers.toLocaleString()} คน)
                    </h2>
                    {totalCorrectCount > 20 && (
                      <span className="rounded-full bg-[#e6eaf4] px-2 py-0.5 text-[11px] font-bold text-[#323b55]">
                        Top 20 ที่ตอบเร็วที่สุด
                      </span>
                    )}
                  </div>

                  {myRevealResult?.isCorrect ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
                      <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5" />
                      <span>
                        คุณตอบถูก! +{myRevealResult.pointsEarned.toLocaleString()}{" "}
                        คะแนน
                      </span>
                      {myRevealResult.streak >= 2 && (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-400 px-1.5 py-0.5 text-[10px] font-bold text-[#1f2433]">
                          <Flame aria-hidden="true" className="h-3 w-3" />
                          {myRevealResult.streak}
                        </span>
                      )}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-900">
                      <XCircle aria-hidden="true" className="h-3.5 w-3.5" />
                      <span>
                        {myRevealResult?.choiceId !== null &&
                        myRevealResult !== null
                          ? "ข้อนี้ยังไม่ถูก สู้ต่อข้อหน้า!"
                          : "หมดเวลาสำหรับข้อนี้"}
                      </span>
                    </span>
                  )}
                </div>

                {/* List of Players Who Answered Correctly (Top 20 Fastest) */}
                <div className="max-h-60 overflow-y-auto p-4">
                  {visibleCorrectPlayers.length === 0 ? (
                    <p className="py-6 text-center text-sm font-semibold text-[#667085]">
                      ยังไม่มีผู้ตอบถูกในข้อนี้
                    </p>
                  ) : (
                    <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {visibleCorrectPlayers.map((player, idx) => {
                        const isMe = player.userId === user?.id;
                        const speedSec = (player.responseTimeMs / 1000).toFixed(
                          1,
                        );
                        return (
                          <li
                            key={player.userId}
                            className={`flex items-center justify-between gap-2.5 rounded-xl border px-3 py-2.5 ${
                              isMe
                                ? "border-emerald-400 bg-emerald-50/80"
                                : "border-[#e8ebf4] bg-[#fafbfe]"
                            }`}
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <span
                                aria-hidden="true"
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${getAvatarBg(player.userId)}`}
                              >
                                {player.name.trim().charAt(0).toUpperCase()}
                              </span>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-xs font-bold text-[#323b55] tabular-nums">
                                    #{idx + 1}
                                  </span>
                                  <p className="truncate text-sm font-bold text-[#1f2433]">
                                    {player.name}
                                  </p>
                                  {isMe && (
                                    <span className="shrink-0 rounded-full bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                                      คุณ
                                    </span>
                                  )}
                                </div>
                                <p className="truncate text-[11px] text-[#525a6e]">
                                  {player.department} •{" "}
                                  <span className="inline-flex items-center gap-0.5 tabular-nums">
                                    <Clock
                                      aria-hidden="true"
                                      className="inline h-3 w-3"
                                    />
                                    {speedSec} วิ
                                  </span>
                                </p>
                              </div>
                            </div>

                            <div className="shrink-0 text-right">
                              <p className="font-['Fredoka','Anuphan',system-ui,sans-serif] text-sm font-bold text-emerald-700 tabular-nums">
                                +{player.pointsEarned.toLocaleString()}
                              </p>
                              {player.streak >= 2 && (
                                <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-600">
                                  <Flame
                                    aria-hidden="true"
                                    className="h-3 w-3"
                                  />
                                  x
                                  {player.streak >= 4
                                    ? 3
                                    : player.streak === 3
                                      ? 2
                                      : 1.5}
                                </span>
                              )}
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                {!isAdmin && (
                  <div className="border-t border-[#e8ebf4] bg-[#fafbfe] px-4 py-2 text-center text-xs font-semibold text-[#525a6e]">
                    รอผู้จัดกดไปหน้ากระดานคะแนน...
                  </div>
                )}
              </div>
            ) : (
              <>
                <div className="relative flex aspect-video w-full max-w-140 items-center justify-center overflow-hidden rounded-lg bg-[#323b55] shadow-[0_12px_30px_rgba(16,24,40,0.18)]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 right-0 w-[8%] bg-[#a89772]"
                  />

                  <svg
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                  >
                    <defs>
                      <pattern
                        id="quiz-media-weave"
                        width="36"
                        height="36"
                        patternUnits="userSpaceOnUse"
                      >
                        <g
                          fill="none"
                          stroke="#a89772"
                          strokeOpacity="0.1"
                          strokeWidth="1.2"
                        >
                          <path d="M0 18 L18 0 L36 18 L18 36 Z" />
                        </g>
                      </pattern>
                    </defs>
                    <rect
                      width="100%"
                      height="100%"
                      fill="url(#quiz-media-weave)"
                    />
                  </svg>

                  <div className="relative z-10 flex h-full w-full items-center justify-center px-8">
                    {question.imageUrl ? (
                      <img
                        src={question.imageUrl}
                        alt={question.text}
                        className="max-h-full max-w-full rounded-md object-contain"
                      />
                    ) : (
                      <img
                        src={cmtLogo}
                        alt="The Carpet Maker"
                        className="max-h-28 w-auto max-w-[85%] object-contain drop-shadow-[0_4px_14px_rgba(10,14,26,0.35)] sm:max-h-36"
                      />
                    )}
                  </div>
                </div>

                {isSubmitting ? (
                  <div className="inline-flex items-center gap-2 rounded-full bg-[#323b55] px-5 py-2 text-xs font-bold text-white shadow-sm sm:text-sm">
                    <Loader2
                      aria-hidden="true"
                      className="h-4 w-4 animate-spin text-amber-300"
                    />
                    <span>กำลังส่งคำตอบ...</span>
                  </div>
                ) : (
                  hasAnswered && (
                    <div className="inline-flex items-center gap-2 rounded-full bg-[#323b55] px-5 py-2 text-xs font-bold text-white shadow-sm sm:text-sm">
                      <CheckCircle2
                        aria-hidden="true"
                        className="h-4 w-4 text-emerald-300"
                      />
                      <span>
                        บันทึกคำตอบแล้ว รอทุกคนตอบครบหรือหมดเวลาเพื่อดูเฉลย...
                      </span>
                    </div>
                  )
                )}
              </>
            )}
          </div>

          {/* Desktop Right Column: Skip / Show Scoreboard Button & Answers Counter */}
          <div className="relative hidden h-full flex-col items-center justify-center md:flex">
            {isAdmin &&
              (isRevealing ? (
                <button
                  type="button"
                  onClick={showScoreboard}
                  className="absolute top-0 right-0 inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#323b55] px-4 py-2 text-sm font-bold text-white shadow-[0_3px_0_#1c2233] transition hover:bg-[#272f45] active:translate-y-px active:shadow-[0_2px_0_#1c2233]"
                >
                  <span>ดูกระดานคะแนน</span>
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={skipQuestion}
                  className="absolute top-0 right-0 cursor-pointer rounded-md bg-[#2589e8] px-5 py-2 text-sm font-bold text-white shadow-[0_3px_0_#1467b8] transition hover:bg-[#1b7ad4] active:translate-y-px active:shadow-[0_2px_0_#1467b8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1368ce]"
                >
                  ข้าม
                </button>
              ))}

            <div className="text-center">
              <p className="font-['Fredoka','Anuphan',system-ui,sans-serif] text-4xl leading-none font-bold text-[#1f1f24] tabular-nums lg:text-5xl">
                {answersCount}
              </p>
              <p className="mt-1.5 text-base font-bold text-[#2e2e36]">คำตอบ</p>
            </div>
          </div>
        </div>

        {/* Bottom 2x2 Four-Color Answer Grid */}
        <section
          aria-label="ตัวเลือกคำตอบ"
          className="w-full px-3 pb-3 sm:px-4 sm:pb-4"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-3.5">
            {question.choices.map((choice) => {
              const theme =
                CHOICE_THEMES[choice.choiceIndex % CHOICE_THEMES.length];
              const isSelected =
                (hasAnswered && myAnswer.choiceId === choice.id) ||
                (isSubmitting && pendingChoiceId === choice.id);
              const isCorrectChoice =
                isRevealing && questionEnded.correctChoiceId === choice.id;
              const isDimmed =
                (isRevealing && !isCorrectChoice) ||
                (!isRevealing && (hasAnswered || isSubmitting) && !isSelected);
              const statCount = isRevealing
                ? (questionEnded.choiceStats.find(
                    (s) => s.choiceId === choice.id,
                  )?.count ?? 0)
                : null;

              return (
                <button
                  key={choice.id}
                  type="button"
                  disabled={
                    hasAnswered || isSubmitting || isRevealing || timeLeft <= 0
                  }
                  onClick={() => submitAnswer(question.id, choice.id)}
                  className={`flex min-h-20 w-full items-center justify-between gap-4 rounded-md px-5 py-4 text-left text-white transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f1f24] sm:min-h-24 sm:px-6 ${theme.bgClass} ${theme.shadowClass} ${
                    hasAnswered || isSubmitting || isRevealing
                      ? "cursor-default"
                      : "cursor-pointer active:translate-y-0.5"
                  } ${isDimmed ? "opacity-45" : "opacity-100"} ${
                    isSelected ? "ring-4 ring-white" : ""
                  } ${isCorrectChoice ? "ring-4 ring-emerald-300" : ""}`}
                >
                  <span className="flex min-w-0 items-center gap-4">
                    {renderShape(theme.shape)}
                    <span className="text-lg font-bold tracking-wide drop-shadow-[0_1px_1px_rgba(0,0,0,0.22)] sm:text-2xl">
                      {choice.text}
                    </span>
                  </span>

                  <span className="flex shrink-0 items-center gap-2">
                    {statCount !== null && (
                      <span className="rounded-full bg-black/25 px-2.5 py-0.5 text-xs font-bold tabular-nums">
                        {statCount} คน
                      </span>
                    )}
                    {isCorrectChoice && (
                      <CheckCircle2
                        aria-label="คำตอบที่ถูก"
                        className="h-7 w-7 text-white drop-shadow"
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </main>
    </GameContaniner>
  );
};

export default Game;
