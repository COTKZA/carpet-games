import cmtLogo from "@/assets/cmt-logo.png";
import GameContaniner from "@/layouts/users/GameContaniner";
import { Maximize2 } from "lucide-react";

interface AnswerChoice {
  id: string;
  label: string;
  shape: "triangle" | "diamond" | "circle" | "square";
  bgClass: string;
  shadowClass: string;
}

const QUESTION = {
  number: 1,
  total: 15,
  text: "พรมทอมือของ The Carpet Maker เริ่มก่อตั้งขึ้นในปี พ.ศ. ใด?",
  timeLeft: 19,
  answersCount: 0,
};

const ANSWER_CHOICES: AnswerChoice[] = [
  {
    id: "a",
    label: "พ.ศ. 2534",
    shape: "triangle",
    bgClass: "bg-[#e21b3c] hover:bg-[#cc1635]",
    shadowClass: "shadow-[0_4px_0_#a8112a] active:shadow-[0_2px_0_#a8112a]",
  },
  {
    id: "b",
    label: "พ.ศ. 2538",
    shape: "diamond",
    bgClass: "bg-[#1368ce] hover:bg-[#0f5bb5]",
    shadowClass: "shadow-[0_4px_0_#0c4994] active:shadow-[0_2px_0_#0c4994]",
  },
  {
    id: "c",
    label: "พ.ศ. 2542",
    shape: "circle",
    bgClass: "bg-[#d89e00] hover:bg-[#c28d00]",
    shadowClass: "shadow-[0_4px_0_#a17500] active:shadow-[0_2px_0_#a17500]",
  },
  {
    id: "d",
    label: "พ.ศ. 2547",
    shape: "square",
    bgClass: "bg-[#26890c] hover:bg-[#1f7409]",
    shadowClass: "shadow-[0_4px_0_#195c07] active:shadow-[0_2px_0_#195c07]",
  },
];

const renderShape = (shape: AnswerChoice["shape"]) => {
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
  return (
    <GameContaniner>
      {/* Top Question Header Bar */}
      <header className="relative flex min-h-18 items-center justify-center border-b border-[#dfe3ee] bg-white px-14 py-4 shadow-[0_2px_8px_rgba(14,18,30,0.06)] sm:min-h-22 sm:px-20">
        <span className="absolute left-4 hidden rounded-full bg-[#eaedf5] px-3 py-1 text-xs font-bold text-[#323b55] sm:inline-flex">
          ข้อ {QUESTION.number} / {QUESTION.total}
        </span>

        <h1 className="max-w-4xl text-center text-xl leading-snug font-bold text-[#1f2433] sm:text-3xl">
          {QUESTION.text}
        </h1>

        <button
          type="button"
          aria-label="ขยายเต็มหน้าจอ"
          className="absolute right-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#323b55] text-white shadow-sm transition hover:bg-[#272f45] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#323b55]"
        >
          <Maximize2 aria-hidden="true" className="h-4 w-4" />
        </button>
      </header>

      {/* Center Arena: Timer | Media Frame | Skip & Answers Count */}
      <main className="relative flex flex-1 flex-col justify-between">
        <div className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col items-center justify-center gap-6 px-4 py-6 md:grid md:grid-cols-[150px_1fr_150px] md:items-center md:gap-4 lg:grid-cols-[180px_1fr_180px] lg:px-8">
          {/* Mobile top utility strip (Timer + Answers + Skip) */}
          <div className="flex w-full items-center justify-between md:hidden">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#a89772] bg-[#323b55] font-['Fredoka','Anuphan',system-ui,sans-serif] text-2xl font-bold text-white tabular-nums shadow-[0_6px_16px_rgba(50,59,85,0.34)]">
              {QUESTION.timeLeft}
            </div>

            <div className="text-center">
              <p className="font-['Fredoka','Anuphan',system-ui,sans-serif] text-3xl leading-none font-bold text-[#1f1f24] tabular-nums">
                {QUESTION.answersCount}
              </p>
              <p className="mt-1 text-xs font-bold text-[#3f3f4a]">คำตอบ</p>
            </div>

            <button
              type="button"
              className="cursor-pointer rounded-md bg-[#2589e8] px-4 py-2 text-sm font-bold text-white shadow-[0_3px_0_#1467b8] transition hover:bg-[#1b7ad4] active:translate-y-px active:shadow-[0_2px_0_#1467b8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1368ce]"
            >
              ข้าม
            </button>
          </div>

          {/* Desktop Left Column: Circular Countdown Timer */}
          <div className="hidden items-center justify-center md:flex">
            <div
              aria-label={`เวลาที่เหลือ ${QUESTION.timeLeft} วินาที`}
              className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-[#a89772]/80 bg-[#323b55] font-['Fredoka','Anuphan',system-ui,sans-serif] text-4xl font-bold text-white tabular-nums shadow-[0_8px_22px_rgba(50,59,85,0.35)] lg:h-28 lg:w-28 lg:text-[42px]"
            >
              {QUESTION.timeLeft}
            </div>
          </div>

          {/* Center Media / Question Visual Banner */}
          <div className="flex w-full items-center justify-center">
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

              <div className="relative z-10 flex items-center justify-center px-8">
                <img
                  src={cmtLogo}
                  alt="The Carpet Maker"
                  className="max-h-28 w-auto max-w-[85%] object-contain drop-shadow-[0_4px_14px_rgba(10,14,26,0.35)] sm:max-h-36"
                />
              </div>
            </div>
          </div>

          {/* Desktop Right Column: Skip Button & Answers Counter */}
          <div className="relative hidden h-full flex-col items-center justify-center md:flex">
            <button
              type="button"
              className="absolute top-0 right-0 cursor-pointer rounded-md bg-[#2589e8] px-5 py-2 text-sm font-bold text-white shadow-[0_3px_0_#1467b8] transition hover:bg-[#1b7ad4] active:translate-y-px active:shadow-[0_2px_0_#1467b8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1368ce]"
            >
              ข้าม
            </button>

            <div className="text-center">
              <p className="font-['Fredoka','Anuphan',system-ui,sans-serif] text-4xl leading-none font-bold text-[#1f1f24] tabular-nums lg:text-5xl">
                {QUESTION.answersCount}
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
            {ANSWER_CHOICES.map((choice) => (
              <button
                key={choice.id}
                type="button"
                className={`flex min-h-20 w-full cursor-pointer items-center gap-4 rounded-md px-5 py-4 text-left text-white transition-all active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f1f24] sm:min-h-24 sm:px-6 ${choice.bgClass} ${choice.shadowClass}`}
              >
                {renderShape(choice.shape)}
                <span className="text-lg font-bold tracking-wide drop-shadow-[0_1px_1px_rgba(0,0,0,0.22)] sm:text-2xl">
                  {choice.label}
                </span>
              </button>
            ))}
          </div>
        </section>
      </main>
    </GameContaniner>
  );
};

export default Game;
