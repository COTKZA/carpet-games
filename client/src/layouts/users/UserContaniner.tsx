import Header from "@/components/layout/users/Header";
import type { ReactNode } from "react";

interface params {
  children: ReactNode;
}

function UserContaniner({ children }: params) {
  return (
    <div className="relative flex min-h-dvh w-full flex-col overflow-x-clip bg-[#3b1280] font-['Anuphan',system-ui,sans-serif] text-[#1f1f24] antialiased selection:bg-[#6b2bd9] selection:text-white">
      {/* Shared geometric purple background inherited from Login */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute inset-0 bg-[#5218c4] [clip-path:polygon(0_0,29%_0,53%_100%,0_100%)]" />
        <div className="absolute -top-[22%] -right-[14%] h-[76vw] max-h-[840px] min-h-[420px] w-[76vw] max-w-[840px] min-w-[420px] rounded-full bg-[#681fd6] shadow-[0_24px_80px_rgba(24,6,56,0.35)]" />
        <svg aria-hidden="true" className="absolute inset-0 h-full w-full">
          <defs>
            <pattern
              id="carpet-weave-home"
              width="40"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              <g
                fill="none"
                stroke="#ffffff"
                strokeOpacity="0.035"
                strokeWidth="1.25"
              >
                <path d="M0 20 L20 0 L40 20 L20 40 Z" />
                <path d="M10 30 L30 10 M10 10 L30 30" />
              </g>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#carpet-weave-home)" />
        </svg>
      </div>

      <Header />

      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 pt-8 pb-14 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}

export default UserContaniner;
