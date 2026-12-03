import { Home } from "lucide-react";

const RESULT_HEADER = {
  gameTitle: "ทายลายพรมในตำนาน",
};

const Result = () => {
  return (
    <header className="relative z-20 mx-auto flex w-full max-w-6xl flex-col items-center px-4 pt-6 sm:px-6 sm:pt-7">
      {/* Top-right back to home button */}
      <div className="flex w-full justify-end sm:absolute sm:top-6 sm:right-6 sm:w-auto">
        <button
          type="button"
          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-white px-4 text-xs font-bold text-[#1f1f24] shadow-[0_4px_0_#d5cde6] transition hover:bg-[#f5f2fc] active:translate-y-[2px] active:shadow-[0_2px_0_#d5cde6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:text-sm"
        >
          <Home aria-hidden="true" className="h-4 w-4" />
          <span>หน้าหลัก</span>
        </button>
      </div>

      {/* Centered brand mark + white game title plaque matching reference */}
      <p className="mt-2 select-none font-['Fredoka','Anuphan',system-ui,sans-serif] text-3xl font-bold tracking-tight text-white drop-shadow-[0_3px_0_rgba(24,6,56,0.35)] sm:mt-0 sm:text-4xl">
        Carpet Games<span className="ml-0.5 inline-block -rotate-6">!</span>
      </p>

      <div className="mt-2.5 rounded-lg bg-white px-7 py-2.5 text-center shadow-[0_12px_30px_rgba(16,4,40,0.36)] sm:px-10 sm:py-3">
        <h1 className="text-lg font-bold tracking-tight text-[#1f1f24] sm:text-2xl">
          {RESULT_HEADER.gameTitle}
        </h1>
      </div>
    </header>
  );
};

export default Result;
