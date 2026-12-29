import cmtIcon from "@/assets/cmt-icon.png";
import {
  Armchair,
  BarChart3,
  BookOpenCheck,
  ChevronDown,
  DoorOpen,
  Gamepad2,
  Gift,
  ImagePlus,
  LayoutDashboard,
  Music,
  QrCode,
  Radio,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Trophy,
  Users,
  UserSearch,
  Vote,
  X,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import { NavLink, useLocation } from "react-router";

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
  openRoomsCount: number;
}

type SidebarGroupId =
  | "game"
  | "lucky-draw"
  | "vote"
  | "performance-vote"
  | "seating";

interface SidebarSubItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
  showOpenRoomsBadge?: boolean;
}

interface SidebarGroup {
  id: SidebarGroupId;
  label: string;
  icon: LucideIcon;
  items: SidebarSubItem[];
}

const SIDEBAR_GROUPS: SidebarGroup[] = [
  {
    id: "game",
    label: "สร้างเกม",
    icon: Gamepad2,
    items: [
      {
        to: "/admin",
        label: "ภาพรวมผู้ดูแลระบบ",
        icon: LayoutDashboard,
        end: true,
      },
      {
        to: "/admin/rooms",
        label: "จัดการห้องเล่นเกม",
        icon: DoorOpen,
        showOpenRoomsBadge: true,
      },
      {
        to: "/admin/quizzes",
        label: "คลังชุดคำถาม",
        icon: BookOpenCheck,
      },
      {
        to: "/admin/employees",
        label: "ข้อมูลพนักงานและผู้เล่น",
        icon: Users,
      },
      {
        to: "/admin/reports",
        label: "ผลคะแนนและสถิติแผนก",
        icon: BarChart3,
      },
    ],
  },
  {
    id: "lucky-draw",
    label: "สุ่มรางวัล",
    icon: Gift,
    items: [
      {
        to: "/admin/lucky-draw/stage",
        label: "เวทีจับรางวัล",
        icon: Sparkles,
      },
      {
        to: "/admin/lucky-draw/directory",
        label: "ตรวจรายชื่อ",
        icon: UserSearch,
      },
      {
        to: "/admin/lucky-draw/setup",
        label: "ตั้งค่าและรายชื่อ",
        icon: SlidersHorizontal,
      },
      {
        to: "/admin/lucky-draw/results",
        label: "สรุปผลและประวัติ",
        icon: Trophy,
      },
    ],
  },
  {
    id: "vote",
    label: "ระบบโหวต",
    icon: Vote,
    items: [
      {
        to: "/admin/vote/results",
        label: "ผลโหวตแบบเรียลไทม์",
        icon: Radio,
      },
      {
        to: "/admin/vote/manage",
        label: "จัดการผู้เข้าโหวต",
        icon: ImagePlus,
      },
    ],
  },
  {
    id: "performance-vote",
    label: "โหวตการแสดง",
    icon: Music,
    items: [
      {
        to: "/admin/performance-vote/results",
        label: "ผลโหวตการแสดง",
        icon: Radio,
      },
      {
        to: "/admin/performance-vote/manage",
        label: "จัดการทีมการแสดง",
        icon: Users,
      },
    ],
  },
  {
    id: "seating",
    label: "ผังที่นั่ง & เช็คอิน",
    icon: Armchair,
    items: [
      {
        to: "/admin/seating",
        label: "ผังโต๊ะและเช็คอิน",
        icon: Armchair,
        end: true,
      },
      {
        to: "/admin/seating/qr-codes",
        label: "QR Code ประจำโต๊ะ",
        icon: QrCode,
      },
    ],
  },
];

