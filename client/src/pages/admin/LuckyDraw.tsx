import { CarpetBackground } from "@/components/admin/lucky-draw/CarpetBackground";
import { LuckyDrawStageProvider } from "@/features/lucky-draw/context/LuckyDrawStageContext";
import { useLuckyDrawStage } from "@/features/lucky-draw/context/luckyDrawStageStore";
import type { AdminOutletContext } from "@/types/admin";
import { Outlet, useOutletContext } from "react-router";

function LuckyDrawWorkspaceShell() {
  const { settings, bigScreenMode } = useLuckyDrawStage();

  return (
    <div
      data-lucky-theme={settings.themeMode}
      className={`lucky-atelier-scope relative flex flex-1 flex-col overflow-hidden ${
        bigScreenMode
          ? "fixed inset-0 z-40 min-h-dvh overflow-y-auto"
          : "min-h-[calc(100dvh-4rem)]"
      }`}
    >
      <CarpetBackground />

      <div className="relative z-10 flex flex-1 flex-col">
        <Outlet />
      </div>
    </div>
  );
}

const LuckyDraw = () => {
  const { rooms, searchQuery } = useOutletContext<AdminOutletContext>();

  return (
    <LuckyDrawStageProvider rooms={rooms} globalSearchQuery={searchQuery}>
      <LuckyDrawWorkspaceShell />
    </LuckyDrawStageProvider>
  );
};

export default LuckyDraw;
