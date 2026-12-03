import ScoreContaniner from "@/layouts/users/ScoreContaniner";
import {
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Crown,
  Trophy,
} from "lucide-react";
import { useState } from "react";

interface LeaderboardEntry {
  id: string;
  rank: number;
  name: string;
  department: string;
  score: number;
  avatarBg: string;
  climbed?: boolean;
  isCurrentUser?: boolean;
}

const PAGE_SIZE = 5;

const LEADERBOARD_PLAYERS: LeaderboardEntry[] = [
  {
    id: "u-1",
    rank: 1,
    name: "พิมพ์ชนก สุวรรณ",
    department: "ออกแบบลายพรม",
    score: 6215,
    avatarBg: "bg-[#d97706]",
  },
  {
    id: "u-2",
    rank: 2,
    name: "ชัชวาล วัฒนากูล",
    department: "ออกแบบและผลิตพรม",
    score: 5737,
    avatarBg: "bg-[#323b55]",
    isCurrentUser: true,
  },
  {
    id: "u-3",
    rank: 3,
    name: "ธนากร พงศ์ไพบูลย์",
    department: "ควบคุมคุณภาพ",
    score: 5461,
    avatarBg: "bg-[#0284c7]",
    climbed: true,
  },
  {
    id: "u-4",
    rank: 4,
    name: "กมลวรรณ จันทร์เพ็ญ",
    department: "ฝ่ายบุคคล",
    score: 4622,
    avatarBg: "bg-[#059669]",
  },
  {
    id: "u-5",
    rank: 5,
    name: "ณัฐพล รัตนโชติ",
    department: "วิศวกรรมโรงงาน",
    score: 4439,
    avatarBg: "bg-[#e11d48]",
    climbed: true,
  },
  {
    id: "u-6",
    rank: 6,
    name: "ศิริพร มณีรัตน์",
    department: "ย้อมสีเส้นด้าย",
    score: 4180,
    avatarBg: "bg-[#db2777]",
  },
  {
    id: "u-7",
    rank: 7,
    name: "อนุชา ทองคำ",
    department: "คลังสินค้า",
    score: 3945,
    avatarBg: "bg-[#0d9488]",
    climbed: true,
  },
  {
    id: "u-8",
    rank: 8,
    name: "วิภาดา กิตติศักดิ์",
    department: "บัญชีและการเงิน",
    score: 3720,
    avatarBg: "bg-[#4f46e5]",
  },
  {
    id: "u-9",
    rank: 9,
    name: "ธีรภัทร นันทวัฒน์",
    department: "ไอทีและระบบ",
    score: 3510,
    avatarBg: "bg-[#2563eb]",
    climbed: true,
  },
  {
    id: "u-10",
    rank: 10,
    name: "สุนิสา บุญมี",
    department: "ประสานงานขาย",
    score: 3290,
    avatarBg: "bg-[#ea580c]",
  },
  {
    id: "u-11",
    rank: 11,
    name: "ปกรณ์ ลิขิตวงศ์",
    department: "ทอพรม Hand-Tufted",
    score: 2980,
    avatarBg: "bg-[#16a34a]",
  },
  {
    id: "u-12",
    rank: 12,
    name: "อรอุมา ชัยเจริญ",
    department: "ตรวจสอบมาตรฐาน",
    score: 2740,
    avatarBg: "bg-[#475569]",
    climbed: true,
  },
  {
    id: "u-13",
    rank: 13,
    name: "วรพจน์ แสงทอง",
    department: "จัดส่งและโลจิสติกส์",
    score: 2495,
    avatarBg: "bg-[#0891b2]",
  },
  {
    id: "u-14",
    rank: 14,
    name: "นภัสสร เดชากุล",
    department: "การตลาด",
    score: 2210,
    avatarBg: "bg-[#be123c]",
  },
  {
    id: "u-15",
    rank: 15,
    name: "เกียรติศักดิ์ มีสุข",
    department: "ซ่อมบำรุง",
    score: 1960,
    avatarBg: "bg-[#4338ca]",
  },
];

