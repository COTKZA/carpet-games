import {
  Briefcase,
  Building2,
  ChevronRight,
  IdCard,
  LogOut,
  ShieldCheck,
  User,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

const MOCK_USER = {
  firstName: "ชัชวาล",
  lastName: "วัฒนากูล",
  employeeId: "TCM-0428",
  department: "ออกแบบและผลิตพรม",
  position: "หัวหน้าแผนกทอพรม",
};

const Header = () => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const initialLetter = MOCK_USER.firstName.trim().charAt(0).toUpperCase();
  const fullName = `${MOCK_USER.firstName} ${MOCK_USER.lastName}`;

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
    <header className="relative z-30 w-full border-b border-white/12 bg-[#320d6e]/65 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand wordmark matching Login visual world */}
        <div className="flex items-center gap-3">
          <span className="select-none font-['Fredoka','Anuphan',system-ui,sans-serif] text-2xl font-bold tracking-tight text-white drop-shadow-[0_2px_0_rgba(24,6,56,0.35)] sm:text-[26px]">
            Carpet Games
            <span className="ml-0.5 inline-block -rotate-6">!</span>
          </span>
        </div>

        {/* Circular profile avatar button & popover */}
        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setIsProfileOpen((prev) => !prev)}
            aria-expanded={isProfileOpen}
            aria-haspopup="dialog"
            aria-label={`เปิดข้อมูลโปรไฟล์ของ ${fullName}`}
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border-2 border-white/80 bg-white text-lg font-bold text-[#3b1280] shadow-[0_4px_14px_rgba(16,4,40,0.32)] transition hover:scale-105 hover:bg-[#f4f0ff] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {initialLetter}
          </button>

          {isProfileOpen && (
            <div
              role="dialog"
              aria-label="ข้อมูลโปรไฟล์ผู้ใช้"
              className="absolute right-0 mt-3 w-80 max-w-[calc(100vw-2rem)] origin-top-right overflow-hidden rounded-2xl border border-[#e6e2f2] bg-white text-[#1f1f24] shadow-[0_20px_50px_rgba(18,5,44,0.4)]"
            >
              {/* Profile summary header */}
              <div className="flex items-center gap-3.5 bg-[#f7f4ff] px-5 py-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#46178f] text-xl font-bold text-white shadow-[0_4px_10px_rgba(70,23,143,0.28)]">
                  {initialLetter}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-base font-bold text-[#1f1f24]">
                    {fullName}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-[#5a32a3]">
                    รหัสพนักงาน {MOCK_USER.employeeId}
                  </p>
                </div>
              </div>

              {/* Employee metadata rows */}
              <div className="space-y-2.5 px-5 py-4 text-sm">
                <div className="flex items-start gap-3">
                  <User
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#5a32a3]"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-[#666675]">
                      ชื่อ - นามสกุล
                    </p>
                    <p className="font-semibold text-[#1f1f24]">{fullName}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <IdCard
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#5a32a3]"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-[#666675]">
                      รหัสพนักงาน
                    </p>
                    <p className="font-semibold tracking-wide text-[#1f1f24]">
                      {MOCK_USER.employeeId}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Building2
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#5a32a3]"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-[#666675]">แผนก</p>
                    <p className="font-semibold text-[#1f1f24]">
                      {MOCK_USER.department}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Briefcase
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#5a32a3]"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-[#666675]">ตำแหน่ง</p>
                    <p className="font-semibold text-[#1f1f24]">
                      {MOCK_USER.position}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action buttons: Admin & Logout */}
              <div className="border-t border-[#ece8f5] p-3">
                <button
                  type="button"
                  className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-bold text-[#3b1280] transition hover:bg-[#f4f0ff] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-[#46178f]"
                >
                  <span className="flex items-center gap-2.5">
                    <ShieldCheck aria-hidden="true" className="h-4 w-4" />
                    <span>หน้าแอดมิน (Admin)</span>
                  </span>
                  <ChevronRight
                    aria-hidden="true"
                    className="h-4 w-4 text-[#7c5cb8]"
                  />
                </button>

                <div className="my-2 border-t border-[#ece8f5]" />

                <button
                  type="button"
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-bold text-[#c81e1e] transition hover:bg-[#fef2f2] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-[#c81e1e]"
                >
                  <LogOut aria-hidden="true" className="h-4 w-4" />
                  <span>ออกจากระบบ (Logout)</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
