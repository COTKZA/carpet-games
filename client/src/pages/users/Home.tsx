import UserContaniner from "@/layouts/users/UserContaniner";
import {
  Clock,
  Gamepad2,
  Lock,
  Palette,
  Play,
  ShieldAlert,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";

interface GameRoom {
  id: string;
  code: string;
  title: string;
  description: string;
  players: number;
  maxPlayers: number;
  duration: string;
  rounds: string;
  status: "open" | "upcoming";
  coverBg: string;
  coverAccent: string;
  icon: "sparkles" | "shield" | "zap" | "palette";
}

const GAME_ROOMS: GameRoom[] = [
  {
    id: "room-1",
    code: "RM-101",
    title: "ทายลายพรมในตำนาน",
    description:
      "แข่งขันตอบคำถามจากภาพลวดลายพรมเอกลักษณ์และคอลเลกชันพิเศษของ The Carpet Maker ใครตอบไวรับคะแนนโบนัสทันที",
    players: 28,
    maxPlayers: 50,
    duration: "10 นาที",
    rounds: "15 ข้อ",
    status: "open",
    coverBg: "bg-[#323b55]",
    coverAccent: "bg-[#4f5d85]",
    icon: "sparkles",
  },
  {
    id: "room-2",
    code: "RM-102",
    title: "Speed Quiz ความปลอดภัยในโรงงาน",
    description:
      "ทดสอบไหวพริบและความแม่นยำด้านมาตรฐานความปลอดภัย 5ส และขั้นตอนปฏิบัติงานประจำวันในเวลาจำกัด",
    players: 19,
    maxPlayers: 40,
    duration: "8 นาที",
    rounds: "12 ข้อ",
    status: "open",
    coverBg: "bg-[#0f766e]",
    coverAccent: "bg-[#14b8a6]",
    icon: "shield",
  },
  {
    id: "room-3",
    code: "RM-103",
    title: "จับคู่สีเส้นด้ายสายฟ้า",
    description:
      "ฝึกสายตาแยกเฉดสีเส้นด้ายและรหัสสีประจำโรงงาน ยิ่งตอบถูกต่อเนื่อง ยิ่งคูณคะแนนสะสมเพิ่มสูงสุด x3",
    players: 34,
    maxPlayers: 50,
    duration: "12 นาที",
    rounds: "20 ข้อ",
    status: "open",
    coverBg: "bg-[#b45309]",
    coverAccent: "bg-[#f59e0b]",
    icon: "palette",
  },
  {
    id: "room-4",
    code: "RM-104",
    title: "ศึกชิงเจ้าแห่งความไว ประจำเดือน",
    description:
      "กิจกรรมพิเศษรวมทุกแผนก รวบรวมคำถามรอบตัว เรื่องราวบริษัท และโจทย์ท้าทายชิงรางวัลใหญ่ประจำเดือน",
    players: 0,
    maxPlayers: 100,
    duration: "15 นาที",
    rounds: "20 ข้อ",
    status: "upcoming",
    coverBg: "bg-[#9f1239]",
    coverAccent: "bg-[#e11d48]",
    icon: "zap",
  },
];

const renderGameIcon = (icon: GameRoom["icon"]) => {
  const iconClass = "h-10 w-10 text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.25)]";
  switch (icon) {
    case "sparkles":
      return <Sparkles aria-hidden="true" className={iconClass} />;
    case "shield":
      return <ShieldAlert aria-hidden="true" className={iconClass} />;
    case "palette":
      return <Palette aria-hidden="true" className={iconClass} />;
    case "zap":
      return <Zap aria-hidden="true" className={iconClass} />;
  }
};

const Home = () => {
  const openRoomsCount = GAME_ROOMS.filter(
    (room) => room.status === "open",
  ).length;

  return (
    <UserContaniner>
      {/* Page title & active room status */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white drop-shadow-[0_2px_0_rgba(14,18,30,0.38)] sm:text-4xl">
            เลือกห้องเล่นเกม
          </h1>
          <p className="mt-1.5 text-sm text-white/85 sm:text-base">
            เลือกห้องกิจกรรมที่เปิดอยู่ด้านล่าง แล้วกดเข้าร่วมเพื่อเข้าสู่สนามแข่งขันได้ทันที
          </p>
        </div>

        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-[#1e2436]/80 px-4 py-2 text-xs font-bold text-white shadow-[0_6px_18px_rgba(14,18,30,0.28)] sm:text-sm">
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 rounded-full bg-emerald-400"
          />
          <span>เปิดให้เข้าร่วม {openRoomsCount} ห้อง</span>
        </div>
      </div>

      {/* Game room cards grid */}
      <section aria-label="รายการห้องเล่นเกม">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {GAME_ROOMS.map((room) => {
            const isOpen = room.status === "open";

            return (
              <article
                key={room.id}
                className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-[0_16px_40px_rgba(14,18,30,0.34)] transition-transform duration-200 hover:-translate-y-1"
              >
                {/* Game visual cover preview */}
                <div
                  className={`relative flex h-44 flex-col justify-between overflow-hidden p-4 ${room.coverBg}`}
                >
                  {/* Geometric game cover backdrop */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute -right-10 -bottom-12 h-40 w-40 rounded-full opacity-55 ${room.coverAccent}`}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-10 -left-10 h-32 w-32 rotate-12 rounded-3xl bg-white/10"
                  />

                  {/* Top status & room code row */}
                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold shadow-sm ${
                        isOpen
                          ? "bg-white text-[#14532d]"
                          : "bg-black/35 text-white/95"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 rounded-full ${
                          isOpen ? "bg-emerald-500" : "bg-amber-300"
                        }`}
                      />
                      {isOpen ? "เปิดให้เข้าร่วม" : "เปิดเร็วๆ นี้"}
                    </span>

                    <span className="rounded-lg bg-black/30 px-2.5 py-1 text-xs font-bold tracking-wider text-white">
                      {room.code}
                    </span>
                  </div>

                  {/* Center stylized game emblem */}
                  <div className="relative z-10 flex flex-1 items-center justify-center">
                    <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-white/25 bg-white/15 shadow-[0_10px_24px_rgba(0,0,0,0.2)]">
                      {renderGameIcon(room.icon)}
                    </div>
                  </div>
                </div>

                {/* Game details & Join button */}
                <div className="flex flex-1 flex-col p-5">
                  <h2 className="text-lg leading-snug font-bold text-[#1f1f24]">
                    {room.title}
                  </h2>

                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[#525260]">
                    {room.description}
                  </p>

                  {/* Room metadata */}
                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#e8ebf4] pt-3.5 text-xs font-semibold text-[#525a6e]">
                    <span className="inline-flex items-center gap-1.5">
                      <Users
                        aria-hidden="true"
                        className="h-3.5 w-3.5 text-[#323b55]"
                      />
                      {room.players}/{room.maxPlayers} คน
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Gamepad2
                        aria-hidden="true"
                        className="h-3.5 w-3.5 text-[#323b55]"
                      />
                      {room.rounds}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock
                        aria-hidden="true"
                        className="h-3.5 w-3.5 text-[#323b55]"
                      />
                      {room.duration}
                    </span>
                  </div>

                  {/* Primary Join CTA matching Login tactile button */}
                  <button
                    type="button"
                    disabled={!isOpen}
                    className={`mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-lg text-sm font-bold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#323b55] ${
                      isOpen
                        ? "cursor-pointer bg-[#323b55] text-white shadow-[0_4px_0_#1c2233] hover:bg-[#272f45] active:translate-y-0.5 active:shadow-[0_2px_0_#1c2233]"
                        : "cursor-not-allowed bg-[#e6e9f2] text-[#667085] shadow-[0_4px_0_#cfd5e4]"
                    }`}
                  >
                    {isOpen ? (
                      <>
                        <Play
                          aria-hidden="true"
                          className="h-4 w-4 fill-current"
                        />
                        <span>เข้าร่วม</span>
                      </>
                    ) : (
                      <>
                        <Lock aria-hidden="true" className="h-4 w-4" />
                        <span>ยังไม่เปิดให้เข้าร่วม</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </UserContaniner>
  );
};

export default Home;
