import { Bell, Menu, Plus, Search } from "lucide-react";

interface TopbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onOpenCreateRoom: () => void;
  onOpenMobileMenu: () => void;
}

const Topbar = ({
  searchQuery,
  onSearchChange,
  onOpenCreateRoom,
  onOpenMobileMenu,
}: TopbarProps) => {
  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between gap-3 border-b border-[#e4e0ef] bg-[#211b31] px-4 text-white sm:px-6">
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
          className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-[#681fd6] px-3.5 text-xs font-bold text-white shadow-[0_3px_0_#3b1280] transition hover:bg-[#5818ba] active:translate-y-px active:shadow-[0_2px_0_#3b1280] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-4 sm:text-sm"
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
            placeholder="ค้นหาห้องเกม รหัสพนักงาน หรือแผนก..."
            aria-label="ค้นหาข้อมูลในระบบแอดมิน"
            className="h-9 w-full rounded-lg border border-white/12 bg-white/8 pr-3 pl-9 text-xs font-medium text-white placeholder:text-white/50 focus:border-[#a78bfa] focus:bg-white/12 focus:outline-none"
          />
        </div>
      </div>

      {/* Right: Notification icon + Admin identity badge */}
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

        <div className="flex items-center gap-2.5 border-l border-white/12 pl-3">
          <div className="hidden text-right leading-tight sm:block">
            <p className="text-xs font-bold text-white">ชัชวาล วัฒนากูล</p>
            <p className="text-[11px] font-medium text-[#c4b5fd]">
              ผู้ดูแลระบบ • TCM-0428
            </p>
          </div>
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#a78bfa] bg-[#46178f] text-sm font-bold text-white"
          >
            ช
          </span>
        </div>
      </div>
    </header>
  );
};

export default Topbar;
