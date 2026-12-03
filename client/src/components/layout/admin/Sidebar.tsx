import cmtIcon from "@/assets/cmt-icon.png";
import {
  BarChart3,
  BookOpenCheck,
  Gamepad2,
  LayoutDashboard,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { NavLink } from "react-router";

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
  openRoomsCount: number;
}

const NAV_ITEMS = [
  { to: "/admin", label: "ภาพรวมผู้ดูแลระบบ", icon: LayoutDashboard, end: true },
  { to: "/admin/rooms", label: "จัดการห้องเล่นเกม", icon: Gamepad2, end: false },
  { to: "/admin/quizzes", label: "คลังชุดคำถาม", icon: BookOpenCheck, end: false },
  {
    to: "/admin/employees",
    label: "ข้อมูลพนักงานและผู้เล่น",
    icon: Users,
    end: false,
  },
  {
    to: "/admin/reports",
    label: "ผลคะแนนและสถิติแผนก",
    icon: BarChart3,
    end: false,
  },
];

const Sidebar = ({
  mobileOpen,
  onCloseMobile,
  openRoomsCount,
}: SidebarProps) => {
  const navContent = (
    <div className="flex h-full flex-col bg-[#1e2436] text-white">
      {/* Official brand header */}
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#a89772]/40 bg-[#283047] p-1.5">
            <img
              src={cmtIcon}
              alt="The Carpet Maker"
              className="h-full w-full object-contain"
            />
          </div>
          <div className="min-w-0 leading-tight">
            <p className="truncate font-['Fredoka','Anuphan',system-ui,sans-serif] text-base font-bold tracking-tight text-white">
              The Carpet Maker
            </p>
            <p className="text-[11px] font-semibold text-[#d4c5a3]">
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
        <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#283047] px-3.5 py-2.5">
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

      {/* Navigation links */}
      <nav
        aria-label="เมนูผู้ดูแลระบบ"
        className="mt-2 flex-1 space-y-1 px-3 py-2"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-white ${
                  isActive
                    ? "bg-[#323b55] text-white shadow-[0_6px_16px_rgba(14,18,30,0.35)] ring-1 ring-[#a89772]/60"
                    : "text-white/75 hover:bg-white/8 hover:text-white"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex min-w-0 items-center gap-3">
                    <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>

                  {item.to === "/admin/rooms" && (
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                        isActive
                          ? "bg-white text-[#323b55]"
                          : "bg-white/12 text-white/90"
                      }`}
                    >
                      {openRoomsCount}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 border-r border-white/8 lg:block">
        <div className="sticky top-0 h-dvh">{navContent}</div>
      </aside>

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
