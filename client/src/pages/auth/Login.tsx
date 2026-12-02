const Login = () => {
  return (
    <div className="relative flex min-h-dvh w-full flex-col justify-between overflow-hidden bg-[#3b1280] font-['Anuphan',system-ui,sans-serif] text-[#1f1f24] antialiased selection:bg-[#6b2bd9] selection:text-white">
      {/* Decorative geometric background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute inset-0 bg-[#5218c4] [clip-path:polygon(0_0,29%_0,53%_100%,0_100%)]" />
        <div className="absolute -top-[22%] -right-[14%] h-[76vw] max-h-[840px] min-h-[420px] w-[76vw] max-w-[840px] min-w-[420px] rounded-full bg-[#681fd6] shadow-[0_24px_80px_rgba(24,6,56,0.35)]" />
        <svg
          aria-hidden="true"
          className="absolute inset-0 h-full w-full"
        >
          <defs>
            <pattern
              id="carpet-weave"
              width="40"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              <g
                fill="none"
                stroke="#ffffff"
                strokeOpacity="0.035"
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

      {/* Centered brand wordmark & Employee ID card */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-8">
        <h1 className="mb-6 select-none text-center font-['Fredoka','Anuphan',system-ui,sans-serif] text-4xl font-bold tracking-tight text-white drop-shadow-[0_3px_0_rgba(24,6,56,0.35)] sm:mb-7 sm:text-5xl">
          Carpet Games<span className="ml-0.5 inline-block -rotate-6">!</span>
        </h1>

        <section
          aria-label="รหัสพนักงาน"
          className="w-full max-w-[360px] rounded-xl bg-white p-5 shadow-[0_16px_40px_rgba(20,5,48,0.34)] sm:p-6"
        >
          <form>
            <label
              htmlFor="employee-id"
              className="mb-3 block text-center text-base font-bold text-[#1f1f24]"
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
              className="h-12 w-full rounded-lg border-2 border-[#c9c9d4] bg-white px-4 text-center text-base font-bold tracking-wide text-[#1f1f24] caret-[#46178f] transition placeholder:font-semibold placeholder:text-[#666675] focus:border-[#46178f] focus:ring-3 focus:ring-[#46178f]/20 focus:outline-none"
            />

            <button
              type="submit"
              className="mt-4 flex h-12 w-full cursor-pointer items-center justify-center rounded-lg bg-[#2e2e33] text-base font-bold text-white shadow-[0_4px_0_#141418] transition-all hover:bg-[#222227] active:translate-y-[2px] active:shadow-[0_2px_0_#141418] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#46178f]"
            >
              เข้าร่วม
            </button>
          </form>
        </section>
      </main>

      {/* Minimal grounded footer */}
      <footer className="relative z-10 px-4 pt-2 pb-5 text-center text-xs text-white/90 sm:text-sm">
        <p className="font-semibold">ระบบเกมกิจกรรมพนักงาน The Carpet Maker</p>
        <p className="mt-1 text-white/80">
          พบปัญหาการใช้งาน? ติดต่อฝ่ายบุคคลหรือทีม IT
        </p>
      </footer>
    </div>
  );
};

export default Login;
