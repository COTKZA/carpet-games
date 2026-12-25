import DeleteRoomModal from "@/components/admin/rooms/DeleteRoomModal";
import RoomFormModal from "@/components/admin/rooms/RoomFormModal";
import RoomQrModal from "@/components/admin/rooms/RoomQrModal";
import Pagination from "@/components/common/Pagination";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useAdminRooms } from "@/services/admin/rooms.service";
import type { AdminOutletContext, AdminRoom, RoomStatus } from "@/types/admin";
import { formatThaiDateTime, STATUS_BADGE } from "@/utils/adminData";
import {
  ExternalLink,
  Lock,
  Pencil,
  Play,
  Plus,
  QrCode,
  Search,
  Trash2,
  Trophy,
  X,
} from "lucide-react";
import { useState } from "react";
import { Link, useOutletContext } from "react-router";

const Rooms = () => {
  const {
    rooms: allRoomsSummary,
    quizSets,
    openCreateModal,
    toggleRoomOpenStatus,
    isTogglingRoom,
  } = useOutletContext<AdminOutletContext>();

  const [roomFilter, setRoomFilter] = useState<"all" | RoomStatus>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebouncedValue(searchQuery, 300);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [deletingRoom, setDeletingRoom] = useState<AdminRoom | null>(null);
  const [editingRoom, setEditingRoom] = useState<AdminRoom | null>(null);
  const [qrRoom, setQrRoom] = useState<AdminRoom | null>(null);

  const {
    data: response,
    isLoading,
    isFetching,
  } = useAdminRooms({
    status: roomFilter === "all" ? undefined : roomFilter,
    search: debouncedSearch,
    page,
    limit,
  });

  const rooms = response?.data ?? [];
  const pagination = response?.pagination ?? {
    total: 0,
    page,
    limit,
    total_page: 0,
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setPage(1);
  };

  const handleFilterChange = (nextFilter: "all" | RoomStatus) => {
    setRoomFilter(nextFilter);
    setPage(1);
  };

  const handleLimitChange = (nextLimit: number) => {
    setLimit(nextLimit);
    setPage(1);
  };

  const totalAllCount =
    roomFilter === "all" && !debouncedSearch.trim()
      ? pagination.total
      : allRoomsSummary.length;

  return (
    <div className="space-y-6">
      {/* Page Title & Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1f1f24] sm:text-[26px]">
            จัดการห้องเล่นเกม
          </h1>
          <p className="mt-0.5 text-xs font-medium text-[#5c5c6b] sm:text-sm">
            สร้างและแก้ไขห้อง เปิด-ปิดสถานะ และควบคุมห้องกิจกรรมทั้งหมด (สิทธิ์เฉพาะแอดมิน)
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-[#525a6e]">
          <span className="text-[#323b55]">Admin</span>
          <span>/</span>
          <span className="text-[#1f2433]">จัดการห้องเล่นเกม</span>
        </div>
      </div>

      {/* Filter bar & Create CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e2e6f0] bg-white p-4 shadow-[0_4px_18px_rgba(14,18,30,0.05)]">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "all", label: `ทั้งหมด (${totalAllCount})` },
              { id: "open", label: "เปิดให้เข้าร่วม" },
              { id: "playing", label: "กำลังแข่งขัน" },
              { id: "upcoming", label: "รอเปิดห้อง" },
              { id: "finished", label: "จบการแข่งขัน" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleFilterChange(tab.id)}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                roomFilter === tab.id
                  ? "bg-[#323b55] text-white"
                  : "bg-[#eef1f8] text-[#475375] hover:bg-[#e1e6f2]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto">
          <div className="relative flex-1 sm:w-64 sm:flex-none">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-3 my-auto h-4 w-4 text-[#667085]"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="ค้นหารหัสห้อง ชื่อห้อง หรือชุดคำถาม..."
              aria-label="ค้นหาห้องเล่นเกม"
              className="h-10 w-full rounded-lg border border-[#d6dce8] bg-[#f8f9fc] pr-8 pl-9 text-xs font-medium text-[#1f2433] placeholder:text-[#7c8499] focus:border-[#323b55] focus:bg-white focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => handleSearchChange("")}
                aria-label="ล้างคำค้นหาห้องเล่นเกม"
                className="absolute inset-y-0 right-2 my-auto flex h-5 w-5 cursor-pointer items-center justify-center rounded text-[#667085] hover:bg-[#e8ecf5] hover:text-[#1f2433]"
              >
                <X aria-hidden="true" className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => openCreateModal()}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-[#323b55] px-4 text-xs font-bold text-white shadow-[0_3px_0_#1c2233] transition hover:bg-[#272f45] active:translate-y-px sm:text-sm"
          >
            <Plus aria-hidden="true" className="h-4 w-4" />
            <span>สร้างห้องเล่นเกมใหม่</span>
          </button>
        </div>
      </div>

      {/* Rooms Table */}
      <section className="overflow-hidden rounded-2xl border border-[#e2e6f0] bg-white shadow-[0_4px_18px_rgba(14,18,30,0.05)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-230 text-left text-sm">
            <thead className="border-b border-[#e2e6f0] bg-[#f4f6fb] text-xs font-bold text-[#475375]">
              <tr>
                <th className="px-5 py-3.5">รหัสห้อง</th>
                <th className="px-5 py-3.5">ชื่อห้องและชุดคำถาม</th>
                <th className="px-5 py-3.5">ผู้เล่น</th>
                <th className="px-5 py-3.5">ตั้งค่าเกม</th>
                <th className="px-5 py-3.5">สถานะ</th>
                <th className="px-5 py-3.5 text-right">จัดการ (แอดมิน)</th>
              </tr>
            </thead>
            <tbody
              className={`divide-y divide-[#eaedf5] transition-opacity ${
                isFetching && !isLoading ? "opacity-60" : "opacity-100"
              }`}
            >
              {isLoading && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-sm font-medium text-[#666675]"
                  >
                    กำลังโหลดรายการห้องเล่นเกม...
                  </td>
                </tr>
              )}

              {!isLoading &&
                rooms.map((room) => {
                  const status = STATUS_BADGE[room.status];
                  const isBeforeGame =
                    room.status === "open" || room.status === "upcoming";

                  return (
                    <tr key={room.id} className="hover:bg-[#f7f8fc]">
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span className="rounded-md bg-[#eaedf5] px-2.5 py-1 font-['Fredoka','Anuphan',system-ui,sans-serif] text-xs font-bold text-[#323b55]">
                          {room.code}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-bold text-[#1f2433]">{room.title}</p>
                        <p className="mt-0.5 text-xs text-[#525a6e]">
                          {room.quizSet} • สร้างเมื่อ{" "}
                          {formatThaiDateTime(room.createdAt)}
                        </p>
                      </td>
                      <td className="px-5 py-4 font-semibold text-[#1f2433] tabular-nums">
                        {room.maxPlayers === null
                          ? `${room.players} คน (ไม่จำกัด)`
                          : `${room.players} / ${room.maxPlayers} คน`}
                      </td>
                      <td className="px-5 py-4 text-xs font-semibold text-[#525a6e]">
                        {room.rounds} ข้อ • {room.timePerQuestion} วิ/ข้อ
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap ${status.badgeClass}`}
                        >
                          <span
                            aria-hidden="true"
                            className={`h-1.5 w-1.5 rounded-full ${status.dotClass}`}
                          />
                          {status.label}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2 whitespace-nowrap">
                          {room.status === "finished" ? (
                            <Link
                              to={`/result/${room.code}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#d3d9e8] bg-white px-3 py-1.5 text-xs font-bold text-[#323b55] transition hover:bg-[#f0f3fa]"
                            >
                              <Trophy
                                aria-hidden="true"
                                className="h-3.5 w-3.5 text-amber-600"
                              />
                              <span>ดูผล</span>
                            </Link>
                          ) : (
                            <Link
                              to={
                                room.status === "playing"
                                  ? `/game/${room.code}`
                                  : `/lobby/${room.code}`
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-[#323b55] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#272f45]"
                            >
                              <ExternalLink
                                aria-hidden="true"
                                className="h-3.5 w-3.5"
                              />
                              <span>คุมห้อง</span>
                            </Link>
                          )}

                          {room.status !== "finished" && (
                            <button
                              type="button"
                              onClick={() => setQrRoom(room)}
                              aria-label={`QR Code และลิงก์ห้อง ${room.title}`}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#d3d9e8] bg-white px-3 py-1.5 text-xs font-bold text-[#323b55] transition hover:bg-[#f0f3fa]"
                            >
                              <QrCode
                                aria-hidden="true"
                                className="h-3.5 w-3.5"
                              />
                              <span>QR / ลิงก์</span>
                            </button>
                          )}

                          {isBeforeGame && (
                            <button
                              type="button"
                              onClick={() => setEditingRoom(room)}
                              aria-label={`แก้ไขห้อง ${room.title}`}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#d3d9e8] bg-white px-3 py-1.5 text-xs font-bold text-[#323b55] transition hover:bg-[#f0f3fa]"
                            >
                              <Pencil
                                aria-hidden="true"
                                className="h-3.5 w-3.5"
                              />
                              <span>แก้ไข</span>
                            </button>
                          )}

                          {isBeforeGame && (
                            <button
                              type="button"
                              disabled={isTogglingRoom}
                              onClick={() => toggleRoomOpenStatus(room)}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#d3d9e8] bg-white px-3 py-1.5 text-xs font-bold text-[#323b55] transition hover:bg-[#f0f3fa] disabled:opacity-50"
                            >
                              {room.status === "open" ? (
                                <>
                                  <Lock
                                    aria-hidden="true"
                                    className="h-3.5 w-3.5"
                                  />
                                  <span>ปิดชั่วคราว</span>
                                </>
                              ) : (
                                <>
                                  <Play
                                    aria-hidden="true"
                                    className="h-3.5 w-3.5"
                                  />
                                  <span>เปิดห้อง</span>
                                </>
                              )}
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={room.status === "playing"}
                            onClick={() => setDeletingRoom(room)}
                            aria-label={`ลบห้อง ${room.title}`}
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#7c7c8d] transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Trash2 aria-hidden="true" className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}

              {!isLoading && rooms.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-sm font-medium text-[#666675]"
                  >
                    ไม่พบห้องเล่นเกมที่ตรงกับเงื่อนไขที่เลือก
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          pagination={pagination}
          onPageChange={setPage}
          onLimitChange={handleLimitChange}
          isLoading={isFetching}
        />
      </section>

      {deletingRoom && (
        <DeleteRoomModal
          room={deletingRoom}
          onClose={() => setDeletingRoom(null)}
          onDeleted={() => {
            if (rooms.length === 1 && page > 1) {
              setPage((prev) => Math.max(1, prev - 1));
            }
          }}
        />
      )}

      {editingRoom && (
        <RoomFormModal
          room={editingRoom}
          quizSets={quizSets}
          onClose={() => setEditingRoom(null)}
          onSaved={() => setEditingRoom(null)}
        />
      )}

      {qrRoom && <RoomQrModal room={qrRoom} onClose={() => setQrRoom(null)} />}
    </div>
  );
};

export default Rooms;
