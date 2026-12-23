import cmtLogo from "@/assets/cmt-logo.png";
import UserProfileMenu from "@/components/layout/users/UserProfileMenu";
import { useAuth } from "@/contexts/AuthProvider";
import { Armchair, Gamepad2, Vote } from "lucide-react";
import { Link, NavLink } from "react-router";

const NAV_ITEMS = [
  {
    to: "/",
    label: "ห้องเกม",
    icon: Gamepad2,
    activeClass: "bg-white/15 text-white ring-1 ring-[#a89772]/60",
  },
  {
    to: "/vote",
    label: "โหวต",
    icon: Vote,
    activeClass: "bg-[#a89772]/25 text-[#f3e6c8] ring-1 ring-[#a89772]/70",
  },
  {
    to: "/seating",
    label: "โต๊ะของฉัน",
    icon: Armchair,
    activeClass:
      "bg-emerald-500/25 text-emerald-100 ring-1 ring-emerald-400/60",
  },
];

const Header = () => {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <>
      <header className="relative z-30 w-full border-b border-white/12 bg-[#1e2436]/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Official The Carpet Maker logo + Primary Nav */}
          <div className="flex items-center gap-4 sm:gap-6">
            <Link
              to="/"
              className="flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-white"
            >
              <img
                src={cmtLogo}
                alt="The Carpet Maker"
                className="h-10 w-auto object-contain sm:h-11"
              />
              <span className="hidden border-l border-[#a89772]/45 pl-3 text-xs font-bold tracking-[0.16em] text-[#d4c5a3] uppercase md:inline-block">
                Games
              </span>
            </Link>

            <nav
              aria-label="เมนูหลัก"
              className="hidden items-center gap-1.5 sm:flex"
            >
              {NAV_ITEMS.map(({ to, label, icon: Icon, activeClass }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === "/"}
                  className={({ isActive }) =>
                    `inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-sm font-bold whitespace-nowrap transition focus-visible:outline-2 focus-visible:outline-white ${
                      isActive
                        ? activeClass
                        : "text-white/80 hover:bg-white/10 hover:text-white"
                    }`
                  }
                >
                  <Icon aria-hidden="true" className="h-4 w-4" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>
          </div>

          <UserProfileMenu />
        </div>
      </header>

      {/* มือถือ: โลโก้ เมนู 3 รายการ และรูปโปรไฟล์อยู่แถวเดียวกันไม่พอ จึงย้ายเมนูมาไว้ด้านล่าง */}
      <nav
        aria-label="เมนูหลัก"
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-3 gap-1 border-t border-white/15 bg-[#1e2436] px-2 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] sm:hidden"
      >
        {NAV_ITEMS.map(({ to, label, icon: Icon, activeClass }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `flex min-h-13 flex-col items-center justify-center gap-1 rounded-lg text-xs font-bold focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white ${
                isActive ? activeClass : "text-white/80 active:bg-white/10"
              }`
            }
          >
            <Icon aria-hidden="true" className="h-5 w-5" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </>
  );
};

export default Header;
