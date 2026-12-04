import ResultHeader from "@/components/layout/users/Result";
import { useGameSession } from "@/contexts/GameSessionProvider";
import { Maximize2, Volume2 } from "lucide-react";
import type { ReactNode } from "react";

interface ResultContainerProps {
  children: ReactNode;
}

const CONFETTI_PIECES = [
  { left: "6%", top: "8%", color: "bg-amber-300", shape: "h-2.5 w-4 rotate-12" },
  { left: "14%", top: "18%", color: "bg-rose-400", shape: "h-3 w-3 rounded-full" },
  { left: "22%", top: "6%", color: "bg-sky-300", shape: "h-2 w-4 -rotate-24" },
  { left: "31%", top: "14%", color: "bg-emerald-300", shape: "h-2.5 w-2.5 rotate-45" },
  { left: "40%", top: "9%", color: "bg-pink-400", shape: "h-2 w-3.5 rotate-30" },
  { left: "58%", top: "7%", color: "bg-amber-400", shape: "h-2.5 w-2.5 rounded-full" },
  { left: "67%", top: "15%", color: "bg-cyan-300", shape: "h-2 w-4 -rotate-15" },
  { left: "76%", top: "9%", color: "bg-rose-400", shape: "h-2.5 w-3.5 rotate-45" },
  { left: "85%", top: "19%", color: "bg-emerald-400", shape: "h-2.5 w-2.5 rounded-full" },
  { left: "92%", top: "10%", color: "bg-amber-300", shape: "h-2 w-4 -rotate-30" },
  { left: "10%", top: "36%", color: "bg-slate-300", shape: "h-2 w-3 rotate-45" },
  { left: "88%", top: "34%", color: "bg-sky-400", shape: "h-2.5 w-2.5 rotate-12" },
  { left: "18%", top: "54%", color: "bg-amber-300", shape: "h-2 w-3.5 -rotate-18" },
  { left: "82%", top: "52%", color: "bg-pink-400", shape: "h-2.5 w-2.5 rounded-full" },
];

function ResultContaniner({ children }: ResultContainerProps) {
  const { code } = useGameSession();

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen().catch(() => {});
    } else {
      void document.exitFullscreen().catch(() => {});
    }
  };

  return (
    <div className="relative flex min-h-dvh w-full flex-col overflow-x-clip bg-[#262d42] font-['Anuphan',system-ui,sans-serif] text-white antialiased selection:bg-[#323b55] selection:text-white">
      {/* Celebratory The Carpet Maker geometric backdrop + confetti */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute inset-0 bg-[#323b55] [clip-path:polygon(0_0,30%_0,54%_100%,0_100%)] opacity-90" />
        <div className="absolute top-[-18%] right-[-12%] h-[72vw] max-h-200 min-h-95 w-[72vw] max-w-200 min-w-95 rounded-full bg-[#414c6d]/85 shadow-[0_24px_80px_rgba(14,18,30,0.38)]" />

        {/* Subtle woven-carpet background pattern */}
        <svg aria-hidden="true" className="absolute inset-0 h-full w-full">
          <defs>
            <pattern
              id="carpet-weave-result"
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
          <rect width="100%" height="100%" fill="url(#carpet-weave-result)" />
        </svg>

        {/* Celebratory confetti accents */}
        {CONFETTI_PIECES.map((piece, index) => (
          <span
            key={index}
            style={{ left: piece.left, top: piece.top }}
            className={`absolute opacity-85 ${piece.color} ${piece.shape}`}
          />
        ))}
      </div>

      <ResultHeader />

      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col justify-end px-4 pt-8 pb-6 sm:px-6 sm:pt-10">
        {children}
      </main>

      {/* Bottom status bar matching reference */}
      <footer className="relative z-20 border-t border-white/10 bg-[#1a2030]/92 px-4 py-2.5 text-xs font-semibold text-white/85 sm:px-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <span>สรุปผลการแข่งขัน • ห้อง {code}</span>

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

export default ResultContaniner;
