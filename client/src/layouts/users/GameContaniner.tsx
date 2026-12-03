import type { ReactNode } from "react";

interface GameContainerProps {
  children: ReactNode;
}

function GameContaniner({ children }: GameContainerProps) {
  return (
    <div className="flex min-h-dvh w-full flex-col bg-[#f2f2f2] font-['Anuphan',system-ui,sans-serif] text-[#1f1f24] antialiased selection:bg-[#6b2bd9] selection:text-white">
      {children}
    </div>
  );
}

export default GameContaniner;
