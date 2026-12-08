import CreateRoomModal from "@/components/layout/admin/CreateRoomModal";
import Sidebar from "@/components/layout/admin/Sidebar";
import Topbar from "@/components/layout/admin/Topbar";
import { useAdminQuizzes } from "@/services/admin/quizzes.service";
import {
  useAdminRooms,
  useDeleteAdminRoom,
  useToggleAdminRoomStatus,
} from "@/services/admin/rooms.service";
import { useRoomsRealtimeSync } from "@/services/users/game.service";
import type { AdminOutletContext, AdminRoom } from "@/types/admin";
import { useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router";

function AdminContainer() {
  const navigate = useNavigate();
  const location = useLocation();
  const isLuckyDrawRoute = location.pathname.startsWith("/admin/lucky-draw");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [presetQuizSetId, setPresetQuizSetId] = useState<number | undefined>(
    undefined,
  );

  useRoomsRealtimeSync();

  const { data: roomsRes, isLoading: isRoomsLoading } = useAdminRooms({
    page: 1,
    limit: 100,
  });
  const rooms = roomsRes?.data ?? [];
  const { data: quizSets = [], isLoading: isQuizzesLoading } =
    useAdminQuizzes();

  const toggleStatusMutation = useToggleAdminRoomStatus();
  const deleteRoomMutation = useDeleteAdminRoom();

  const openRoomsCount = rooms.filter(
    (room) => room.status === "open" || room.status === "playing",
  ).length;

  const openCreateModal = (quizSetId?: number) => {
    setPresetQuizSetId(quizSetId);
    setIsCreateModalOpen(true);
  };

  const toggleRoomOpenStatus = (room: AdminRoom) => {
    const nextStatus =
      room.status === "open"
        ? "upcoming"
        : room.status === "upcoming"
          ? "open"
          : null;
    if (!nextStatus) return;

    toggleStatusMutation.mutate({ id: room.id, status: nextStatus });
  };

  const deleteRoom = (roomId: number) => {
    deleteRoomMutation.mutate(roomId);
  };

  const outletContext: AdminOutletContext = {
    rooms,
    quizSets,
    isRoomsLoading,
    isQuizzesLoading,
    searchQuery,
    openRoomsCount,
    openCreateModal,
    toggleRoomOpenStatus,
    deleteRoom,
    isTogglingRoom: toggleStatusMutation.isPending,
    isDeletingRoom: deleteRoomMutation.isPending,
  };

  return (
    <div className="flex min-h-dvh w-full bg-[#f3f4f8] font-['Anuphan',system-ui,sans-serif] text-[#1f2433] antialiased selection:bg-[#323b55] selection:text-white">
      <Sidebar
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        openRoomsCount={openRoomsCount}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />

        <main
          className={
            isLuckyDrawRoute
              ? "flex w-full flex-1 flex-col"
              : "mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8"
          }
        >
          <Outlet context={outletContext} />
        </main>
      </div>

      {isCreateModalOpen && (
        <CreateRoomModal
          quizSets={quizSets}
          initialQuizSetId={presetQuizSetId}
          onClose={() => {
            setIsCreateModalOpen(false);
            setPresetQuizSetId(undefined);
          }}
          onCreated={() => {
            setIsCreateModalOpen(false);
            setPresetQuizSetId(undefined);
            void navigate("/admin/rooms");
          }}
        />
      )}
    </div>
  );
}

export default AdminContainer;
