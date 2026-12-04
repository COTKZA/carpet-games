import ScoreHeader from "@/components/layout/users/Score";
import { useGameSession } from "@/contexts/GameSessionProvider";
import { useUserRoomLeaderboard } from "@/services/users/rooms.service";
import { Maximize2, Volume2 } from "lucide-react";
import type { ReactNode } from "react";

interface ScoreContainerProps {
  children: ReactNode;
}

function ScoreContaniner({ children }: ScoreContainerProps) {
  const { code, scoreboard } = useGameSession();
  const { data: fallback } = useUserRoomLeaderboard(code);

  const currentQuestionNumber =
    scoreboard?.questionNumber ?? fallback?.room.currentQuestionNumber ?? 0;
  const totalQuestions =
    scoreboard?.totalQuestions ?? fallback?.room.totalQuestions ?? 0;

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen().catch(() => {});
    } else {
      void document.exitFullscreen().catch(() => {});
    }
  };

  return (
    <div className="relative flex min-h-dvh w-full flex-col overflow-x-clip bg-[#262d42] font-['Anuphan',system-ui,sans-serif] text-white antialiased selection:bg-[#323b55] selection:text-white">
      {/* Shared The Carpet Maker geometric backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute inset-0 bg-[#323b55] [clip-path:polygon(0_0,30%_0,54%_100%,0_100%)] opacity-90" />
        <div className="absolute top-[-20%] right-[-14%] h-[74vw] max-h-205 min-h-100 w-[74vw] max-w-205 min-w-100 rounded-full bg-[#414c6d]/85 shadow-[0_24px_80px_rgba(14,18,30,0.38)]" />
        <svg aria-hidden="true" className="absolute inset-0 h-full w-full">
          <defs>
            <pattern
              id="carpet-weave-score"
              width="40"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              <g
                fill="none"
                stroke="#ffffff"
                strokeOpacity="0.035"
                strokeWidth="1.25"
              >
                <path d="M0 20 L20 0 L40 20 L20 40 Z" />
                <path d="M10 30 L30 10 M10 10 L30 30" />
              </g>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#carpet-weave-score)" />
        </svg>
      </div>

      <ScoreHeader />

      <main className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-4 py-6 sm:px-6">
        {children}
      </main>

      {/* Grounded bottom status bar matching reference */}
      <footer className="relative z-20 border-t border-white/10 bg-[#1a2030]/92 px-4 py-2.5 text-xs font-semibold text-white/85 sm:px-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <span className="tabular-nums">
            ข้อ {currentQuestionNumber} / {totalQuestions}
          </span>

          <span className="truncate text-center text-white/90">
            Carpet Games • รหัสห้อง {code}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="เสียงประกอบ"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-white/80 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
            >
              <Volume2 aria-hidden="true" className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label="ขยายเต็มหน้าจอ"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-white/80 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
            >
              <Maximize2 aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default ScoreContaniner;