const Score = () => {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.ceil(LEADERBOARD_PLAYERS.length / PAGE_SIZE);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const visiblePlayers = LEADERBOARD_PLAYERS.slice(
    startIndex,
    startIndex + PAGE_SIZE,
  );
  const rangeStart = startIndex + 1;
  const rangeEnd = Math.min(startIndex + PAGE_SIZE, LEADERBOARD_PLAYERS.length);

  const handlePrevPage = () => {
    setCurrentPage((prev) => Math.max(1, prev - 1));
  };

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(totalPages, prev + 1));
  };

  return (
    <ScoreContaniner>
      {/* Top Leaderboard Summary Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 px-1 text-xs font-semibold text-white/85 sm:text-sm">
        <span className="inline-flex items-center gap-2">
          <Trophy aria-hidden="true" className="h-4 w-4 text-amber-300" />
          <span>สรุปผลคะแนนสูงสุด — ทายลายพรมในตำนาน</span>
        </span>
        <span className="tabular-nums text-white/80">
          อันดับที่ {rangeStart}–{rangeEnd} จาก {LEADERBOARD_PLAYERS.length} คน
        </span>
      </div>

      {/* 5-Row Scoreboard Stack matching reference */}
      <section aria-label="อันดับผู้ได้คะแนนสูงสุด">
        <ol className="space-y-2.5 sm:space-y-3">
          {visiblePlayers.map((player) => {
            const isFirstPlace = player.rank === 1;
            const initial = player.name.trim().charAt(0).toUpperCase();

            return (
              <li
                key={player.id}
                className={`flex items-center justify-between gap-3 rounded-xl px-4 py-3.5 transition sm:px-5 sm:py-4 ${
                  isFirstPlace
                    ? "bg-white text-[#1f2433] shadow-[0_14px_34px_rgba(14,18,30,0.38)]"
                    : player.isCurrentUser
                      ? "border border-white/45 bg-[#3e4969]/95 text-white shadow-[0_8px_22px_rgba(14,18,30,0.34)]"
                      : "border border-white/10 bg-[#21283b]/90 text-white shadow-[0_6px_18px_rgba(14,18,30,0.28)] hover:bg-[#2a334b]"
                }`}
              >
                {/* Left: Rank + Avatar + Name */}
                <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                  {/* Rank badge */}
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-['Fredoka','Anuphan',system-ui,sans-serif] text-base font-bold tabular-nums sm:h-9 sm:w-9 sm:text-lg ${
                      isFirstPlace
                        ? "bg-amber-100 text-amber-700"
                        : player.rank === 2
                          ? "bg-white/20 text-slate-100"
                          : player.rank === 3
                            ? "bg-amber-400/20 text-amber-200"
                            : "bg-white/10 text-white/85"
                    }`}
                  >
                    {isFirstPlace ? (
                      <Crown
                        aria-label="อันดับ 1"
                        className="h-5 w-5 text-amber-600"
                      />
                    ) : (
                      player.rank
                    )}
                  </div>

                  {/* Initial letter avatar */}
                  <span
                    aria-hidden="true"
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-base font-bold text-white shadow-sm sm:h-11 sm:w-11 sm:text-lg ${
                      isFirstPlace ? "border-[#dfe3ee]" : "border-white/35"
                    } ${player.avatarBg}`}
                  >
                    {initial}
                  </span>

                  {/* Name & Department */}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p
                        className={`truncate text-base font-bold sm:text-xl ${
                          isFirstPlace ? "text-[#1f1f24]" : "text-white"
                        }`}
                      >
                        {player.name}
                      </p>
                      {player.isCurrentUser && (
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            isFirstPlace
                              ? "bg-[#323b55] text-white"
                              : "bg-white text-[#323b55]"
                          }`}
                        >
                          คุณ
                        </span>
                      )}
                    </div>
                    <p
                      className={`truncate text-xs font-medium ${
                        isFirstPlace ? "text-[#5c5c6b]" : "text-white/75"
                      }`}
                    >
                      {player.department}
                    </p>
                  </div>
                </div>

                {/* Right: Score & Rank-up indicator */}
                <div className="flex shrink-0 items-center gap-2">
                  <span
                    className={`font-['Fredoka','Anuphan',system-ui,sans-serif] text-xl font-bold tabular-nums sm:text-2xl ${
                      isFirstPlace ? "text-[#1f1f24]" : "text-white"
                    }`}
                  >
                    {player.score.toLocaleString()}
                  </span>

                  <span className="flex w-5 items-center justify-center">
                    {player.climbed && (
                      <ArrowUp
                        aria-label="อันดับเพิ่มขึ้น"
                        className={`h-4 w-4 stroke-[2.75] ${
                          isFirstPlace ? "text-emerald-600" : "text-emerald-300"
                        }`}
                      />
                    )}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Pagination Controls (5 players per page) */}
      <nav
        aria-label="เปลี่ยนหน้าอันดับคะแนน"
        className="mt-6 flex flex-wrap items-center justify-between gap-3 sm:justify-center sm:gap-5"
      >
        <button
          type="button"
          onClick={handlePrevPage}
          disabled={currentPage === 1}
          className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-white px-4 text-sm font-bold text-[#1f2433] shadow-[0_4px_0_#cfd5e4] transition hover:bg-[#f2f4fa] active:translate-y-[2px] active:shadow-[0_2px_0_#cfd5e4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:bg-white/25 disabled:text-white/55 disabled:shadow-none"
        >
          <ChevronLeft aria-hidden="true" className="h-4 w-4" />
          <span>ก่อนหน้า</span>
        </button>

        {/* Page indicator dots / numbers */}
        <div className="flex items-center gap-2">
          {Array.from({ length: totalPages }, (_, index) => {
            const pageNumber = index + 1;
            const isActive = pageNumber === currentPage;

            return (
              <button
                key={pageNumber}
                type="button"
                onClick={() => setCurrentPage(pageNumber)}
                aria-current={isActive ? "page" : undefined}
                aria-label={`หน้า ${pageNumber}`}
                className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-sm font-bold tabular-nums transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                  isActive
                    ? "bg-white text-[#323b55] shadow-[0_4px_12px_rgba(14,18,30,0.34)]"
                    : "bg-white/15 text-white/90 hover:bg-white/25"
                }`}
              >
                {pageNumber}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleNextPage}
          disabled={currentPage === totalPages}
          className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-white px-4 text-sm font-bold text-[#1f2433] shadow-[0_4px_0_#cfd5e4] transition hover:bg-[#f2f4fa] active:translate-y-[2px] active:shadow-[0_2px_0_#cfd5e4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:bg-white/25 disabled:text-white/55 disabled:shadow-none"
        >
          <span>ถัดไป</span>
          <ChevronRight aria-hidden="true" className="h-4 w-4" />
        </button>
      </nav>
    </ScoreContaniner>
  );
};

export default Score;
