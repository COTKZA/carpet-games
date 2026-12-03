import ResultContaniner from "@/layouts/users/ResultContaniner";
import { CheckCircle2, Crown, Home, Trophy } from "lucide-react";

interface PodiumWinner {
  rank: 1 | 2 | 3;
  name: string;
  department: string;
  score: number;
  correct: string;
  avatarBg: string;
}

interface RunnerUp {
  rank: number;
  name: string;
  score: number;
  avatarBg: string;
}

const PODIUM_WINNERS: Record<1 | 2 | 3, PodiumWinner> = {
  1: {
    rank: 1,
    name: "พิมพ์ชนก สุวรรณ",
    department: "ออกแบบลายพรม",
    score: 7165,
    correct: "15 / 15 ข้อ",
    avatarBg: "bg-[#d97706]",
  },
  2: {
    rank: 2,
    name: "ชัชวาล วัฒนากูล",
    department: "ออกแบบและผลิตพรม",
    score: 6662,
    correct: "13 / 15 ข้อ",
    avatarBg: "bg-[#6d28d9]",
  },
  3: {
    rank: 3,
    name: "ธนากร พงศ์ไพบูลย์",
    department: "ควบคุมคุณภาพ",
    score: 6120,
    correct: "12 / 15 ข้อ",
    avatarBg: "bg-[#0284c7]",
  },
};

const RUNNERS_UP: RunnerUp[] = [
  {
    rank: 4,
    name: "กมลวรรณ จันทร์เพ็ญ",
    score: 5480,
    avatarBg: "bg-[#059669]",
  },
  {
    rank: 5,
    name: "ณัฐพล รัตนโชติ",
    score: 5190,
    avatarBg: "bg-[#e11d48]",
  },
];

const renderMedalBadge = (rank: 1 | 2 | 3) => {
  const palette =
    rank === 1
      ? { fill: "#fbbf24", stroke: "#d97706" }
      : rank === 2
        ? { fill: "#cbd5e1", stroke: "#64748b" }
        : { fill: "#f97316", stroke: "#c2410c" };

  return (
    <div className="relative flex h-14 w-14 items-center justify-center sm:h-16 sm:w-16">
      <svg
        aria-hidden="true"
        viewBox="0 0 64 64"
        className="h-full w-full drop-shadow-[0_4px_10px_rgba(0,0,0,0.3)]"
      >
        <polygon
          points="32,4 58,23 48,56 16,56 6,23"
          fill={palette.fill}
          stroke={palette.stroke}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
      </svg>
      <span className="absolute font-['Fredoka','Anuphan',system-ui,sans-serif] text-2xl font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)] sm:text-3xl">
        {rank}
      </span>
    </div>
  );
};

