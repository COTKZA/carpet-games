import cmtLogo from "@/assets/cmt-logo.png";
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
import { Link } from "react-router";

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
    <header className="relative z-30 w-full border-b border-white/12 bg-[#1e2436]/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Official The Carpet Maker logo */}
        <Link to="/" className="flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-white">
          <img
            src={cmtLogo}
            alt="The Carpet Maker"
            className="h-10 w-auto object-contain sm:h-11"
          />
          <span className="hidden border-l border-[#a89772]/45 pl-3 text-xs font-bold tracking-[0.16em] text-[#d4c5a3] uppercase sm:inline-block">
            Games
          </span>
        </Link>

        {/* Circular profile avatar button & popover */}
        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setIsProfileOpen((prev) => !prev)}
            aria-expanded={isProfileOpen}
            aria-haspopup="dialog"
            aria-label={`เปิดข้อมูลโปรไฟล์ของ ${fullName}`}
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border-2 border-[#a89772] bg-white text-lg font-bold text-[#323b55] shadow-[0_4px_14px_rgba(14,18,30,0.35)] transition hover:scale-105 hover:bg-[#eef1f8] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {initialLetter}
          </button>

          {isProfileOpen && (
            <div
              role="dialog"
              aria-label="ข้อมูลโปรไฟล์ผู้ใช้"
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
                    รหัสพนักงาน {MOCK_USER.employeeId}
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
                      {MOCK_USER.employeeId}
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
                      {MOCK_USER.department}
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
                      {MOCK_USER.position}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action buttons: Admin & Logout */}
              <div className="border-t border-[#e8ebf4] p-3">
                <Link
                  to="/admin"
                  onClick={() => setIsProfileOpen(false)}
                  className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-bold text-[#323b55] transition hover:bg-[#f0f3fa] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-[#323b55]"
                >
                  <span className="flex items-center gap-2.5">
                    <ShieldCheck aria-hidden="true" className="h-4 w-4" />
                    <span>หน้าแอดมิน (Admin)</span>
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

export default Header;
