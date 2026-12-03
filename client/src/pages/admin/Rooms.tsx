import type { AdminOutletContext, RoomStatus } from "@/types/admin";
import { STATUS_BADGE } from "@/utils/adminData";
import { Lock, Play, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useOutletContext } from "react-router";

const Rooms = () => {
  const {
    rooms,
    searchQuery,
    openCreateModal,
    toggleRoomOpenStatus,
    deleteRoom,
  } = useOutletContext<AdminOutletContext>();
  const [roomFilter, setRoomFilter] = useState<"all" | RoomStatus>("all");

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredRooms = rooms.filter((room) => {
    const matchesStatus = roomFilter === "all" || room.status === roomFilter;
    const matchesSearch =
      !normalizedQuery ||
      room.title.toLowerCase().includes(normalizedQuery) ||
      room.code.toLowerCase().includes(normalizedQuery) ||
      room.quizSet.toLowerCase().includes(normalizedQuery);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Page Title & Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1f1f24] sm:text-[26px]">
            จัดการห้องเล่นเกม
          </h1>
          <p className="mt-0.5 text-xs font-medium text-[#5c5c6b] sm:text-sm">
            สร้างห้อง เปิด-ปิดสถานะ และควบคุมห้องกิจกรรมทั้งหมด (สิทธิ์เฉพาะแอดมิน)
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-[#5c5c6b]">
          <span className="text-[#5218c4]">Admin</span>
          <span>/</span>
          <span className="text-[#1f1f24]">จัดการห้องเล่นเกม</span>
        </div>
      </div>

      {/* Filter bar & Create CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e4e0ef] bg-white p-4 shadow-[0_4px_18px_rgba(24,16,52,0.05)]">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "all", label: `ทั้งหมด (${rooms.length})` },
              { id: "open", label: "เปิดให้เข้าร่วม" },
              { id: "playing", label: "กำลังแข่งขัน" },
              { id: "upcoming", label: "รอเปิดห้อง" },
              { id: "finished", label: "จบการแข่งขัน" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRoomFilter(tab.id)}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                roomFilter === tab.id
                  ? "bg-[#5218c4] text-white"
                  : "bg-[#f4f2fa] text-[#4b4b59] hover:bg-[#eae5f7]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => openCreateModal()}
          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-[#2e2e33] px-4 text-xs font-bold text-white shadow-[0_3px_0_#141418] transition hover:bg-[#1f1f24] active:translate-y-px sm:text-sm"
        >
          <Plus aria-hidden="true" className="h-4 w-4" />
          <span>สร้างห้องเล่นเกมใหม่</span>
        </button>
      </div>

      {/* Rooms Table */}
      <section className="overflow-hidden rounded-2xl border border-[#e4e0ef] bg-white shadow-[0_4px_18px_rgba(24,16,52,0.05)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] text-left text-sm">
            <thead className="border-b border-[#e8e4f3] bg-[#f8f6fc] text-xs font-bold text-[#4b4b59]">
              <tr>
                <th className="px-5 py-3.5">รหัสห้อง</th>
                <th className="px-5 py-3.5">ชื่อห้องและชุดคำถาม</th>
                <th className="px-5 py-3.5">ผู้เล่น</th>
                <th className="px-5 py-3.5">ตั้งค่าเกม</th>
                <th className="px-5 py-3.5">สถานะ</th>
                <th className="px-5 py-3.5 text-right">จัดการ (แอดมิน)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#efecf7]">
              {filteredRooms.map((room) => {
                const status = STATUS_BADGE[room.status];
                const canToggle =
                  room.status === "open" || room.status === "upcoming";

                return (
                  <tr key={room.id} className="hover:bg-[#faf9fd]">
                    <td className="px-5 py-4">
                      <span className="rounded-md bg-[#f2edfc] px-2.5 py-1 font-['Fredoka','Anuphan',system-ui,sans-serif] text-xs font-bold text-[#46178f]">
                        {room.code}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-bold text-[#1f1f24]">{room.title}</p>
                      <p className="mt-0.5 text-xs text-[#5c5c6b]">
                        {room.quizSet} • สร้างเมื่อ {room.createdAt}
                      </p>
                    </td>
                    <td className="px-5 py-4 font-semibold text-[#1f1f24] tabular-nums">
                      {room.maxPlayers === null
                        ? `${room.players} คน (ไม่จำกัด)`
                        : `${room.players} / ${room.maxPlayers} คน`}
                    </td>
                    <td className="px-5 py-4 text-xs font-semibold text-[#5c5c6b]">
                      {room.rounds} ข้อ • {room.timePerQuestion} วิ/ข้อ
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${status.badgeClass}`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 rounded-full ${status.dotClass}`}
                        />
                        {status.label}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {canToggle && (
                          <button
                            type="button"
                            onClick={() => toggleRoomOpenStatus(room.id)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#dfd9ef] bg-white px-3 py-1.5 text-xs font-bold text-[#3b1280] transition hover:bg-[#f4f0ff]"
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
                          onClick={() => deleteRoom(room.id)}
                          aria-label={`ลบห้อง ${room.title}`}
                          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#7c7c8d] transition hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 aria-hidden="true" className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredRooms.length === 0 && (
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
      </section>
    </div>
  );
};

export default Rooms;
