import { CarpetBackground } from "@/components/admin/lucky-draw/CarpetBackground";
import { LuckyDrawStageProvider } from "@/contexts/LuckyDrawStageContext";
import { useLuckyDrawStage } from "@/contexts/luckyDrawStageStore";
import type { AdminOutletContext } from "@/types/admin";
import { Outlet, useLocation, useOutletContext } from "react-router";

function LuckyDrawWorkspaceShell() {
  const { settings, bigScreenMode } = useLuckyDrawStage();
  const location = useLocation();
  const normalizedPath = location.pathname.replace(/\/+$/, "");
  const isStageRoute = normalizedPath.endsWith("/stage");

  if (!isStageRoute) {
    return (
      <div className="flex min-h-[calc(100dvh-4rem)] flex-1 flex-col bg-[#f4f6fb]">
        <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </div>
      </div>
    );
  }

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

const LuckyDrawLayout = () => {
  const { rooms } = useOutletContext<AdminOutletContext>();

  return (
    <LuckyDrawStageProvider rooms={rooms}>
      <LuckyDrawWorkspaceShell />
    </LuckyDrawStageProvider>
  );
};

export default LuckyDrawLayout;