const Result = () => {
  const second = PODIUM_WINNERS[2];
  const first = PODIUM_WINNERS[1];
  const third = PODIUM_WINNERS[3];

  return (
    <ResultContaniner>
      <section aria-label="แท่นรับรางวัลผู้ชนะ 3 อันดับแรก" className="w-full">
        {/* 3-Column Stepped Podium (2nd - 1st - 3rd) matching reference */}
        <div className="mx-auto grid w-full max-w-3xl grid-cols-3 items-end">
          {/* 2nd Place (Left) */}
          <div className="flex flex-col items-center">
            <div className="relative z-10 -mb-6 flex h-16 w-16 items-center justify-center rounded-full border-4 border-white/90 text-2xl font-bold text-white shadow-[0_8px_22px_rgba(14,3,36,0.4)] sm:-mb-7 sm:h-20 sm:w-20 sm:text-3xl">
              <span
                aria-hidden="true"
                className={`flex h-full w-full items-center justify-center rounded-full ${second.avatarBg}`}
              >
                {second.name.charAt(0)}
              </span>
            </div>

            <div className="flex min-h-60 w-full flex-col items-center rounded-tl-xl border-t border-l border-white/15 bg-[#46169c] px-2 pt-10 pb-16 text-center shadow-[0_-10px_28px_rgba(14,3,36,0.34)] sm:min-h-72 sm:px-4 sm:pt-12 sm:pb-20">
              {renderMedalBadge(2)}

              <p className="mt-3 line-clamp-2 text-sm font-bold text-white sm:text-lg">
                {second.name}
              </p>
              <p className="mt-0.5 hidden text-xs text-white/75 sm:block">
                {second.department}
              </p>

              <p className="mt-2 font-['Fredoka','Anuphan',system-ui,sans-serif] text-xl font-bold text-white tabular-nums sm:text-2xl">
                {second.score.toLocaleString()}
              </p>

              <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-white/12 px-2.5 py-0.5 text-[11px] font-semibold text-white/90">
                <CheckCircle2 aria-hidden="true" className="h-3 w-3 text-emerald-300" />
                {second.correct}
              </span>
            </div>
          </div>

          {/* 1st Place (Center - Tallest) */}
          <div className="relative z-10 flex flex-col items-center">
            <Crown
              aria-hidden="true"
              className="mb-1 h-7 w-7 text-amber-300 drop-shadow-[0_2px_8px_rgba(251,191,36,0.5)] sm:h-9 sm:w-9"
            />
            <div className="relative z-10 -mb-7 flex h-20 w-20 items-center justify-center rounded-full border-4 border-amber-300 text-3xl font-bold text-white shadow-[0_12px_28px_rgba(14,3,36,0.46)] sm:-mb-8 sm:h-24 sm:w-24 sm:text-4xl">
              <span
                aria-hidden="true"
                className={`flex h-full w-full items-center justify-center rounded-full ${first.avatarBg}`}
              >
                {first.name.charAt(0)}
              </span>
            </div>

            <div className="flex min-h-76 w-full flex-col items-center rounded-t-xl border-x border-t border-white/25 bg-[#581fc4] px-2 pt-11 pb-16 text-center shadow-[0_-14px_38px_rgba(14,3,36,0.45)] sm:min-h-88 sm:px-4 sm:pt-14 sm:pb-20">
              {renderMedalBadge(1)}

              <p className="mt-3 line-clamp-2 text-base font-bold text-white sm:text-xl">
                {first.name}
              </p>
              <p className="mt-0.5 hidden text-xs text-white/80 sm:block">
                {first.department}
              </p>

              <p className="mt-2 font-['Fredoka','Anuphan',system-ui,sans-serif] text-2xl font-bold text-amber-200 tabular-nums sm:text-3xl">
                {first.score.toLocaleString()}
              </p>

              <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-0.5 text-xs font-semibold text-white">
                <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5 text-emerald-300" />
                {first.correct}
              </span>
            </div>
          </div>

          {/* 3rd Place (Right) */}
          <div className="flex flex-col items-center">
            <div className="relative z-10 -mb-6 flex h-16 w-16 items-center justify-center rounded-full border-4 border-white/85 text-2xl font-bold text-white shadow-[0_8px_22px_rgba(14,3,36,0.4)] sm:-mb-7 sm:h-20 sm:w-20 sm:text-3xl">
              <span
                aria-hidden="true"
                className={`flex h-full w-full items-center justify-center rounded-full ${third.avatarBg}`}
              >
                {third.name.charAt(0)}
              </span>
            </div>

            <div className="flex min-h-52 w-full flex-col items-center rounded-tr-xl border-t border-r border-white/15 bg-[#3d138c] px-2 pt-10 pb-16 text-center shadow-[0_-10px_28px_rgba(14,3,36,0.34)] sm:min-h-64 sm:px-4 sm:pt-12 sm:pb-20">
              {renderMedalBadge(3)}

              <p className="mt-3 line-clamp-2 text-sm font-bold text-white sm:text-lg">
                {third.name}
              </p>
              <p className="mt-0.5 hidden text-xs text-white/75 sm:block">
                {third.department}
              </p>

              <p className="mt-2 font-['Fredoka','Anuphan',system-ui,sans-serif] text-xl font-bold text-white tabular-nums sm:text-2xl">
                {third.score.toLocaleString()}
              </p>

              <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-white/12 px-2.5 py-0.5 text-[11px] font-semibold text-white/90">
                <CheckCircle2 aria-hidden="true" className="h-3 w-3 text-emerald-300" />
                {third.correct}
              </span>
            </div>
          </div>
        </div>


        {/* Bottom Action Buttons */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg bg-white px-5 text-sm font-bold text-[#1f1f24] shadow-[0_4px_0_#d5cde6] transition hover:bg-[#f5f2fc] active:translate-y-[2px] active:shadow-[0_2px_0_#d5cde6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <Trophy aria-hidden="true" className="h-4 w-4 text-amber-600" />
            <span>ดูอันดับทั้งหมด</span>
          </button>

          <button
            type="button"
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg bg-[#2e2e33] px-5 text-sm font-bold text-white shadow-[0_4px_0_#141418] transition hover:bg-[#222227] active:translate-y-[2px] active:shadow-[0_2px_0_#141418] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <Home aria-hidden="true" className="h-4 w-4" />
            <span>กลับหน้าเลือกห้อง</span>
          </button>
        </div>
      </section>
    </ResultContaniner>
  );
};

export default Result;
