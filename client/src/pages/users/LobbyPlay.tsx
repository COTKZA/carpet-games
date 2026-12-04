import { useAuth } from "@/contexts/AuthProvider";
import { useGameSession } from "@/contexts/GameSessionProvider";
import LobbyContaniner from "@/layouts/users/LobbyContaniner";
import { useUserRoomDetail } from "@/services/users/rooms.service";
import { getAvatarBg } from "@/utils/adminData";

const LobbyPlay = () => {
  const { user } = useAuth();
  const { code, lobby, isConnected, lastError } = useGameSession();
  const { data: roomDetail } = useUserRoomDetail(code);

  const players = lobby?.players ?? roomDetail?.players ?? [];
  const rounds = lobby?.room.rounds ?? roomDetail?.rounds ?? 0;

  return (
    <LobbyContaniner>
      {/* Waiting status indicator */}
      <div className="mt-1 flex flex-col items-center gap-2">
        <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-[#1e2436]/75 px-5 py-2 text-xs font-semibold text-white/95 sm:text-sm">
          <span
            aria-hidden="true"
            className={`h-2.5 w-2.5 rounded-full ${
              isConnected ? "animate-pulse bg-emerald-400" : "bg-amber-400"
            }`}
          />
          <span>
            {!isConnected
              ? "กำลังเชื่อมต่อห้องล็อบบี้แบบเรียลไทม์..."
              : rounds === 0
                ? "ชุดคำถามในห้องนี้ยังไม่มีข้อคำถาม กรุณาเพิ่มคำถามก่อนเริ่มเกม"
                : "กำลังรอผู้เข้าร่วมคนอื่นและรอผู้จัดเริ่มเกม..."}
          </span>
        </div>

        {lastError && (
          <p className="rounded-lg bg-red-500/20 px-4 py-1.5 text-xs font-semibold text-red-200">
            {lastError}
          </p>
        )}
      </div>

      {/* Joined Players Roster Grid */}
      <section
        aria-label="รายชื่อผู้เล่นในห้อง"
        className="mt-7 flex flex-1 flex-col justify-center"
      >
        {players.length === 0 ? (
          <p className="text-center text-sm font-medium text-white/75">
            ยังไม่มีผู้เล่นเข้าร่วมห้องในขณะนี้
          </p>
        ) : (
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-3.5">
            {players.map((player) => {
              const isCurrentUser = player.userId === user?.id;
              const initial = player.name.trim().charAt(0).toUpperCase();
              const avatarBg = getAvatarBg(player.userId);

              return (
                <div
                  key={player.userId}
                  className={`inline-flex items-center gap-3 rounded-xl border px-4 py-2.5 shadow-[0_8px_22px_rgba(14,18,30,0.3)] transition hover:-translate-y-0.5 ${
                    isCurrentUser
                      ? "border-white/70 bg-[#414c6d]/95 ring-2 ring-white/25"
                      : "border-white/12 bg-[#1e2436]/80 hover:bg-[#272f45]/90"
                  } ${!player.isConnected ? "opacity-60" : ""}`}
                >
                  <span
                    aria-hidden="true"
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/40 text-sm font-bold text-white shadow-sm ${avatarBg}`}
                  >
                    {initial}
                  </span>

                  <div className="min-w-0 text-left">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white sm:text-base">
                        {player.name}
                      </span>
                      {isCurrentUser && (
                        <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-[#323b55]">
                          คุณ
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] font-medium text-white/75">
                      {player.department}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </LobbyContaniner>
  );
};

export default LobbyPlay;
