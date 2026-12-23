import cmtLogo from "@/assets/cmt-logo.png";
import UserProfileMenu from "@/components/layout/users/UserProfileMenu";
import EndGameButton from "@/components/users/game/EndGameButton";
import EndGameModal from "@/components/users/game/EndGameModal";
import SoundToggleButton from "@/components/users/game/SoundToggleButton";
import FullscreenButton from "@/components/users/FullscreenButton";
import { useAuth } from "@/contexts/AuthProvider";
import { useGameSession } from "@/contexts/GameSessionProvider";
import { useCountdownSound } from "@/hooks/useCountdownSound";
import GameContaniner from "@/layouts/users/GameContaniner";
import { resolveUploadImageUrl } from "@/lib/api";
import { AlertTriangle, CheckCircle2, Loader2, WifiOff } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";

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
    bgClass: "bg-[#b27a00] hover:bg-[#a06e00]",
    shadowClass: "shadow-[0_4px_0_#7d5600] active:shadow-[0_2px_0_#7d5600]",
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
          className="h-7 w-7 shrink-0 fill-white sm:h-10 sm:w-10 short:h-7 short:w-7"
        >
          <polygon points="16,4 30,28 2,28" />
        </svg>
      );
    case "diamond":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 32 32"
          className="h-7 w-7 shrink-0 fill-white sm:h-10 sm:w-10 short:h-7 short:w-7"
        >
          <polygon points="16,2 30,16 16,30 2,16" />
        </svg>
      );
    case "circle":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 32 32"
          className="h-7 w-7 shrink-0 fill-white sm:h-10 sm:w-10 short:h-7 short:w-7"
        >
          <circle cx="16" cy="16" r="13" />
        </svg>
      );
    case "square":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 32 32"
          className="h-7 w-7 shrink-0 fill-white sm:h-10 sm:w-10 short:h-7 short:w-7"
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
    submitAnswer,
    skipQuestion,
    isEndingGame,
    endGame,
    lastError,
  } = useGameSession();
  const [isEndGameModalOpen, setIsEndGameModalOpen] = useState(false);

  const isAdmin = user?.role === "admin";
  // เปิดไว้แต่แรกเฉพาะจอแอดมิน เพื่อไม่ให้มือถือทุกเครื่องดังพร้อมกัน
  const { isSoundOn, toggleSound } = useCountdownSound(timeLeft, isAdmin);

  if (!activeQuestion) {
    return (
      <GameContaniner>
        <header className="relative z-30 flex justify-end px-4 pt-4 sm:px-6">
          <UserProfileMenu />
        </header>
        <div className="flex flex-1 flex-col items-center justify-center px-4 text-center">
          {lastError ? (
            <div role="alert" className="flex flex-col items-center">
              <AlertTriangle
                aria-hidden="true"
                className="h-10 w-10 text-amber-600"
              />
              <p className="mt-3 text-base font-bold text-[#1f2433]">
                {lastError}
              </p>
              <Link
                to="/"
                className="mt-5 inline-flex h-11 items-center rounded-lg bg-[#323b55] px-5 text-sm font-bold text-white transition hover:bg-[#272f45] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#323b55]"
              >
                ไปหน้าเลือกห้อง
              </Link>
            </div>
          ) : (
            <>
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#323b55] border-t-transparent" />
              <p className="mt-4 text-base font-bold text-[#1f2433]">
                กำลังโหลดคำถามจากห้องแข่งขัน...
              </p>
              <p className="mt-1 text-sm text-[#525a6e]">
                กรุณารอสักครู่ ระบบกำลังซิงค์เวลาและข้อคำถามล่าสุด
              </p>
            </>
          )}
        </div>
      </GameContaniner>
    );
  }

  const { question, questionNumber, totalQuestions } = activeQuestion;
  const hasAnswered = myAnswer !== null && myAnswer.questionId === question.id;
  const isSubmitting = pendingChoiceId !== null && !hasAnswered;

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
      <header className="relative z-30 flex min-h-16 items-center justify-center border-b border-[#dfe3ee] bg-white py-2.5 pr-18 pl-18 shadow-[0_2px_8px_rgba(14,18,30,0.06)] sm:min-h-22 sm:px-44 sm:py-4 short:min-h-14 short:py-1.5">
        <SoundToggleButton
          isOn={isSoundOn}
          onToggle={toggleSound}
          className="absolute left-4 flex sm:hidden"
        />
        <span className="absolute left-4 hidden rounded-full bg-[#eaedf5] px-3 py-1 text-xs font-bold text-[#323b55] sm:inline-flex">
          ข้อ {questionNumber} / {totalQuestions}
        </span>

        <h1 className="max-w-4xl text-center text-lg leading-snug font-bold text-balance text-[#1f2433] sm:text-3xl 2xl:max-w-6xl 2xl:text-4xl short:text-lg">
          {question.text}
        </h1>

        <div className="absolute right-4 flex items-center gap-2.5">
          <SoundToggleButton
            isOn={isSoundOn}
            onToggle={toggleSound}
            className="hidden sm:flex"
          />
          <FullscreenButton className="hidden h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#323b55] text-white shadow-sm transition hover:bg-[#272f45] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#323b55] sm:flex" />

          <UserProfileMenu />
        </div>
      </header>

      {/* Center Arena: Timer | Media Frame or Correct Players Reveal | Action & Answers Count */}
      <main className="relative flex flex-1 flex-col justify-between">
        <div className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col items-center justify-center gap-3 px-4 py-3 sm:gap-6 sm:py-6 md:grid md:grid-cols-[150px_1fr_170px] md:items-center md:gap-4 2xl:max-w-[100rem] short:gap-3 short:py-2 lg:grid-cols-[180px_1fr_190px] lg:px-8">
          {/* Mobile top utility strip */}
          <div className="flex w-full items-center justify-between md:hidden">
            <div
              aria-label={`เวลาที่เหลือ ${timeLeft} วินาที`}
              className={`flex h-14 w-14 items-center justify-center rounded-full border-2 font-['Fredoka','Anuphan',system-ui,sans-serif] text-2xl font-bold text-white tabular-nums shadow-[0_6px_16px_rgba(50,59,85,0.34)] transition-colors ${
                timeLeft <= 5
                  ? "border-rose-300 bg-[#e21b3c]"
                  : "border-[#a89772] bg-[#323b55]"
              }`}
            >
              {timeLeft}
            </div>

            <div className="text-center">
              <p className="font-['Fredoka','Anuphan',system-ui,sans-serif] text-3xl leading-none font-bold text-[#1f1f24] tabular-nums">
                {answersCount}
              </p>
              <p className="mt-1 text-xs font-bold text-[#3f3f4a]">คำตอบ</p>
            </div>

            {isAdmin ? (
              <div className="flex flex-col gap-2.5 short:flex-row">
                <button
                  type="button"
                  onClick={skipQuestion}
                  className="min-h-11 cursor-pointer rounded-md bg-[#1b70c2] px-4 text-sm font-bold text-white shadow-[0_3px_0_#114a82] transition hover:bg-[#175fa6] active:translate-y-px active:shadow-[0_2px_0_#114a82]"
                >
                  ข้าม
                </button>
                <EndGameButton onClick={() => setIsEndGameModalOpen(true)} />
              </div>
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
              className={`flex h-24 w-24 items-center justify-center rounded-full border-4 font-['Fredoka','Anuphan',system-ui,sans-serif] text-4xl font-bold text-white tabular-nums shadow-[0_8px_22px_rgba(50,59,85,0.35)] transition-colors lg:h-28 lg:w-28 lg:text-[42px] 2xl:h-36 2xl:w-36 2xl:text-6xl short:h-18 short:w-18 short:text-3xl ${
                timeLeft <= 5
                  ? "border-rose-300 bg-[#e21b3c]"
                  : "border-[#a89772]/80 bg-[#323b55]"
              }`}
            >
              {timeLeft}
            </div>
          </div>

          {/* Center Panel: Question Visual */}
          <div className="flex w-full flex-col items-center justify-center gap-3">
            <div
              className={`relative aspect-video max-h-[22dvh] w-full max-w-140 overflow-hidden rounded-lg bg-[#323b55] shadow-[0_12px_30px_rgba(16,24,40,0.18)] sm:max-h-[42dvh] 2xl:max-w-200 short:max-h-[28dvh] ${
                question.imageUrl ? "" : "hidden md:block short:hidden"
              }`}
            >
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

              <div className="absolute inset-0 z-10 flex items-center justify-center px-4 py-2 sm:px-8">
                {question.imageUrl ? (
                  <img
                    src={resolveUploadImageUrl(question.imageUrl)}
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
              <div className="inline-flex items-center gap-2 rounded-2xl bg-[#323b55] px-4 py-2 text-sm font-bold text-white shadow-sm sm:px-5">
                <Loader2
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin text-amber-300"
                />
                <span>กำลังส่งคำตอบ...</span>
              </div>
            ) : (
              hasAnswered && (
                <div className="inline-flex items-center gap-2 rounded-2xl bg-[#323b55] px-4 py-2 text-sm font-bold text-white shadow-sm sm:px-5">
                  <CheckCircle2
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-emerald-300"
                  />
                  <span>
                    บันทึกคำตอบแล้ว รอทุกคนตอบครบหรือหมดเวลาเพื่อดูคะแนน...
                  </span>
                </div>
              )
            )}
          </div>

          {/* Desktop Right Column: Skip Button & Answers Counter */}
          <div className="relative hidden h-full flex-col items-center justify-center md:flex short:justify-end">
            {isAdmin && (
              <div className="absolute top-0 right-0 flex flex-col gap-2.5 short:static short:mb-2 short:flex-row">
                <button
                  type="button"
                  onClick={skipQuestion}
                  className="min-h-11 cursor-pointer rounded-md bg-[#1b70c2] px-4 text-sm font-bold text-white shadow-[0_3px_0_#114a82] transition hover:bg-[#175fa6] active:translate-y-px active:shadow-[0_2px_0_#114a82] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1368ce]"
                >
                  ข้าม
                </button>
                <EndGameButton onClick={() => setIsEndGameModalOpen(true)} />
              </div>
            )}

            <div className="text-center">
              <p className="font-['Fredoka','Anuphan',system-ui,sans-serif] text-4xl leading-none font-bold text-[#1f1f24] tabular-nums lg:text-5xl 2xl:text-7xl short:text-3xl">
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
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-3.5 short:grid-cols-2 short:gap-2.5">
            {question.choices.map((choice) => {
              const theme =
                CHOICE_THEMES[choice.choiceIndex % CHOICE_THEMES.length];
              const isSelected =
                (hasAnswered && myAnswer.choiceId === choice.id) ||
                (isSubmitting && pendingChoiceId === choice.id);
              const isDimmed = (hasAnswered || isSubmitting) && !isSelected;

              return (
                <button
                  key={choice.id}
                  type="button"
                  disabled={hasAnswered || isSubmitting || timeLeft <= 0}
                  onClick={() => submitAnswer(question.id, choice.id)}
                  className={`flex min-h-14 w-full touch-manipulation items-center justify-between gap-4 rounded-md px-4 py-2.5 text-left text-white transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f1f24] sm:min-h-24 sm:px-6 sm:py-4 2xl:min-h-32 short:min-h-13 short:py-2 ${theme.bgClass} ${theme.shadowClass} ${
                    hasAnswered || isSubmitting
                      ? "cursor-default"
                      : "cursor-pointer active:translate-y-0.5"
                  } ${isDimmed ? "opacity-45" : "opacity-100"} ${
                    isSelected ? "ring-4 ring-white" : ""
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-3 sm:gap-4">
                    {renderShape(theme.shape)}
                    <span className="min-w-0 text-lg leading-snug font-bold wrap-anywhere drop-shadow-[0_1px_1px_rgba(0,0,0,0.3)] sm:text-2xl 2xl:text-3xl short:text-base">
                      {choice.text}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </main>

      {isAdmin && isEndGameModalOpen && (
        <EndGameModal
          questionNumber={questionNumber}
          totalQuestions={totalQuestions}
          isEnding={isEndingGame}
          isConnected={isConnected}
          onConfirm={endGame}
          onClose={() => setIsEndGameModalOpen(false)}
        />
      )}
    </GameContaniner>
  );
};

export default Game;
