import Sidebar from "@/components/layout/admin/Sidebar";
import Topbar from "@/components/layout/admin/Topbar";
import type { AdminTab } from "@/types/admin";
import type { ReactNode } from "react";
import { useState } from "react";

interface AdminContainerProps {
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onOpenCreateRoom: () => void;
  openRoomsCount: number;
  children: ReactNode;
}

function AdminContainer({
  activeTab,
  onSelectTab,
  searchQuery,
  onSearchChange,
  onOpenCreateRoom,
  openRoomsCount,
  children,
}: AdminContainerProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-dvh w-full bg-[#f4f3f8] font-['Anuphan',system-ui,sans-serif] text-[#1f1f24] antialiased selection:bg-[#6b2bd9] selection:text-white">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={onSelectTab}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        openRoomsCount={openRoomsCount}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          onOpenCreateRoom={onOpenCreateRoom}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}

export default AdminContainer;
