import { useGameSession } from "@/contexts/GameSessionProvider";
import LobbyHeader from "@/pages/users/Lobby";
import { useUserRoomDetail } from "@/services/users/rooms.service";
import { Volume2 } from "lucide-react";
import type { ReactNode } from "react";

interface LobbyContainerProps {
  children: ReactNode;
}

function LobbyContaniner({ children }: LobbyContainerProps) {
  const { code, lobby } = useGameSession();
  const { data: roomDetail } = useUserRoomDetail(code);

  const playerCount = lobby?.playerCount ?? roomDetail?.playerCount ?? 0;
  const displayCode = lobby?.room.code ?? roomDetail?.code ?? code;

  return (
    <div className="relative flex min-h-dvh w-full flex-col overflow-x-clip bg-[#262d42] font-['Anuphan',system-ui,sans-serif] text-white antialiased selection:bg-[#323b55] selection:text-white">
      {/* Atmospheric The Carpet Maker lobby backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute inset-0 bg-[#323b55] [clip-path:polygon(0_0,34%_0,58%_100%,0_100%)] opacity-90" />
        <div className="absolute -top-24 -left-16 h-80 w-80 rounded-full bg-[#4b587d]/35 blur-2xl sm:h-105 sm:w-105" />
        <div className="absolute top-[22%] right-[10%] h-56 w-56 rounded-full bg-[#6d7da8]/25 blur-xl sm:h-72 sm:w-72" />
        <div className="absolute -right-24 -bottom-28 h-96 w-96 rounded-full bg-[#414c6d]/60" />

        {/* Subtle woven-carpet & starlight texture */}
        <svg aria-hidden="true" className="absolute inset-0 h-full w-full">
          <defs>
            <pattern
              id="carpet-weave-lobby"
              width="40"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              <g
                fill="none"
                stroke="#ffffff"
                strokeOpacity="0.04"
                strokeWidth="1.2"
              >
                <path d="M0 20 L20 0 L40 20 L20 40 Z" />
              </g>
              <circle cx="8" cy="8" r="1" fill="#ffffff" fillOpacity="0.16" />
              <circle
                cx="30"
                cy="26"
                r="0.8"
                fill="#ffffff"
                fillOpacity="0.12"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#carpet-weave-lobby)" />
        </svg>
      </div>

      <LobbyHeader />

      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-6 sm:px-6 lg:px-8">
        {children}
      </main>

      {/* Bottom Utility Footer */}
      <footer className="relative z-10 mx-auto w-full max-w-6xl px-4 pb-6 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/12 pt-4 text-xs font-medium text-white/80 sm:text-sm">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              aria-label="เสียงประกอบล็อบบี้"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-[#1e2436]/80 text-white transition hover:bg-[#1e2436] focus-visible:outline-2 focus-visible:outline-white"
            >
              <Volume2 aria-hidden="true" className="h-4 w-4" />
            </button>
            <span>เตรียมตัวให้พร้อม คำถามจะเริ่มขึ้นทันทีเมื่อผู้จัดกดเริ่ม</span>
          </div>

          <p className="font-semibold text-white/90 tabular-nums">
            ผู้เข้าร่วม {playerCount} คน • ห้อง {displayCode}
          </p>
        </div>
      </footer>
    </div>
  );
}

export default LobbyContaniner;
