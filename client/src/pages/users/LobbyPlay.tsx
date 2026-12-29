import { useAuth } from "@/contexts/AuthProvider";
import { useGameSession } from "@/contexts/GameSessionProvider";
import LobbyContaniner from "@/layouts/users/LobbyContaniner";
import {
  useUserRoomDetail,
  useUserRoomOlderPlayers,
} from "@/services/users/rooms.service";
import type { LobbyPlayer } from "@/types/users";
import { getAvatarBg } from "@/utils/adminData";
import { RefreshCw, Users } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";

const LobbyPlay = () => {
  const { user } = useAuth();
  const { code, lobby, isConnected, lastError } = useGameSession();
  const { data: roomDetail } = useUserRoomDetail(code, !lobby);
  // จุดเริ่มโหลดรายชื่อเก่า กำหนดเมื่อกด "ดูเพิ่มเติม" ครั้งแรก
  const [olderBeforeId, setOlderBeforeId] = useState<number | null>(null);
  const olderPlayers = useUserRoomOlderPlayers(code, olderBeforeId);

  const players = lobby?.players ?? roomDetail?.players ?? [];
  const totalPlayerCount =
    lobby?.playerCount ?? roomDetail?.playerCount ?? players.length;
  const rounds = lobby?.room.rounds ?? roomDetail?.rounds ?? 0;

  // ห้องส่งมาเฉพาะคนที่เข้าล่าสุด คนที่เข้าก่อนหน้านั้นจึงใช้ข้อมูลบัญชีของตัวเอง
  const currentUserPlayer: LobbyPlayer | null =
    players.find(
      (player) => player.userId === user?.id || player.isCurrentUser,
    ) ??
    (lobby && user
      ? {
          id: 0,
          userId: user.id,
          employeeId: user.employee_id,
          name: user.name,
          department: user.department,
          role: user.role,
          isConnected,
        }
      : null);

  const othersById = new Map<number, LobbyPlayer>();
  for (const player of [
    ...[...players].reverse(),
    ...(olderPlayers.data?.pages.flatMap((page) => page.players) ?? []),
  ]) {
    if (
      player.userId !== currentUserPlayer?.userId &&
      !othersById.has(player.userId)
    ) {
      othersById.set(player.userId, player);
    }
  }
  const visibleOtherPlayers = [...othersById.values()];

  const displayedCount =
    (currentUserPlayer ? 1 : 0) + visibleOtherPlayers.length;
  const hiddenCount = Math.max(0, totalPlayerCount - displayedCount);
  const oldestLiveId =
    players.length > 0 ? Math.min(...players.map((player) => player.id)) : null;
  const canLoadMore =
    olderPlayers.hasNextPage ||
    olderPlayers.isError ||
    olderBeforeId !== oldestLiveId;

  const handleLoadMore = () => {
    if (olderPlayers.hasNextPage) {
      void olderPlayers.fetchNextPage();
    } else if (olderPlayers.isError) {
      void olderPlayers.refetch();
    } else {
      // ครั้งแรก หรือมีคนเข้าใหม่จนรายชื่อสดเลื่อนพ้นช่วงที่เคยโหลดไว้
      setOlderBeforeId(oldestLiveId);
    }
  };

  // เข้าห้องไม่สำเร็จ ต่างจากข้อผิดพลาดชั่วคราวหลังเข้าห้องแล้ว
  const isJoinRejected = Boolean(lastError) && !lobby;

  return (
    <LobbyContaniner>
      {/* Waiting status indicator */}
      <div className="mt-1 flex flex-col items-center gap-2">
        <div className="inline-flex items-center gap-2.5 rounded-2xl border border-white/15 bg-[#1e2436]/75 px-4 py-2 text-sm font-semibold text-white/95 sm:px-5">
          <span
            aria-hidden="true"
            className={`h-2.5 w-2.5 shrink-0 rounded-full ${
              isConnected && !isJoinRejected
                ? "animate-pulse bg-emerald-400"
                : "bg-amber-400"
            }`}
          />
          <span>
            {!isConnected
              ? "กำลังเชื่อมต่อห้องล็อบบี้แบบเรียลไทม์..."
              : isJoinRejected
                ? "ยังเข้าห้องนี้ไม่ได้"
                : rounds === 0
                  ? "ชุดคำถามในห้องนี้ยังไม่มีข้อคำถาม กรุณาเพิ่มคำถามก่อนเริ่มเกม"
                  : "กำลังรอผู้เข้าร่วมคนอื่นและรอผู้จัดเริ่มเกม..."}
          </span>
        </div>

        {lastError && (
          <p
            role="alert"
            className="rounded-lg bg-red-500/20 px-4 py-2 text-center text-sm font-semibold text-red-100"
          >
            {lastError}
          </p>
        )}

        {isJoinRejected && (
          <Link
            to={`/join/${code}`}
            replace
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-white px-4 text-sm font-bold text-[#1f2433] transition hover:bg-[#f2f4fa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <RefreshCw aria-hidden="true" className="h-4 w-4" />
            <span>ตรวจสอบห้องอีกครั้ง</span>
          </Link>
        )}

        <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1 text-xs font-bold text-white/95 tabular-nums">
          <Users aria-hidden="true" className="h-3.5 w-3.5 text-amber-300" />
          <span>ผู้เล่นในห้องทั้งหมด {totalPlayerCount.toLocaleString()} คน</span>
        </div>
      </div>

      {/* Joined Players Roster Grid */}
      <section
        aria-label="รายชื่อผู้เล่นในห้อง"
        className="mt-5 flex flex-1 flex-col items-center gap-5 sm:mt-6 sm:justify-center"
      >
        {totalPlayerCount === 0 ? (
          <p className="text-center text-sm font-medium text-white/75">
            ยังไม่มีผู้เล่นเข้าร่วมห้องในขณะนี้
          </p>
        ) : (
          <>
            {/* Pinned Current User Card */}
            {currentUserPlayer && (
              <div className="flex justify-center">
                <div
                  className={`inline-flex items-center gap-3 rounded-xl border border-white/70 bg-[#414c6d]/95 px-4 py-2.5 shadow-[0_8px_22px_rgba(14,18,30,0.3)] ring-2 ring-white/25 ${
                    !currentUserPlayer.isConnected ? "opacity-60" : ""
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/40 text-sm font-bold text-white shadow-sm ${getAvatarBg(currentUserPlayer.userId)}`}
                  >
                    {currentUserPlayer.name.trim().charAt(0).toUpperCase()}
                  </span>

                  <div className="min-w-0 text-left">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white sm:text-base">
                        {currentUserPlayer.name}
                      </span>
                      <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-[#323b55]">
                        คุณ
                      </span>
                    </div>
                    <p className="text-xs font-medium text-white/80">
                      {currentUserPlayer.department}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Other Players (latest first, older ones load on demand) */}
            {visibleOtherPlayers.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5">
                {visibleOtherPlayers.map((player) => {
                  const initial = player.name.trim().charAt(0).toUpperCase();
                  const avatarBg = getAvatarBg(player.userId);

                  return (
                    <div
                      key={player.userId}
                      className={`inline-flex max-w-full items-center gap-3 rounded-xl border border-white/12 bg-[#1e2436]/80 px-3 py-2 shadow-[0_8px_22px_rgba(14,18,30,0.3)] transition hover:-translate-y-0.5 hover:bg-[#272f45]/90 sm:px-4 sm:py-2.5 ${
                        !player.isConnected ? "opacity-60" : ""
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/40 text-sm font-bold text-white shadow-sm ${avatarBg}`}
                      >
                        {initial}
                      </span>

                      <div className="min-w-0 text-left">
                        <span className="block text-sm font-bold text-white sm:text-base">
                          {player.name}
                        </span>
                        <p className="text-xs font-medium text-white/80">
                          {player.department}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Hidden Players Summary & Optional Load More */}
            {hiddenCount > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <span className="rounded-full border border-white/20 bg-[#1e2436]/85 px-4 py-1.5 text-xs font-bold text-white/90 tabular-nums">
                  + อีก {hiddenCount.toLocaleString()} คนในห้อง
                </span>
                {canLoadMore && (
                  <button
                    type="button"
                    onClick={handleLoadMore}
                    disabled={olderPlayers.isFetching}
                    className="min-h-11 cursor-pointer rounded-full border border-white/30 bg-white/15 px-5 text-sm font-bold text-white transition hover:bg-white/25 disabled:cursor-wait disabled:opacity-60"
                  >
                    {olderPlayers.isFetching
                      ? "กำลังโหลด..."
                      : olderPlayers.isError
                        ? "โหลดไม่สำเร็จ ลองอีกครั้ง"
                        : "ดูเพิ่มเติม"}
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </section>
    </LobbyContaniner>
  );
};

export default LobbyPlay;
