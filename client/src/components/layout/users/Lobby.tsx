import LobbyContaniner from "@/layouts/users/LobbyContaniner";
import {
  ArrowLeft,
  Clock,
  Gamepad2,
  LockOpen,
  Play,
  Users,
  Volume2,
} from "lucide-react";

interface LobbyPlayer {
  id: string;
  name: string;
  department: string;
  avatarBg: string;
  isCurrentUser?: boolean;
}

const LOBBY_INFO = {
  roomCode: "RM-101",
  gameTitle: "ทายลายพรมในตำนาน",
  rounds: "15 ข้อ",
  duration: "10 นาที",
};

const LOBBY_PLAYERS: LobbyPlayer[] = [
  {
    id: "p-1",
    name: "ชัชวาล ว.",
    department: "ออกแบบและผลิตพรม",
    avatarBg: "bg-[#6d28d9]",
    isCurrentUser: true,
  },
  {
    id: "p-2",
    name: "พิมพ์ชนก ส.",
    department: "ออกแบบลายพรม",
    avatarBg: "bg-[#e11d48]",
  },
  {
    id: "p-3",
    name: "ธนากร พ.",
    department: "ควบคุมคุณภาพ",
    avatarBg: "bg-[#0284c7]",
  },
  {
    id: "p-4",
    name: "กมลวรรณ จ.",
    department: "ฝ่ายบุคคล",
    avatarBg: "bg-[#059669]",
  },
  {
    id: "p-5",
    name: "ณัฐพล ร.",
    department: "วิศวกรรมโรงงาน",
    avatarBg: "bg-[#d97706]",
  },
  {
    id: "p-6",
    name: "ศิริพร ม.",
    department: "ย้อมสีเส้นด้าย",
    avatarBg: "bg-[#db2777]",
  },
  {
    id: "p-7",
    name: "อนุชา ท.",
    department: "คลังสินค้า",
    avatarBg: "bg-[#0d9488]",
  },
  {
    id: "p-8",
    name: "วิภาดา ก.",
    department: "บัญชีและการเงิน",
    avatarBg: "bg-[#4f46e5]",
  },
  {
    id: "p-9",
    name: "ธีรภัทร น.",
    department: "ไอทีและระบบ",
    avatarBg: "bg-[#2563eb]",
  },
  {
    id: "p-10",
    name: "สุนิสา บ.",
    department: "ประสานงานขาย",
    avatarBg: "bg-[#ea580c]",
  },
  {
    id: "p-11",
    name: "ปกรณ์ ล.",
    department: "ทอพรม Hand-Tufted",
    avatarBg: "bg-[#16a34a]",
  },
  {
    id: "p-12",
    name: "อรอุมา ช.",
    department: "ตรวจสอบมาตรฐาน",
    avatarBg: "bg-[#9333ea]",
  },
];

const Lobby = () => {
  return (
    <LobbyContaniner>
      {/* Top Room Banner matching Kahoot lobby top card */}
      <header className="flex flex-col items-center">
        <div className="flex w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white text-[#1f1f24] shadow-[0_16px_40px_rgba(16,4,40,0.36)] sm:flex-row">
          {/* Left: Game title & session metadata */}
          <div className="flex flex-1 flex-col justify-center border-b border-[#ece8f5] px-5 py-4 sm:border-r sm:border-b-0 sm:px-6">
            <p className="text-xs font-semibold text-[#5a32a3]">
              ห้องกิจกรรมที่เข้าร่วม
            </p>
            <h1 className="mt-0.5 text-lg font-bold text-[#1f1f24] sm:text-xl">
              {LOBBY_INFO.gameTitle}
            </h1>
            <div className="mt-2 flex items-center gap-4 text-xs font-semibold text-[#5c5c6b]">
              <span className="inline-flex items-center gap-1.5">
                <Gamepad2
                  aria-hidden="true"
                  className="h-3.5 w-3.5 text-[#46178f]"
                />
                {LOBBY_INFO.rounds}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock
                  aria-hidden="true"
                  className="h-3.5 w-3.5 text-[#46178f]"
                />
                {LOBBY_INFO.duration}
              </span>
            </div>
          </div>

          {/* Right: Bold Room Code block */}
          <div className="flex flex-col items-center justify-center bg-[#f7f4ff] px-6 py-4 sm:min-w-52">
            <span className="text-xs font-bold tracking-wide text-[#5a32a3]">
              รหัสห้องเกม
            </span>
            <p className="mt-0.5 font-['Fredoka','Anuphan',system-ui,sans-serif] text-3xl font-bold tracking-wider text-[#1f1f24] tabular-nums sm:text-4xl">
              {LOBBY_INFO.roomCode}
            </p>
          </div>
        </div>
      </header>

      {/* Center Action Row: Player count | Carpet Games! brand | Lock & Start */}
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
            <span>{LOBBY_PLAYERS.length}</span>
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

      {/* Waiting indicator */}
      <div className="mt-7 flex justify-center">
        <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-[#240a52]/65 px-5 py-2 text-xs font-semibold text-white/95 sm:text-sm">
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400"
          />
          <span>กำลังรอผู้เข้าร่วมคนอื่นและรอผู้จัดเริ่มเกม...</span>
        </div>
      </div>

      {/* Joined Players Roster Grid */}
      <section
        aria-label="รายชื่อผู้เล่นในห้อง"
        className="mt-7 flex flex-1 flex-col justify-center"
      >
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-3.5">
          {LOBBY_PLAYERS.map((player) => {
            const initial = player.name.trim().charAt(0).toUpperCase();

            return (
              <div
                key={player.id}
                className={`inline-flex items-center gap-3 rounded-xl border px-4 py-2.5 shadow-[0_8px_22px_rgba(14,3,36,0.28)] transition hover:-translate-y-0.5 ${
                  player.isCurrentUser
                    ? "border-white/70 bg-[#5b21b6]/90 ring-2 ring-white/25"
                    : "border-white/12 bg-[#250a54]/75 hover:bg-[#2d0d66]/85"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/40 text-sm font-bold text-white shadow-sm ${player.avatarBg}`}
                >
                  {initial}
                </span>

                <div className="min-w-0 text-left">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white sm:text-base">
                      {player.name}
                    </span>
                    {player.isCurrentUser && (
                      <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-[#3b1280]">
                        คุณ
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] font-medium text-white/75">
                    {player.department}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom Utility Footer */}
      <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/12 pt-4 text-xs font-medium text-white/80 sm:text-sm">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            aria-label="เสียงประกอบล็อบบี้"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-[#240a52]/70 text-white transition hover:bg-[#240a52]/95 focus-visible:outline-2 focus-visible:outline-white"
          >
            <Volume2 aria-hidden="true" className="h-4 w-4" />
          </button>
          <span>เตรียมตัวให้พร้อม คำถามจะเริ่มขึ้นทันทีเมื่อผู้จัดกดเริ่ม</span>
        </div>

        <p className="font-semibold text-white/90">
          ผู้เข้าร่วม {LOBBY_PLAYERS.length} คน • ห้อง {LOBBY_INFO.roomCode}
        </p>
      </footer>
    </LobbyContaniner>
  );
};

export default Lobby;
