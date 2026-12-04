import cmtLogo from "@/assets/cmt-logo.png";
import UserProfileMenu from "@/components/layout/users/UserProfileMenu";
import { ArrowLeft, Home } from "lucide-react";
import { Link, useNavigate } from "react-router";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="relative flex min-h-dvh w-full flex-col justify-between overflow-hidden bg-[#262d42] font-['Anuphan',system-ui,sans-serif] text-[#1f2433] antialiased selection:bg-[#323b55] selection:text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute inset-0 bg-[#323b55] [clip-path:polygon(0_0,29%_0,53%_100%,0_100%)]" />
        <div className="absolute top-[-22%] right-[-14%] h-[76vw] max-h-210 min-h-105 w-[76vw] max-w-210 min-w-105 rounded-full bg-[#414c6d] shadow-[0_24px_80px_rgba(14,18,30,0.38)]" />
        <svg aria-hidden="true" className="absolute inset-0 h-full w-full">
          <defs>
            <pattern
              id="carpet-weave"
              width="40"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              <g
                fill="none"
                stroke="#a89772"
                strokeOpacity="0.08"
                strokeWidth="1.25"
              >
                <path d="M0 20 L20 0 L40 20 L20 40 Z" />
                <path d="M10 30 L30 10 M10 10 L30 30" />
              </g>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#carpet-weave)" />
        </svg>
      </div>

      <div className="absolute top-4 right-4 z-30 sm:top-6 sm:right-6">
        <UserProfileMenu />
      </div>

      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-10">
        <div className="mb-6 flex flex-col items-center sm:mb-7">
          <img
            src={cmtLogo}
            alt="The Carpet Maker"
            className="h-18 w-auto max-w-70 object-contain drop-shadow-[0_4px_14px_rgba(10,14,26,0.35)] sm:h-20 sm:max-w-80"
          />
        </div>

        <section
          aria-labelledby="not-found-title"
          className="w-full max-w-md rounded-2xl border border-[#a89772]/45 bg-white p-6 text-center shadow-[0_16px_40px_rgba(14,18,30,0.4)] sm:p-8"
        >
          <p
            aria-hidden="true"
            className="text-6xl leading-none font-extrabold tracking-[-0.04em] text-[#323b55] tabular-nums sm:text-7xl"
          >
            404
          </p>

          <h1
            id="not-found-title"
            className="mt-4 text-xl font-bold text-balance text-[#1f2433] sm:text-2xl"
          >
            ไม่มีหน้านี้อยู่ในระบบ
          </h1>

          <p className="mt-2.5 text-sm leading-relaxed text-pretty text-[#4a5368] sm:text-base">
            ไม่พบหน้าที่คุณกำลังค้นหา ลิงก์อาจไม่ถูกต้องหรือหน้านี้ถูกย้ายออกไปแล้ว
          </p>        

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/"
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-[#323b55] px-5 text-base font-bold text-white shadow-[0_4px_0_#1c2233] transition-all hover:bg-[#272f45] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#323b55] active:translate-y-0.5 active:shadow-[0_2px_0_#1c2233]"
            >
              <Home aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>กลับหน้าหลัก</span>
            </Link>

            <button
              type="button"
              onClick={() => navigate(-1)}
              className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-[#cbd2e1] bg-white px-4 text-sm font-bold text-[#323b55] transition-colors hover:border-[#323b55] hover:bg-[#f4f6fb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#323b55] sm:w-auto"
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>ย้อนกลับ</span>
            </button>
          </div>
        </section>
      </main>

      <footer className="relative z-10 px-4 pt-2 pb-5 text-center text-xs text-white/90 sm:text-sm">
        <p className="font-semibold">ระบบเกมกิจกรรมพนักงาน The Carpet Maker</p>
        <p className="mt-1 text-[#d4c5a3]/90">
          พบปัญหาการใช้งาน? ติดต่อฝ่ายบุคคลหรือทีม IT
        </p>
      </footer>
    </div>
  );
};

export default NotFound;
