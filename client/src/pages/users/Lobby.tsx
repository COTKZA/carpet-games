import cmtLogo from "@/assets/cmt-logo.png";
import {
  ArrowLeft,
  Clock,
  Gamepad2,
  LockOpen,
  Play,
  Users,
} from "lucide-react";

const LOBBY_HEADER_INFO = {
  roomCode: "RM-101",
  gameTitle: "ทายลายพรมในตำนาน",
  rounds: "15 ข้อ",
  duration: "10 นาที",
  playerCount: 12,
};

const Lobby = () => {
  return (
    <header className="relative z-20 mx-auto w-full max-w-6xl px-4 pt-6 sm:px-6 lg:px-8">
      {/* Top Room Banner matching Kahoot lobby top card */}
      <div className="flex flex-col items-center">
        <div className="flex w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white text-[#1f2433] shadow-[0_16px_40px_rgba(14,18,30,0.38)] sm:flex-row">
          {/* Left: Game title & session metadata */}
          <div className="flex flex-1 flex-col justify-center border-b border-[#e8ebf4] px-5 py-4 sm:border-r sm:border-b-0 sm:px-6">
            <p className="text-xs font-semibold text-[#475375]">
              ห้องกิจกรรมที่เข้าร่วม
            </p>
            <h1 className="mt-0.5 text-lg font-bold text-[#1f2433] sm:text-xl">
              {LOBBY_HEADER_INFO.gameTitle}
            </h1>
            <div className="mt-2 flex items-center gap-4 text-xs font-semibold text-[#525a6e]">
              <span className="inline-flex items-center gap-1.5">
                <Gamepad2
                  aria-hidden="true"
                  className="h-3.5 w-3.5 text-[#323b55]"
                />
                {LOBBY_HEADER_INFO.rounds}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock
                  aria-hidden="true"
                  className="h-3.5 w-3.5 text-[#323b55]"
                />
                {LOBBY_HEADER_INFO.duration}
              </span>
            </div>
          </div>

          {/* Right: Bold Room Code block */}
          <div className="flex flex-col items-center justify-center bg-[#f4f6fb] px-6 py-4 sm:min-w-52">
            <span className="text-xs font-bold tracking-wide text-[#475375]">
              รหัสห้องเกม
            </span>
            <p className="mt-0.5 font-['Fredoka','Anuphan',system-ui,sans-serif] text-3xl font-bold tracking-wider text-[#1f2433] tabular-nums sm:text-4xl">
              {LOBBY_HEADER_INFO.roomCode}
            </p>
          </div>
        </div>
      </div>

      {/* Center Action Row: Leave & Player count | Carpet Games! | Lock & Start */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            aria-label="ออกจากห้องล็อบบี้"
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-[#1e2436]/80 px-3.5 text-xs font-bold text-white transition hover:bg-[#1e2436] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:text-sm"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            <span>ออกจากห้อง</span>
          </button>

          <div className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/15 bg-[#1e2436]/85 px-3.5 text-sm font-bold text-white tabular-nums">
            <Users aria-hidden="true" className="h-4 w-4 text-[#b8c2dc]" />
            <span>{LOBBY_HEADER_INFO.playerCount}</span>
          </div>
        </div>

        <div className="order-first flex w-full justify-center sm:order-0 sm:w-auto">
          <img
            src={cmtLogo}
            alt="The Carpet Maker"
            className="h-12 w-auto object-contain drop-shadow-[0_3px_10px_rgba(10,14,26,0.35)] sm:h-14"
          />
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            aria-label="สถานะเปิดรับผู้เล่น"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg bg-white text-[#1f2433] shadow-[0_4px_0_#cfd5e4] transition hover:bg-[#f2f4fa] active:translate-y-0.5 active:shadow-[0_2px_0_#cfd5e4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <LockOpen aria-hidden="true" className="h-4 w-4" />
          </button>

          <button
            type="button"
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-white px-5 text-sm font-bold text-[#1f2433] shadow-[0_4px_0_#cfd5e4] transition hover:bg-[#f2f4fa] active:translate-y-0.5 active:shadow-[0_2px_0_#cfd5e4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <Play aria-hidden="true" className="h-4 w-4 fill-current" />
            <span>เริ่มเกม</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Lobby;
