import {
  Bell,
  Briefcase,
  Building2,
  ChevronRight,
  Home,
  IdCard,
  LogOut,
  Menu,
  Plus,
  Search,
  User,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";

interface TopbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onOpenCreateRoom: () => void;
  onOpenMobileMenu: () => void;
}

const MOCK_ADMIN = {
  firstName: "ชัชวาล",
  lastName: "วัฒนากูล",
  employeeId: "TCM-0428",
  department: "ออกแบบและผลิตพรม",
  position: "หัวหน้าแผนกทอพรม",
};

const Topbar = ({
  searchQuery,
  onSearchChange,
  onOpenCreateRoom,
  onOpenMobileMenu,
}: TopbarProps) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const initialLetter = MOCK_ADMIN.firstName.trim().charAt(0).toUpperCase();
  const fullName = `${MOCK_ADMIN.firstName} ${MOCK_ADMIN.lastName}`;

  useEffect(() => {
    if (!isProfileOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isProfileOpen]);

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between gap-3 border-b border-white/10 bg-[#262d42] px-4 text-white sm:px-6">
      {/* Left: Mobile drawer trigger + Primary Create Room button + Search */}
      <div className="flex flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="เปิดเมนูด้านข้าง"
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-white/80 transition hover:bg-white/10 hover:text-white lg:hidden"
        >
          <Menu aria-hidden="true" className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={onOpenCreateRoom}
          className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-[#a89772] px-3.5 text-xs font-bold text-white shadow-[0_3px_0_#76684b] transition hover:bg-[#968663] active:translate-y-px active:shadow-[0_2px_0_#76684b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-4 sm:text-sm"
        >
          <Plus aria-hidden="true" className="h-4 w-4 stroke-[2.5]" />
          <span>สร้างห้องเกมใหม่</span>
        </button>

        <div className="relative hidden max-w-xs flex-1 md:block">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-3 my-auto h-4 w-4 text-white/50"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="ค้นหาห้องเกม ชุดคำถาม หรือพนักงาน..."
            aria-label="ค้นหาข้อมูลในระบบแอดมิน"
            className="h-9 w-full rounded-lg border border-white/12 bg-white/8 pr-3 pl-9 text-xs font-medium text-white placeholder:text-white/50 focus:border-[#9aa8cc] focus:bg-white/12 focus:outline-none"
          />
        </div>
      </div>

      {/* Right: Notification + Circular profile avatar button & popover (matching Home Header) */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="การแจ้งเตือนระบบ"
          className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-white/75 transition hover:bg-white/10 hover:text-white"
        >
          <Bell aria-hidden="true" className="h-4 w-4" />
          <span
            aria-hidden="true"
            className="absolute top-2 right-2 h-2 w-2 rounded-full bg-emerald-400"
          />
        </button>

        <div
          ref={menuRef}
          className="relative border-l border-white/12 pl-3"
        >
          <button
            type="button"
            onClick={() => setIsProfileOpen((prev) => !prev)}
            aria-expanded={isProfileOpen}
            aria-haspopup="dialog"
            aria-label={`เปิดข้อมูลโปรไฟล์ของ ${fullName}`}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-[#a89772] bg-white text-base font-bold text-[#323b55] shadow-[0_4px_14px_rgba(14,18,30,0.34)] transition hover:scale-105 hover:bg-[#eef1f8] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {initialLetter}
          </button>

          {isProfileOpen && (
            <div
              role="dialog"
              aria-label="ข้อมูลโปรไฟล์ผู้ดูแลระบบ"
              className="absolute right-0 mt-3 w-80 max-w-[calc(100vw-2rem)] origin-top-right overflow-hidden rounded-2xl border border-[#dfe3ee] bg-white text-[#1f2433] shadow-[0_20px_50px_rgba(14,18,30,0.42)]"
            >
              {/* Profile summary header */}
              <div className="flex items-center gap-3.5 bg-[#f4f6fb] px-5 py-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#323b55] text-xl font-bold text-white shadow-[0_4px_10px_rgba(50,59,85,0.28)]">
                  {initialLetter}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-base font-bold text-[#1f2433]">
                    {fullName}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-[#475375]">
                    รหัสพนักงาน {MOCK_ADMIN.employeeId}
                  </p>
                </div>
              </div>

              {/* Employee metadata rows */}
              <div className="space-y-2.5 px-5 py-4 text-sm">
                <div className="flex items-start gap-3">
                  <User
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#475375]"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-[#667085]">
                      ชื่อ - นามสกุล
                    </p>
                    <p className="font-semibold text-[#1f2433]">{fullName}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <IdCard
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#475375]"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-[#667085]">
                      รหัสพนักงาน
                    </p>
                    <p className="font-semibold tracking-wide text-[#1f2433]">
                      {MOCK_ADMIN.employeeId}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Building2
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#475375]"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-[#667085]">แผนก</p>
                    <p className="font-semibold text-[#1f2433]">
                      {MOCK_ADMIN.department}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Briefcase
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#475375]"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-[#667085]">ตำแหน่ง</p>
                    <p className="font-semibold text-[#1f2433]">
                      {MOCK_ADMIN.position}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action buttons: Back to Home & Logout */}
              <div className="border-t border-[#e8ebf4] p-3">
                <Link
                  to="/"
                  onClick={() => setIsProfileOpen(false)}
                  className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-bold text-[#323b55] transition hover:bg-[#f0f3fa] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-[#323b55]"
                >
                  <span className="flex items-center gap-2.5">
                    <Home aria-hidden="true" className="h-4 w-4" />
                    <span>หน้าหลัก (Home)</span>
                  </span>
                  <ChevronRight
                    aria-hidden="true"
                    className="h-4 w-4 text-[#667396]"
                  />
                </Link>

                <div className="my-2 border-t border-[#e8ebf4]" />

                <Link
                  to="/login"
                  onClick={() => setIsProfileOpen(false)}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-bold text-[#c81e1e] transition hover:bg-[#fef2f2] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-[#c81e1e]"
                >
                  <LogOut aria-hidden="true" className="h-4 w-4" />
                  <span>ออกจากระบบ (Logout)</span>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Topbar;
