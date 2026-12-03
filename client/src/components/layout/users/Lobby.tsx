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
        <div className="flex w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white text-[#1f1f24] shadow-[0_16px_40px_rgba(16,4,40,0.36)] sm:flex-row">
          {/* Left: Game title & session metadata */}
          <div className="flex flex-1 flex-col justify-center border-b border-[#ece8f5] px-5 py-4 sm:border-r sm:border-b-0 sm:px-6">
            <p className="text-xs font-semibold text-[#5a32a3]">
              ห้องกิจกรรมที่เข้าร่วม
            </p>
            <h1 className="mt-0.5 text-lg font-bold text-[#1f1f24] sm:text-xl">
              {LOBBY_HEADER_INFO.gameTitle}
            </h1>
            <div className="mt-2 flex items-center gap-4 text-xs font-semibold text-[#5c5c6b]">
              <span className="inline-flex items-center gap-1.5">
                <Gamepad2
                  aria-hidden="true"
                  className="h-3.5 w-3.5 text-[#46178f]"
                />
                {LOBBY_HEADER_INFO.rounds}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock
                  aria-hidden="true"
                  className="h-3.5 w-3.5 text-[#46178f]"
                />
                {LOBBY_HEADER_INFO.duration}
              </span>
            </div>
          </div>

          {/* Right: Bold Room Code block */}
          <div className="flex flex-col items-center justify-center bg-[#f7f4ff] px-6 py-4 sm:min-w-52">
            <span className="text-xs font-bold tracking-wide text-[#5a32a3]">
              รหัสห้องเกม
            </span>
            <p className="mt-0.5 font-['Fredoka','Anuphan',system-ui,sans-serif] text-3xl font-bold tracking-wider text-[#1f1f24] tabular-nums sm:text-4xl">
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
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-[#240a52]/70 px-3.5 text-xs font-bold text-white transition hover:bg-[#240a52]/95 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:text-sm"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            <span>ออกจากห้อง</span>
          </button>

          <div className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/15 bg-[#240a52]/75 px-3.5 text-sm font-bold text-white tabular-nums">
            <Users aria-hidden="true" className="h-4 w-4 text-[#d8b4fe]" />
            <span>{LOBBY_HEADER_INFO.playerCount}</span>
          </div>
        </div>

        <p className="order-first w-full text-center font-['Fredoka','Anuphan',system-ui,sans-serif] text-3xl font-bold tracking-tight text-white select-none drop-shadow-[0_3px_0_rgba(24,6,56,0.35)] sm:order-none sm:w-auto sm:text-4xl">
          Carpet Games<span className="ml-0.5 inline-block -rotate-6">!</span>
        </p>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            aria-label="สถานะเปิดรับผู้เล่น"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg bg-white text-[#1f1f24] shadow-[0_4px_0_#d5cde6] transition hover:bg-[#f5f2fc] active:translate-y-[2px] active:shadow-[0_2px_0_#d5cde6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <LockOpen aria-hidden="true" className="h-4 w-4" />
          </button>

          <button
            type="button"
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-white px-5 text-sm font-bold text-[#1f1f24] shadow-[0_4px_0_#d5cde6] transition hover:bg-[#f5f2fc] active:translate-y-[2px] active:shadow-[0_2px_0_#d5cde6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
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
