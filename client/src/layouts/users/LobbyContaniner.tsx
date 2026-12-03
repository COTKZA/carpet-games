import type { ReactNode } from "react";

interface LobbyContainerProps {
  children: ReactNode;
}

function LobbyContaniner({ children }: LobbyContainerProps) {
  return (
    <div className="relative flex min-h-dvh w-full flex-col overflow-x-clip bg-[#371078] font-['Anuphan',system-ui,sans-serif] text-white antialiased selection:bg-[#6b2bd9] selection:text-white">
      {/* Atmospheric drenched-violet lobby backdrop matching Carpet Games world */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute inset-0 bg-[#4b17b3] [clip-path:polygon(0_0,34%_0,58%_100%,0_100%)] opacity-80" />
        <div className="absolute -top-24 -left-16 h-80 w-80 rounded-full bg-[#7c3aed]/35 blur-2xl sm:h-[420px] sm:w-[420px]" />
        <div className="absolute top-[22%] right-[10%] h-56 w-56 rounded-full bg-[#a78bfa]/25 blur-xl sm:h-72 sm:w-72" />
        <div className="absolute -right-24 -bottom-28 h-96 w-96 rounded-full bg-[#681fd6]/55" />

        {/* Subtle woven-carpet & starlight texture */}
        <svg aria-hidden="true" className="absolute inset-0 h-full w-full">
          <defs>
            <pattern
              id="carpet-weave-lobby"
              width="40"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              <g
                fill="none"
                stroke="#ffffff"
                strokeOpacity="0.04"
                strokeWidth="1.2"
              >
                <path d="M0 20 L20 0 L40 20 L20 40 Z" />
              </g>
              <circle cx="8" cy="8" r="1" fill="#ffffff" fillOpacity="0.16" />
              <circle cx="30" cy="26" r="0.8" fill="#ffffff" fillOpacity="0.12" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#carpet-weave-lobby)" />
        </svg>
      </div>

      <main className="relative z-10 mx-auto flex min-h-dvh w-full max-w-6xl flex-col px-4 py-6 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}

export default LobbyContaniner;
