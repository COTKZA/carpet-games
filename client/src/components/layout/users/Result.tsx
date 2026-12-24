import cmtLogo from "@/assets/cmt-logo.png";
import UserProfileMenu from "@/components/layout/users/UserProfileMenu";
import { useGameSession } from "@/contexts/GameSessionProvider";
import { useUserRoomResult } from "@/services/users/rooms.service";
import { Home } from "lucide-react";
import { useNavigate } from "react-router";

const Result = () => {
  const navigate = useNavigate();
  const { code, lobby } = useGameSession();
  const { data: result } = useUserRoomResult(code);

  const gameTitle =
    result?.room.title ?? lobby?.room.title ?? "สรุปผลการแข่งขัน";

  return (
    <header className="relative z-30 mx-auto flex w-full max-w-6xl flex-col items-center px-4 pt-4 sm:px-6 sm:pt-7">
      {/* Phone: logo shares this row. Larger screens center it below */}
      <div className="flex w-full items-center justify-end gap-3 sm:absolute sm:top-6 sm:right-6 sm:w-auto">
        <img
          src={cmtLogo}
          alt="The Carpet Maker"
          className="mr-auto h-9 w-auto object-contain sm:hidden"
        />
        <button
          type="button"
          onClick={() => void navigate("/")}
          className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-lg bg-white px-3.5 text-xs font-bold text-[#1f2433] sm:px-4 shadow-[0_4px_0_#cfd5e4] transition hover:bg-[#f2f4fa] active:translate-y-0.5 active:shadow-[0_2px_0_#cfd5e4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:text-sm"
        >
          <Home aria-hidden="true" className="h-4 w-4" />
          <span>หน้าหลัก</span>
        </button>

        <UserProfileMenu />
      </div>

      {/* Centered official logo + white game title plaque matching reference */}
      <img
        src={cmtLogo}
        alt="The Carpet Maker"
        className="hidden w-auto object-contain drop-shadow-[0_3px_12px_rgba(10,14,26,0.35)] sm:block sm:h-16"
      />

      <div className="mt-3 max-w-full rounded-lg border border-[#a89772]/50 bg-white px-5 py-2.5 text-center shadow-[0_12px_30px_rgba(14,18,30,0.38)] sm:px-10 sm:py-3">
        <h1 className="text-lg font-bold tracking-tight text-balance text-[#1f2433] sm:text-2xl">
          {gameTitle}
        </h1>
      </div>
    </header>
  );
};

export default Result;
