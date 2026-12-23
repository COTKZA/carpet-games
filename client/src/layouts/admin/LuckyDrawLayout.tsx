import { CarpetBackground } from "@/components/admin/lucky-draw/CarpetBackground";
import { LuckyDrawStageProvider } from "@/contexts/LuckyDrawStageContext";
import { useLuckyDrawStage } from "@/contexts/luckyDrawStageStore";
import type { AdminOutletContext } from "@/types/admin";
import { Outlet, useLocation, useOutletContext } from "react-router";

function LuckyDrawWorkspaceShell() {
  const { settings, bigScreenMode, isFullscreen } = useLuckyDrawStage();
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

  // ให้เวทีคลุมทั้งจอ ทับ sidebar และแถบบนของแอดมิน
  const coversAdminMenu = bigScreenMode || isFullscreen;

  return (
    <div
      data-lucky-theme={settings.themeMode}
      className={`lucky-atelier-scope flex flex-1 flex-col ${
        coversAdminMenu
          ? "fixed inset-0 z-40 overflow-x-hidden overflow-y-auto"
          : "relative min-h-[calc(100dvh-4rem)] overflow-hidden"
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
