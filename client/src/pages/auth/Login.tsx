import cmtLogo from "@/assets/cmt-logo.png";

const Login = () => {
  return (
    <div className="relative flex min-h-dvh w-full flex-col justify-between overflow-hidden bg-[#262d42] font-['Anuphan',system-ui,sans-serif] text-[#1f2433] antialiased selection:bg-[#323b55] selection:text-white">
      {/* Decorative geometric background */}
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

      {/* Centered official logo & Employee ID card */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-8">
        <div className="mb-6 flex flex-col items-center sm:mb-7">
          <img
            src={cmtLogo}
            alt="The Carpet Maker"
            className="h-20 w-auto max-w-[300px] object-contain drop-shadow-[0_4px_14px_rgba(10,14,26,0.35)] sm:h-24 sm:max-w-[360px]"
          />
          <span className="mt-2 inline-flex items-center rounded-full border border-[#a89772]/45 bg-[#1e2436]/75 px-3.5 py-1 text-xs font-bold tracking-[0.18em] text-[#d4c5a3] uppercase">
            Carpet Games
          </span>
        </div>

        <section
          aria-label="รหัสพนักงาน"
          className="w-full max-w-90 rounded-xl border border-[#a89772]/45 bg-white p-5 shadow-[0_16px_40px_rgba(14,18,30,0.4)] sm:p-6"
        >
          <form>
            <label
              htmlFor="employee-id"
              className="mb-3 block text-center text-base font-bold text-[#1f2433]"
            >
              รหัสพนักงาน
            </label>

            <input
              id="employee-id"
              name="employeeId"
              type="text"
              autoComplete="username"
              autoFocus
              maxLength={24}
              placeholder="กรอกรหัสพนักงาน"
              className="h-12 w-full rounded-lg border-2 border-[#cbd2e1] bg-white px-4 text-center text-base font-bold tracking-wide text-[#1f2433] caret-[#323b55] transition placeholder:font-semibold placeholder:text-[#667085] focus:border-[#323b55] focus:ring-3 focus:ring-[#323b55]/20 focus:outline-none"
            />

            <button
              type="submit"
              className="mt-4 flex h-12 w-full cursor-pointer items-center justify-center rounded-lg bg-[#323b55] text-base font-bold text-white shadow-[0_4px_0_#1c2233] transition-all hover:bg-[#272f45] active:translate-y-0.5 active:shadow-[0_2px_0_#1c2233] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#323b55]"
            >
              เข้าร่วม
            </button>
          </form>
        </section>
      </main>

      {/* Minimal grounded footer */}
      <footer className="relative z-10 px-4 pt-2 pb-5 text-center text-xs text-white/90 sm:text-sm">
        <p className="font-semibold">ระบบเกมกิจกรรมพนักงาน The Carpet Maker</p>
        <p className="mt-1 text-[#d4c5a3]/90">
          พบปัญหาการใช้งาน? ติดต่อฝ่ายบุคคลหรือทีม IT
        </p>
      </footer>
    </div>
  );
};

export default Login;
