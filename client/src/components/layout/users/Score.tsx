import cmtLogo from "@/assets/cmt-logo.png";
import UserProfileMenu from "@/components/layout/users/UserProfileMenu";
import { useAuth } from "@/contexts/AuthProvider";
import { useGameSession } from "@/contexts/GameSessionProvider";
import { useUserRoomLeaderboard } from "@/services/users/rooms.service";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useLocation, useNavigate } from "react-router";

const Score = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { code, phase, scoreboard, lobby, nextQuestion } = useGameSession();
  const { data: fallback } = useUserRoomLeaderboard(code);

  const isAdmin = user?.role === "admin";
  const fromResult =
    (location.state as { from?: string } | null)?.from === "result";
  const isFinished =
    fromResult ||
    phase === "finished" ||
    lobby?.room.status === "finished" ||
    fallback?.room.status === "finished";
  const hasNextQuestion =
    scoreboard?.hasNextQuestion ?? fallback?.room.hasNextQuestion ?? false;

  return (
    <header className="relative z-30 mx-auto flex w-full max-w-5xl items-center justify-between gap-2 px-4 pt-6 pb-2 sm:grid sm:grid-cols-[1fr_auto_1fr] sm:gap-3 sm:px-6 sm:pt-8">
      {/* Left: Back button (when viewing full rankings) + Official logo */}
      <div className="flex items-center justify-start gap-3">
        {isFinished && (
          <button
            type="button"
            onClick={() => void navigate(`/result/${code}`)}
            aria-label="หน้าสรุปผล"
            className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-white px-3.5 text-xs font-bold text-[#1f2433] shadow-[0_4px_0_#cfd5e4] transition hover:bg-[#f2f4fa] active:translate-y-0.5 active:shadow-[0_2px_0_#cfd5e4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-4 sm:text-sm"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            <span>ย้อนกลับ</span>
          </button>
        )}
        <img
          src={cmtLogo}
          alt="The Carpet Maker"
          className={`h-9 w-auto object-contain ${
            isFinished ? "hidden md:inline-block" : "hidden sm:inline-block"
          }`}
        />
      </div>

      {/* Centered white scoreboard plaque matching reference */}
      <div className="rounded-lg border border-[#a89772]/50 bg-white px-5 py-2.5 text-center shadow-[0_10px_28px_rgba(14,18,30,0.38)] sm:px-9 sm:py-3">
        <h1 className="text-lg font-bold tracking-tight text-[#1f2433] sm:text-3xl">
          กระดานคะแนน
        </h1>
      </div>

      {/* Top-right action button & profile menu */}
      <div className="flex items-center justify-end gap-2.5 sm:gap-3">
        {!isFinished &&
          (isAdmin ? (
            <button
              type="button"
              onClick={nextQuestion}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-sm font-bold text-[#1f2433] shadow-[0_4px_0_#cfd5e4] transition hover:bg-[#f2f4fa] active:translate-y-0.5 active:shadow-[0_2px_0_#cfd5e4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-5 sm:py-2.5"
            >
              <span>{hasNextQuestion ? "ข้อถัดไป" : "สรุปผลรางวัล"}</span>
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </button>
          ) : (
            <span className="hidden rounded-full border border-white/15 bg-[#1e2436]/75 px-3.5 py-2 text-xs font-semibold text-white/85 md:inline-flex">
              รอผู้จัดไปข้อถัดไป...
            </span>
          ))}

        <UserProfileMenu />
      </div>
    </header>
  );
};

export default Score;
