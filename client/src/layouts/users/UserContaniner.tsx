import Header from "@/components/layout/users/Header";
import type { ReactNode } from "react";

interface params {
  children: ReactNode;
}

function UserContaniner({ children }: params) {
  return (
    <div className="relative flex min-h-dvh w-full flex-col overflow-x-clip bg-[#262d42] font-['Anuphan',system-ui,sans-serif] text-[#1f2433] antialiased selection:bg-[#323b55] selection:text-white">
      {/* Shared geometric The Carpet Maker background */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute inset-0 bg-[#323b55] [clip-path:polygon(0_0,29%_0,53%_100%,0_100%)]" />
        <div className="absolute top-[-22%] right-[-14%] h-[76vw] max-h-210 min-h-105 w-[76vw] max-w-210 min-w-105 rounded-full bg-[#414c6d] shadow-[0_24px_80px_rgba(14,18,30,0.38)]" />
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

      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-28 sm:px-6 sm:pt-8 sm:pb-14 lg:px-8">
        {children}
      </main>
    </div>
  );
}

export default UserContaniner;