const Sidebar = ({
  mobileOpen,
  onCloseMobile,
  openRoomsCount,
}: SidebarProps) => {
  const location = useLocation();
  const isLuckyDrawSection = location.pathname.startsWith("/admin/lucky-draw");
  const isVoteSection = location.pathname.startsWith("/admin/vote");
  const isPerformanceVoteSection = location.pathname.startsWith(
    "/admin/performance-vote",
  );
  const isSeatingSection = location.pathname.startsWith("/admin/seating");
  const activeGroupId: SidebarGroupId = isSeatingSection
    ? "seating"
    : isPerformanceVoteSection
      ? "performance-vote"
      : isVoteSection
        ? "vote"
        : isLuckyDrawSection
          ? "lucky-draw"
          : "game";

  const [expandedGroups, setExpandedGroups] = useState<
    Record<SidebarGroupId, boolean>
  >({
    game: false,
    "lucky-draw": false,
    vote: false,
    "performance-vote": false,
    seating: false,
  });

  const handleToggleGroup = (groupId: SidebarGroupId) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

  const navContent = (
    <div className="flex h-full flex-col bg-[#1e2436] text-white">
      {/* Official brand header */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-5">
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
      <div className="shrink-0 px-4 pt-4 pb-2">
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
              สร้างเกม สุ่มรางวัล และโหวต
            </p>
          </div>
        </div>
      </div>

      {/* Unified 2-Section Navigation */}
      <nav
        aria-label="เมนูผู้ดูแลระบบ"
        className="mt-2 flex-1 space-y-2.5 overflow-y-auto px-3 py-2"
      >
        {SIDEBAR_GROUPS.map((group) => {
          const GroupIcon = group.icon;
          const isGroupActive = activeGroupId === group.id;
          const isExpanded = expandedGroups[group.id];
          const panelId = `sidebar-group-${group.id}`;

          return (
            <div key={group.id}>
              <button
                type="button"
                onClick={() => handleToggleGroup(group.id)}
                aria-expanded={isExpanded}
                aria-controls={panelId}
                className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-bold transition focus-visible:outline-2 focus-visible:outline-white ${
                  isGroupActive
                    ? "bg-[#323b55] text-white shadow-[0_6px_16px_rgba(14,18,30,0.35)] ring-1 ring-[#a89772]/60"
                    : "bg-white/4 text-white/85 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <GroupIcon
                    aria-hidden="true"
                    className={`h-4 w-4 shrink-0 ${
                      isGroupActive ? "text-[#d4c5a3]" : "text-white/75"
                    }`}
                  />
                  <span className="truncate">{group.label}</span>
                </span>

                <span className="flex shrink-0 items-center gap-2">
                  {group.id === "game" && !isExpanded && openRoomsCount > 0 && (
                    <span className="rounded-full bg-[#a89772]/25 px-2 py-0.5 text-[11px] font-bold text-[#f3e6c8] tabular-nums">
                      {openRoomsCount}
                    </span>
                  )}
                  <ChevronDown
                    aria-hidden="true"
                    className={`h-4 w-4 text-white/60 transition-transform duration-200 ${
                      isExpanded ? "rotate-180 text-[#d4c5a3]" : ""
                    }`}
                  />
                </span>
              </button>

              {isExpanded && (
                <div
                  id={panelId}
                  className="mt-1.5 ml-4 space-y-1 border-l border-[#a89772]/35 pl-2.5"
                >
                  {group.items.map((item) => {
                    const SubIcon = item.icon;

                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.end}
                        onClick={onCloseMobile}
                        className={({ isActive }) =>
                          `flex w-full items-center justify-between rounded-lg px-3 py-2 text-[13px] font-semibold transition focus-visible:outline-2 focus-visible:outline-white ${
                            isActive
                              ? "bg-[#a89772]/20 text-[#f3e6c8] ring-1 ring-[#a89772]/45"
                              : "text-white/75 hover:bg-white/8 hover:text-white"
                          }`
                        }
                      >
                        {({ isActive }) => (
                          <>
                            <span className="flex min-w-0 items-center gap-2.5">
                              <SubIcon
                                aria-hidden="true"
                                className="h-3.5 w-3.5 shrink-0"
                              />
                              <span className="truncate">{item.label}</span>
                            </span>

                            {item.showOpenRoomsBadge && (
                              <span
                                className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                                  isActive
                                    ? "bg-[#f3e6c8] text-[#1e2436]"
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
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 border-r border-white/8 lg:block print:hidden">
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
