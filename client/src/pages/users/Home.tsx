import LoadError from "@/components/users/LoadError";
import { useAuth } from "@/contexts/AuthProvider";
import UserContaniner from "@/layouts/users/UserContaniner";
import { useRoomsRealtimeSync } from "@/services/users/game.service";
import { useUserRooms } from "@/services/users/rooms.service";
import type { RoomIcon } from "@/types/admin";
import { getRoomThemeStyle } from "@/utils/adminData";
import {
  Armchair,
  ArrowRight,
  Clock,
  Gamepad2,
  Lock,
  Palette,
  Play,
  ShieldAlert,
  Sparkles,
  Users,
  Vote,
  Zap,
} from "lucide-react";
import { Link, useNavigate } from "react-router";

const renderGameIcon = (icon: RoomIcon) => {
  const iconClass =
    "h-10 w-10 text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.25)]";
  switch (icon) {
    case "sparkles":
      return <Sparkles aria-hidden="true" className={iconClass} />;
    case "shield":
      return <ShieldAlert aria-hidden="true" className={iconClass} />;
    case "palette":
      return <Palette aria-hidden="true" className={iconClass} />;
    case "zap":
      return <Zap aria-hidden="true" className={iconClass} />;
  }
};

const Home = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  useRoomsRealtimeSync();
  const {
    data: rooms = [],
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useUserRooms();

  const openRoomsCount = rooms.filter((room) => room.status === "open").length;

  return (
    <UserContaniner>
      {/* Page title & active room status */}
      <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white drop-shadow-[0_2px_0_rgba(14,18,30,0.38)] sm:text-4xl">
            เลือกห้องเล่นเกม
          </h1>
          <p className="mt-1.5 text-sm text-white/85 sm:text-base">
            เลือกห้องกิจกรรมที่เปิดอยู่ด้านล่าง แล้วกดเข้าร่วมเพื่อเข้าสู่สนามแข่งขันได้ทันที
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/seating"
            className="hidden min-h-11 w-fit items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/20 px-4 py-2 text-xs font-bold text-emerald-100 shadow-[0_6px_18px_rgba(14,18,30,0.28)] transition hover:-translate-y-0.5 hover:bg-emerald-500/30 sm:inline-flex sm:text-sm"
          >
            <Armchair aria-hidden="true" className="h-4 w-4 text-emerald-200" />
            <span>โต๊ะของฉัน</span>
            <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
          </Link>

          <Link
            to="/vote"
            className="hidden min-h-11 w-fit items-center gap-2 rounded-full border border-[#d4c5a3]/50 bg-[#a89772]/25 px-4 py-2 text-xs font-bold text-[#f7ecd2] shadow-[0_6px_18px_rgba(14,18,30,0.28)] transition hover:-translate-y-0.5 hover:bg-[#a89772]/35 sm:inline-flex sm:text-sm"
          >
            <Vote aria-hidden="true" className="h-4 w-4 text-[#f3e6c8]" />
            <span>ไปหน้าโหวตขวัญใจ</span>
            <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
          </Link>

          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-[#1e2436]/80 px-4 py-2 text-xs font-bold text-white shadow-[0_6px_18px_rgba(14,18,30,0.28)] sm:text-sm">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-full bg-emerald-400"
            />
            <span>เปิดให้เข้าร่วม {openRoomsCount} ห้อง</span>
          </div>
        </div>
      </div>

      {/* Game room cards grid */}
      <section aria-label="รายการห้องเล่นเกม">
        {isLoading ? (
          <div className="rounded-2xl border border-white/15 bg-[#1e2436]/75 px-5 py-12 text-center text-sm font-semibold text-white/85">
            กำลังโหลดรายการห้องเล่นเกม...
          </div>
        ) : isError && rooms.length === 0 ? (
          <LoadError
            title="โหลดรายการห้องเล่นเกมไม่สำเร็จ"
            isRetrying={isFetching}
            onRetry={() => void refetch()}
          />
        ) : rooms.length === 0 ? (
          <div className="rounded-2xl border border-white/15 bg-[#1e2436]/75 px-5 py-12 text-center">
            <p className="text-base font-bold text-white">
              ยังไม่มีห้องเล่นเกมที่เปิดอยู่ในขณะนี้
            </p>
            <p className="mt-1.5 text-sm text-white/75">
              รอผู้ดูแลระบบเปิดห้องกิจกรรม แล้วรายการจะอัปเดตให้อัตโนมัติทันที
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {rooms.map((room) => {
              const isFull =
                room.maxPlayers !== null && room.players >= room.maxPlayers;
              const isAdmin = user?.role === "admin";
              const isOpen =
                (room.status === "open" && !room.isLocked && !isFull) ||
                (isAdmin &&
                  (room.status === "open" ||
                    room.status === "upcoming" ||
                    room.status === "playing"));
              const theme = getRoomThemeStyle(room.coverTheme);

              const statusLabel =
                room.status === "playing"
                  ? "กำลังแข่งขัน"
                  : room.status === "open"
                    ? room.isLocked
                      ? "ล็อกห้องชั่วคราว"
                      : isFull
                        ? "ห้องเต็มแล้ว"
                        : "เปิดให้เข้าร่วม"
                    : "เปิดเร็วๆ นี้";

              const buttonLabel =
                room.status === "playing" && isAdmin
                  ? "เข้าควบคุมห้อง"
                  : room.status === "open" && !room.isLocked && !isFull
                    ? "เข้าร่วม"
                    : isAdmin
                      ? "เข้าห้อง (แอดมิน)"
                      : room.status === "playing"
                        ? "กำลังแข่งขันอยู่"
                        : room.isLocked
                          ? "ห้องถูกล็อก"
                          : isFull
                            ? "ห้องเต็มแล้ว"
                            : "ยังไม่เปิดให้เข้าร่วม";

              return (
                <article
                  key={room.id}
                  className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-[0_16px_40px_rgba(14,18,30,0.34)] transition-transform duration-200 hover:-translate-y-1"
                >
                  {/* Game visual cover preview */}
                  <div
                    className={`relative flex h-34 flex-col justify-between overflow-hidden p-4 sm:h-44 ${theme.coverBg}`}
                  >
                    {/* Geometric game cover backdrop */}
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute -right-10 -bottom-12 h-40 w-40 rounded-full opacity-55 ${theme.coverAccent}`}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-10 -left-10 h-32 w-32 rotate-12 rounded-3xl bg-white/10"
                    />

                    {/* Top status & room code row */}
                    <div className="relative z-10 flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold shadow-sm ${
                          room.status === "open" && !room.isLocked && !isFull
                            ? "bg-white text-[#14532d]"
                            : "bg-black/35 text-white/95"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-2 w-2 rounded-full ${
                            room.status === "open" && !room.isLocked && !isFull
                              ? "bg-emerald-500"
                              : room.status === "playing"
                                ? "bg-sky-300"
                                : "bg-amber-300"
                          }`}
                        />
                        {statusLabel}
                      </span>

                      <span className="rounded-lg bg-black/30 px-2.5 py-1 text-xs font-bold tracking-wider text-white">
                        {room.code}
                      </span>
                    </div>

                    {/* Center stylized game emblem */}
                    <div className="relative z-10 flex flex-1 items-center justify-center">
                      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/25 bg-white/15 shadow-[0_10px_24px_rgba(0,0,0,0.2)] sm:h-20 sm:w-20">
                        {renderGameIcon(room.icon)}
                      </div>
                    </div>
                  </div>

                  {/* Game details & Join button */}
                  <div className="flex flex-1 flex-col p-4 sm:p-5">
                    <h2 className="text-lg leading-snug font-bold text-[#1f1f24]">
                      {room.title}
                    </h2>

                    <p className="mt-2 flex-1 text-sm leading-relaxed text-[#525260]">
                      {room.description || room.quizSet}
                    </p>

                    {/* Room metadata */}
                    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#e8ebf4] pt-3.5 text-xs font-semibold text-[#525a6e]">
                      <span className="inline-flex items-center gap-1.5 tabular-nums">
                        <Users
                          aria-hidden="true"
                          className="h-3.5 w-3.5 text-[#323b55]"
                        />
                        {room.maxPlayers === null
                          ? `${room.players} คน`
                          : `${room.players}/${room.maxPlayers} คน`}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Gamepad2
                          aria-hidden="true"
                          className="h-3.5 w-3.5 text-[#323b55]"
                        />
                        {room.rounds} ข้อ
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock
                          aria-hidden="true"
                          className="h-3.5 w-3.5 text-[#323b55]"
                        />
                        {room.estimatedMinutes} นาที
                      </span>
                    </div>

                    {/* Primary Join CTA */}
                    <button
                      type="button"
                      disabled={!isOpen}
                      onClick={() =>
                        void navigate(
                          room.status === "playing"
                            ? `/game/${room.code}`
                            : `/lobby/${room.code}`,
                        )
                      }
                      className={`mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-lg text-sm font-bold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#323b55] ${
                        isOpen
                          ? "cursor-pointer bg-[#323b55] text-white shadow-[0_4px_0_#1c2233] hover:bg-[#272f45] active:translate-y-0.5 active:shadow-[0_2px_0_#1c2233]"
                          : "cursor-not-allowed bg-[#e6e9f2] text-[#667085] shadow-[0_4px_0_#cfd5e4]"
                      }`}
                    >
                      {isOpen ? (
                        <>
                          <Play
                            aria-hidden="true"
                            className="h-4 w-4 fill-current"
                          />
                          <span>{buttonLabel}</span>
                        </>
                      ) : (
                        <>
                          <Lock aria-hidden="true" className="h-4 w-4" />
                          <span>{buttonLabel}</span>
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </UserContaniner>
  );
};

export default Home;
