import UserProfileMenu from "@/components/layout/users/UserProfileMenu";
import EndGameButton from "@/components/users/game/EndGameButton";
import EndGameModal from "@/components/users/game/EndGameModal";
import QuestionImageModal from "@/components/users/game/QuestionImageModal";
import SoundToggleButton from "@/components/users/game/SoundToggleButton";
import FullscreenButton from "@/components/users/FullscreenButton";
import { useAuth } from "@/contexts/AuthProvider";
import { useGameSession } from "@/contexts/GameSessionProvider";
import { useAnswerSpeech } from "@/hooks/useAnswerSpeech";
import { useCountdownSound } from "@/hooks/useCountdownSound";
import GameContaniner from "@/layouts/users/GameContaniner";
import { resolveUploadImageUrl } from "@/lib/api";
import {
  AlertTriangle,
  CheckCircle2,
  Expand,
  Loader2,
  WifiOff,
} from "lucide-react";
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
    questionEnded,
    submitAnswer,
    skipQuestion,
    reportAnswerSpeech,
    isEndingGame,
    endGame,
    lastError,
  } = useGameSession();
  const [isEndGameModalOpen, setIsEndGameModalOpen] = useState(false);
  // เก็บ id ของข้อที่เปิดรูป เพื่อให้รูปปิดเองเมื่อขึ้นข้อใหม่
  const [viewedQuestionId, setViewedQuestionId] = useState<number | null>(null);

  const isAdmin = user?.role === "admin";
  // เสียงเฉลยเปิดไว้แต่แรกทุกคน ส่วนเสียงนับถอยหลังเปิดแต่แรกเฉพาะจอแอดมิน
  const { isSoundOn, toggleSound } = useCountdownSound(timeLeft, isAdmin);

  // ช่วงเฉลย: เซิร์ฟเวอร์ส่งคำตอบที่ถูกมาก่อน แล้วค่อยพาไปหน้าคะแนน
  const isRevealed =
    activeQuestion !== null &&
    questionEnded?.questionId === activeQuestion.question.id;
  const correctChoice = isRevealed
    ? activeQuestion.question.choices.find(
        (choice) => choice.id === questionEnded?.correctChoiceId,
      )
    : undefined;
  useAnswerSpeech({
    questionId: activeQuestion?.question.id ?? null,
    answerText: correctChoice?.text ?? null,
    isSoundOn,
    isHost: isAdmin,
    onStatus: reportAnswerSpeech,
  });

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
  const hasImage = Boolean(question.imageUrl);
  // คำถามยาวใช้ตัวอักษรเล็กลง เพื่อให้ตัวเลือกยังอยู่ในจอเดียวกัน
  const questionTextClass =
    question.text.length > 120
      ? "text-base sm:text-xl 2xl:text-3xl short:text-base"
      : "text-lg sm:text-3xl 2xl:text-4xl short:text-lg";

  return (
    <GameContaniner>
      {/* หน้าสูงเท่าจอพอดี: รูปย่อเองเมื่อพื้นที่ไม่พอ ส่วนเวลากับคำตอบคงขนาดเดิม */}
      <div className="flex h-dvh flex-col">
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
        {/* Top Question Header Bar: on portrait phones the question gets its own full-width row */}
        <header className="relative z-30 flex min-h-16 shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-b border-[#dfe3ee] bg-white px-4 py-2.5 shadow-[0_2px_8px_rgba(14,18,30,0.06)] sm:min-h-22 sm:flex-nowrap sm:gap-x-5 sm:py-4 short:min-h-14 short:flex-nowrap short:py-1.5">
          <div className="flex shrink-0 items-center lg:w-44">
            <SoundToggleButton
              isOn={isSoundOn}
              onToggle={toggleSound}
              className="flex sm:hidden"
            />
            <span className="hidden rounded-full bg-[#eaedf5] px-3 py-1 text-xs font-bold whitespace-nowrap text-[#323b55] sm:inline-flex 2xl:text-base">
              ข้อ {questionNumber} / {totalQuestions}
            </span>
          </div>

          <h1
            className={`order-last mx-auto max-w-3xl min-w-0 basis-full text-center leading-snug font-bold text-balance wrap-anywhere whitespace-pre-line text-[#1f2433] sm:order-0 sm:flex-1 2xl:max-w-5xl short:order-0 short:flex-1 ${questionTextClass}`}
          >
            {question.text}
          </h1>

          <div className="flex shrink-0 items-center justify-end gap-2.5 lg:w-44">
            <SoundToggleButton
              isOn={isSoundOn}
              onToggle={toggleSound}
              className="hidden sm:flex"
            />
            <FullscreenButton className="hidden h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#323b55] text-white shadow-sm transition hover:bg-[#272f45] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#323b55] active:scale-95 sm:flex" />

            <UserProfileMenu />
          </div>
        </header>

        {/* Question Image, then Timer | Answers Count | Status | Action, then the Answer Grid */}
        {/* ข้อที่ไม่มีรูปบนมือถือ: คำตอบขยายเต็มถึงขอบล่าง ส่วน iPad ขึ้นไปใช้ขนาดปกติและอยู่กลางจอ */}
        <main
          className={`flex min-h-64 flex-1 flex-col items-center justify-center-safe gap-3 overflow-y-auto py-3 sm:gap-4 sm:px-4 sm:py-4 short:gap-2.5 short:py-2 ${
            hasImage ? "px-3" : "px-2 pb-2"
          }`}
        >
          {/* รูปใช้สัดส่วนของตัวเอง จำกัดทั้งกว้างและสูง เพื่อให้คำตอบยังอยู่ในจอเดียวกัน */}
          {hasImage && (
            <img
              src={resolveUploadImageUrl(question.imageUrl)}
              alt={question.text}
              onClick={() => setViewedQuestionId(question.id)}
              className="max-h-[26dvh] min-h-20 max-w-[min(100%,28rem)] cursor-zoom-in rounded-lg border-4 border-[#323b55] bg-[#323b55] object-contain shadow-[0_12px_30px_rgba(16,24,40,0.18)] sm:max-h-[32dvh] sm:max-w-[min(100%,32rem)] 2xl:max-w-[min(100%,44rem)] beside:max-h-[36dvh]"
            />
          )}

          {/* Utility strip below the image, or directly under the question when there is none */}
          <div className="flex w-full max-w-4xl shrink-0 flex-wrap items-center justify-between gap-2 sm:gap-3 2xl:max-w-6xl beside:flex-nowrap beside:gap-5">
            <div
              aria-label={`เวลาที่เหลือ ${timeLeft} วินาที`}
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 font-['Fredoka','Anuphan',system-ui,sans-serif] text-2xl font-bold text-white tabular-nums shadow-[0_6px_16px_rgba(50,59,85,0.34)] transition-colors sm:h-20 sm:w-20 sm:text-4xl 2xl:h-28 2xl:w-28 2xl:border-4 2xl:text-5xl short:h-14 short:w-14 short:text-2xl ${
                timeLeft <= 5
                  ? "border-rose-300 bg-[#e21b3c]"
                  : "border-[#a89772] bg-[#323b55]"
              }`}
            >
              {timeLeft}
            </div>

            <div className="shrink-0 text-center">
              <p className="font-['Fredoka','Anuphan',system-ui,sans-serif] text-3xl leading-none font-bold text-[#1f1f24] tabular-nums sm:text-5xl 2xl:text-7xl short:text-3xl">
                {answersCount}
              </p>
              <p className="mt-1 text-xs font-bold text-[#3f3f4a] sm:text-base short:text-xs">
                คำตอบ
              </p>
            </div>

            {hasImage && (
              <button
                type="button"
                onClick={() => setViewedQuestionId(question.id)}
                aria-label="ดูรูปขนาดใหญ่"
                className="inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md border border-[#c5ccdc] bg-white px-3 text-sm font-bold text-[#323b55] transition hover:bg-[#f0f3fa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#323b55]"
              >
                <Expand aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span className={isAdmin ? "hidden sm:inline" : ""}>ดูรูป</span>
              </button>
            )}

            {(isSubmitting || hasAnswered || correctChoice) && (
              <div className="order-last flex basis-full justify-center beside:order-0 beside:min-w-0 beside:basis-auto">
                <div
                  role="status"
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#323b55] px-4 py-2 text-sm font-bold text-white shadow-sm sm:px-5"
                >
                  {correctChoice ? (
                    <>
                      <CheckCircle2
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 text-emerald-300"
                      />
                      <span className="wrap-anywhere">
                        คำตอบที่ถูกต้องคือ {correctChoice.text}
                      </span>
                    </>
                  ) : isSubmitting ? (
                    <>
                      <Loader2
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 animate-spin text-amber-300"
                      />
                      <span>กำลังส่งคำตอบ...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 text-emerald-300"
                      />
                      <span>
                        บันทึกคำตอบแล้ว รอทุกคนตอบครบหรือหมดเวลาเพื่อดูคะแนน...
                      </span>
                    </>
                  )}
                </div>
              </div>
            )}

            {isAdmin ? (
              <div className="flex shrink-0 gap-2.5">
                <button
                  type="button"
                  onClick={skipQuestion}
                  className="min-h-11 cursor-pointer rounded-md bg-[#1b70c2] px-4 text-sm font-bold text-white shadow-[0_3px_0_#114a82] transition hover:bg-[#175fa6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1368ce] active:translate-y-px active:shadow-[0_2px_0_#114a82]"
                >
                  ข้าม
                </button>
                <EndGameButton onClick={() => setIsEndGameModalOpen(true)} />
              </div>
            ) : (
              <span className="shrink-0 rounded-full bg-[#eaedf5] px-3 py-1 text-xs font-bold text-[#323b55] sm:hidden">
                ข้อ {questionNumber}/{totalQuestions}
              </span>
            )}
          </div>

          {/* Four-Color Answer Grid: one column on portrait phones, 2x2 on wider screens */}
          <section
            aria-label="ตัวเลือกคำตอบ"
            className={`flex w-full shrink-0 flex-col ${hasImage ? "" : "grow sm:grow-0 short:grow"}`}
          >
            <div className="grid grow grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-3.5 short:grid-cols-2 short:gap-2.5 beside:grid-cols-2">
              {question.choices.map((choice) => {
                const theme =
                  CHOICE_THEMES[choice.choiceIndex % CHOICE_THEMES.length];
                const isSelected =
                  (hasAnswered && myAnswer.choiceId === choice.id) ||
                  (isSubmitting && pendingChoiceId === choice.id);
                const isCorrect = correctChoice?.id === choice.id;
                const isDimmed = correctChoice
                  ? !isCorrect
                  : (hasAnswered || isSubmitting) && !isSelected;

                return (
                  <button
                    key={choice.id}
                    type="button"
                    disabled={
                      hasAnswered || isSubmitting || isRevealed || timeLeft <= 0
                    }
                    onClick={() => submitAnswer(question.id, choice.id)}
                    className={`flex min-h-14 w-full touch-manipulation items-center justify-between gap-4 rounded-md px-4 py-2.5 text-left text-white transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f1f24] sm:min-h-24 sm:px-6 sm:py-4 2xl:min-h-32 short:min-h-13 short:py-2 ${theme.bgClass} ${theme.shadowClass} ${
                      hasAnswered || isSubmitting
                        ? "cursor-default"
                        : "cursor-pointer active:translate-y-0.5"
                    } ${isDimmed ? "opacity-45" : "opacity-100"} ${
                      isSelected || isCorrect ? "ring-4 ring-white" : ""
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-3 sm:gap-4">
                      {renderShape(theme.shape)}
                      <span className="min-w-0 text-lg leading-snug font-bold wrap-anywhere drop-shadow-[0_1px_1px_rgba(0,0,0,0.3)] sm:text-2xl 2xl:text-3xl short:text-base">
                        {choice.text}
                      </span>
                    </span>
                    {isCorrect && (
                      <CheckCircle2
                        aria-label="คำตอบที่ถูกต้อง"
                        className="h-8 w-8 shrink-0 sm:h-10 sm:w-10 short:h-7 short:w-7"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        </main>
      </div>

      {hasImage && !isRevealed && viewedQuestionId === question.id && (
        <QuestionImageModal
          imageUrl={resolveUploadImageUrl(question.imageUrl)}
          alt={question.text}
          timeLeft={timeLeft}
          onClose={() => setViewedQuestionId(null)}
        />
      )}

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
