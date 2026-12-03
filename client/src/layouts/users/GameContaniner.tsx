import type { ReactNode } from "react";

interface GameContainerProps {
  children: ReactNode;
}

function GameContaniner({ children }: GameContainerProps) {
  return (
    <div className="flex min-h-dvh w-full flex-col bg-[#f3f4f8] font-['Anuphan',system-ui,sans-serif] text-[#1f2433] antialiased selection:bg-[#323b55] selection:text-white">
      {children}
    </div>
  );
}

export default GameContaniner;
