import cmtLogo from "@/assets/cmt-logo.png";
import { ArrowRight } from "lucide-react";

const Score = () => {
  return (
    <header className="relative z-20 mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 pt-6 pb-2 sm:px-6 sm:pt-8">
      {/* Official logo on desktop */}
      <img
        src={cmtLogo}
        alt="The Carpet Maker"
        className="hidden h-9 w-auto object-contain sm:inline-block"
      />

      {/* Centered white scoreboard plaque matching reference */}
      <div className="mx-auto rounded-lg border border-[#a89772]/50 bg-white px-6 py-2.5 text-center shadow-[0_10px_28px_rgba(14,18,30,0.38)] sm:px-9 sm:py-3">
        <h1 className="text-xl font-bold tracking-tight text-[#1f2433] sm:text-3xl">
          กระดานคะแนน
        </h1>
      </div>

      {/* Top-right tactile Next button matching reference */}
      <button
        type="button"
        className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-sm font-bold text-[#1f2433] shadow-[0_4px_0_#cfd5e4] transition hover:bg-[#f2f4fa] active:translate-y-[2px] active:shadow-[0_2px_0_#cfd5e4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-5 sm:py-2.5"
      >
        <span>ถัดไป</span>
        <ArrowRight aria-hidden="true" className="h-4 w-4" />
      </button>
    </header>
  );
};

export default Score;
