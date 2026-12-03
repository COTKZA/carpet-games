import type { AdminTab } from "@/types/admin";
import {
  BarChart3,
  BookOpenCheck,
  DoorOpen,
  Gamepad2,
  LayoutDashboard,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";

interface SidebarProps {
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  openRoomsCount: number;
}

const NAV_ITEMS: {
  id: AdminTab;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: "dashboard", label: "ภาพรวมระบบ", icon: LayoutDashboard },
  { id: "rooms", label: "จัดการห้องเกม", icon: Gamepad2 },
  { id: "quizzes", label: "คลังชุดคำถาม", icon: BookOpenCheck },
  { id: "employees", label: "ข้อมูลพนักงาน", icon: Users },
  { id: "reports", label: "ผลคะแนนและสถิติ", icon: BarChart3 },
];

const Sidebar = ({
  activeTab,
  onSelectTab,
  mobileOpen,
  onCloseMobile,
  openRoomsCount,
}: SidebarProps) => {
  const handleNavClick = (tab: AdminTab) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex h-full flex-col bg-[#1b1629] text-white">
      {/* Brand header echoing reference 4-tile icon + Carpet Games identity */}
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <div className="flex items-center gap-3">
          <div
            aria-hidden="true"
            className="grid h-8 w-8 grid-cols-2 gap-0.5 rounded-md bg-white/10 p-1"
          >
            <span className="rounded-[2px] bg-[#e21b3c]" />
            <span className="rounded-[2px] bg-[#1368ce]" />
            <span className="rounded-[2px] bg-[#d89e00]" />
            <span className="rounded-[2px] bg-[#26890c]" />
          </div>
          <div className="leading-tight">
            <p className="font-['Fredoka','Anuphan',system-ui,sans-serif] text-lg font-bold tracking-tight text-white">
              Carpet Games
            </p>
            <p className="text-[11px] font-semibold text-[#c4b5fd]">
              Admin Console
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="ปิดเมนูด้านข้าง"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-white/75 transition hover:bg-white/10 hover:text-white lg:hidden"
        >
          <X aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>

      {/* Role indicator */}
      <div className="px-4 pt-4 pb-2">
        <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#271f3b] px-3.5 py-2.5">
          <ShieldCheck
            aria-hidden="true"
            className="h-4 w-4 shrink-0 text-emerald-400"
          />
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-white">
              สิทธิ์ผู้ดูแลระบบ
            </p>
            <p className="truncate text-[11px] text-white/65">
              สร้างและควบคุมห้องเกมได้เท่านั้น
            </p>
          </div>
        </div>
      </div>

      {/* Navigation items */}
      <nav
        aria-label="เมนูผู้ดูแลระบบ"
        className="mt-2 flex-1 space-y-1 px-3 py-2"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              aria-current={isActive ? "page" : undefined}
              className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-white ${
                isActive
                  ? "bg-[#5218c4] text-white shadow-[0_6px_16px_rgba(82,24,196,0.4)]"
                  : "text-white/75 hover:bg-white/8 hover:text-white"
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </span>

              {item.id === "rooms" && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                    isActive
                      ? "bg-white text-[#3b1280]"
                      : "bg-white/12 text-white/90"
                  }`}
                >
                  {openRoomsCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom link back to player view */}
      <div className="border-t border-white/10 p-3">
        <a
          href="/"
          className="flex w-full items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-xs font-semibold text-white/75 transition hover:bg-white/8 hover:text-white"
        >
          <DoorOpen aria-hidden="true" className="h-4 w-4" />
          <span>กลับไปหน้ามุมมองผู้เล่น</span>
        </a>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-white/8 lg:block">
        <div className="sticky top-0 h-dvh">{navContent}</div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            aria-label="ปิดเมนู"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/55"
          />
          <aside className="relative z-10 h-full w-68 max-w-[82vw] shadow-2xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
};

export default Sidebar;
