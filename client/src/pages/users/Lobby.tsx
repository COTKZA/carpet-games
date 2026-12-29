import cmtLogo from "@/assets/cmt-logo.png";
import UserProfileMenu from "@/components/layout/users/UserProfileMenu";
import LobbyQrModal from "@/components/users/lobby/LobbyQrModal";
import { useAuth } from "@/contexts/AuthProvider";
import { useGameSession } from "@/contexts/GameSessionProvider";
import { useUserRoomDetail } from "@/services/users/rooms.service";
import {
  ArrowLeft,
  Clock,
  Gamepad2,
  Lock,
  LockOpen,
  Play,
  QrCode,
  Users,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";

const Lobby = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { code, lobby, lastError, leaveRoom, toggleLock, startGame } =
    useGameSession();
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const { data: roomDetail } = useUserRoomDetail(code, !lobby);

  const isAdmin = user?.role === "admin";
  const roomTitle = lobby?.room.title ?? roomDetail?.title ?? "กำลังโหลดห้อง...";
  const roomCode = lobby?.room.code ?? roomDetail?.code ?? code;
  const rounds = lobby?.room.rounds ?? roomDetail?.rounds ?? 0;
  const estimatedMinutes =
    lobby?.room.estimatedMinutes ?? roomDetail?.estimatedMinutes ?? 1;
  const playerCount = lobby?.playerCount ?? roomDetail?.playerCount ?? 0;
  const isLocked = lobby?.room.isLocked ?? roomDetail?.isLocked ?? false;

  const handleLeave = () => {
    leaveRoom();
    void navigate("/");
  };

  return (
    <header className="relative z-30 mx-auto w-full max-w-6xl px-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
      {/* Phone: logo beside the avatar. Larger screens show it in the action row */}
      <div className="mb-3 flex w-full items-center justify-between sm:justify-end lg:absolute lg:top-6 lg:right-8 lg:mb-0 lg:w-auto">
        <img
          src={cmtLogo}
          alt="The Carpet Maker"
          className="h-10 w-auto object-contain sm:hidden"
        />
        <UserProfileMenu />
      </div>

      {/* Top Room Banner matching Kahoot lobby top card */}
      <div className="flex flex-col items-center">
        <div className="flex w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white text-[#1f2433] shadow-[0_16px_40px_rgba(14,18,30,0.38)] sm:flex-row">
          {/* Left: Game title & session metadata */}
          <div className="flex flex-1 flex-col justify-center border-b border-[#e8ebf4] px-4 py-3 sm:py-4 sm:border-r sm:border-b-0 sm:px-6">
            <p className="text-xs font-semibold text-[#475375]">
              ห้องกิจกรรมที่เข้าร่วม
            </p>
            <h1 className="mt-0.5 text-lg font-bold text-[#1f2433] sm:text-xl">
              {roomTitle}
            </h1>
            <div className="mt-2 flex items-center gap-4 text-xs font-semibold text-[#525a6e]">
              <span className="inline-flex items-center gap-1.5">
                <Gamepad2
                  aria-hidden="true"
                  className="h-3.5 w-3.5 text-[#323b55]"
                />
                {rounds} ข้อ
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock
                  aria-hidden="true"
                  className="h-3.5 w-3.5 text-[#323b55]"
                />
                {estimatedMinutes} นาที
              </span>
            </div>
          </div>

          {/* Right: Bold Room Code block */}
          <div className="flex items-center justify-between gap-3 bg-[#f4f6fb] px-4 py-2.5 sm:min-w-52 sm:flex-col sm:justify-center sm:gap-0 sm:px-6 sm:py-4">
            <span className="text-xs font-bold tracking-wide text-[#475375]">
              รหัสห้องเกม
            </span>
            <p className="font-['Fredoka','Anuphan',system-ui,sans-serif] text-3xl font-bold tracking-wider text-[#1f2433] tabular-nums sm:text-4xl">
              {roomCode}
            </p>
          </div>
        </div>
      </div>

      {/* Center Action Row */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 sm:mt-6 sm:gap-4">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleLeave}
            aria-label="ออกจากห้องล็อบบี้"
            className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-[#1e2436]/80 px-3.5 text-sm font-bold text-white transition hover:bg-[#1e2436] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            <span>ออกจากห้อง</span>
          </button>

          <div className="inline-flex h-11 items-center gap-2 rounded-lg border border-white/15 bg-[#1e2436]/85 px-3.5 text-sm font-bold text-white tabular-nums">
            <Users aria-hidden="true" className="h-4 w-4 text-[#b8c2dc]" />
            <span>{playerCount}</span>
          </div>
        </div>

        <div className="hidden justify-center sm:flex">
          <img
            src={cmtLogo}
            alt="The Carpet Maker"
            className="h-12 w-auto object-contain drop-shadow-[0_3px_10px_rgba(10,14,26,0.35)] sm:h-14"
          />
        </div>

        <div className="flex items-center gap-2.5">
          {(lobby || !lastError) && (
            <button
              type="button"
              onClick={() => setIsQrModalOpen(true)}
              title="แสดง QR Code เข้าห้อง"
              aria-label="แสดง QR Code เข้าห้อง"
              className="inline-flex h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-white text-sm font-bold text-[#1f2433] shadow-[0_4px_0_#cfd5e4] transition hover:bg-[#f2f4fa] active:translate-y-0.5 active:shadow-[0_2px_0_#cfd5e4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-4"
            >
              <QrCode aria-hidden="true" className="h-4 w-4" />
              <span className="hidden sm:inline">QR Code</span>
            </button>
          )}

          {isAdmin ? (
            <>
              <button
                type="button"
                onClick={toggleLock}
                title={isLocked ? "ปลดล็อกห้อง" : "ล็อกห้องไม่ให้คนเข้าเพิ่ม"}
                aria-label={isLocked ? "ปลดล็อกห้อง" : "ล็อกห้อง"}
                className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg shadow-[0_4px_0_#cfd5e4] transition active:translate-y-0.5 active:shadow-[0_2px_0_#cfd5e4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                  isLocked
                    ? "bg-amber-400 text-[#1f2433] hover:bg-amber-300"
                    : "bg-white text-[#1f2433] hover:bg-[#f2f4fa]"
                }`}
              >
                {isLocked ? (
                  <Lock aria-hidden="true" className="h-4 w-4" />
                ) : (
                  <LockOpen aria-hidden="true" className="h-4 w-4" />
                )}
              </button>

              <button
                type="button"
                onClick={startGame}
                disabled={rounds === 0}
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg bg-white px-5 text-sm font-bold text-[#1f2433] shadow-[0_4px_0_#cfd5e4] transition hover:bg-[#f2f4fa] active:translate-y-0.5 active:shadow-[0_2px_0_#cfd5e4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Play aria-hidden="true" className="h-4 w-4 fill-current" />
                <span>เริ่มเกม</span>
              </button>
            </>
          ) : (
            <div className="inline-flex h-11 items-center gap-2 rounded-lg border border-white/15 bg-[#1e2436]/75 px-3.5 text-xs font-bold text-white/90">
              {isLocked ? (
                <>
                  <Lock aria-hidden="true" className="h-3.5 w-3.5 text-amber-300" />
                  <span>ห้องถูกล็อกแล้ว</span>
                </>
              ) : (
                <span>รอผู้จัดกดเริ่มเกม</span>
              )}
            </div>
          )}
        </div>
      </div>

      {isQrModalOpen && (
        <LobbyQrModal code={code} onClose={() => setIsQrModalOpen(false)} />
      )}
    </header>
  );
};

export default Lobby;
