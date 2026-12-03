import { ArrowRight } from "lucide-react";

const Score = () => {
  return (
    <header className="relative z-20 mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 pt-6 pb-2 sm:px-6 sm:pt-8">
      {/* Subtle brand mark on desktop */}
      <span className="hidden select-none font-['Fredoka','Anuphan',system-ui,sans-serif] text-xl font-bold tracking-tight text-white/90 drop-shadow-[0_2px_0_rgba(24,6,56,0.35)] sm:inline-block">
        Carpet Games<span className="ml-0.5 inline-block -rotate-6">!</span>
      </span>

      {/* Centered white scoreboard plaque matching reference */}
      <div className="mx-auto rounded-lg bg-white px-6 py-2.5 text-center shadow-[0_10px_28px_rgba(16,4,40,0.35)] sm:px-9 sm:py-3">
        <h1 className="text-xl font-bold tracking-tight text-[#1f1f24] sm:text-3xl">
          กระดานคะแนน
        </h1>
      </div>

      {/* Top-right tactile Next button matching reference */}
      <button
        type="button"
        className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-sm font-bold text-[#1f1f24] shadow-[0_4px_0_#d5cde6] transition hover:bg-[#f5f2fc] active:translate-y-[2px] active:shadow-[0_2px_0_#d5cde6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-5 sm:py-2.5"
      >
        <span>ถัดไป</span>
        <ArrowRight aria-hidden="true" className="h-4 w-4" />
      </button>
    </header>
  );
};

export default Score;
