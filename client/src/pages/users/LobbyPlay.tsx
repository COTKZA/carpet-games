import LobbyContaniner from "@/layouts/users/LobbyContaniner";

interface LobbyPlayer {
  id: string;
  name: string;
  department: string;
  avatarBg: string;
  isCurrentUser?: boolean;
}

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

const LobbyPlay = () => {
  return (
    <LobbyContaniner>
      {/* Waiting status indicator */}
      <div className="mt-1 flex justify-center">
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
    </LobbyContaniner>
  );
};

export default LobbyPlay;
