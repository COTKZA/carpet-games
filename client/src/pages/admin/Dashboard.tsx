import type { AdminOutletContext } from "@/types/admin";
import {
  EMPLOYEES,
  QUIZ_SETS,
  STATUS_BADGE,
  WEEKLY_STATS,
} from "@/utils/adminData";
import {
  BarChart3,
  BookOpenCheck,
  Building2,
  CheckCircle2,
  Gamepad2,
  Play,
  Plus,
  Radio,
  Trophy,
  Users,
} from "lucide-react";
import { Link, useOutletContext } from "react-router";

const Dashboard = () => {
  const { rooms, openRoomsCount, openCreateModal } =
    useOutletContext<AdminOutletContext>();

  // SVG chart coordinates (560x200)
  const chartWidth = 560;
  const chartHeight = 200;
  const padLeft = 42;
  const padRight = 20;
  const padTop = 18;
  const padBottom = 30;
  const plotW = chartWidth - padLeft - padRight;
  const plotH = chartHeight - padTop - padBottom;

  const participantPoints = WEEKLY_STATS.map((point, index) => {
    const x = padLeft + (index / (WEEKLY_STATS.length - 1)) * plotW;
    const y = padTop + plotH - (point.participants / 280) * plotH;
    return { x, y, ...point };
  });

  const accuracyPoints = WEEKLY_STATS.map((point, index) => {
    const x = padLeft + (index / (WEEKLY_STATS.length - 1)) * plotW;
    const y = padTop + plotH - (point.accuracy / 100) * plotH;
    return { x, y, ...point };
  });

  const participantPath = participantPoints
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
    .join(" ");

  const accuracyPath = accuracyPoints
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
    .join(" ");

  return (
    <div className="space-y-6">
      {/* Page Title & Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1f1f24] sm:text-[26px]">
            ภาพรวมผู้ดูแลระบบ
          </h1>
          <p className="mt-0.5 text-xs font-medium text-[#5c5c6b] sm:text-sm">
            จัดการห้องเล่นเกมและติดตามข้อมูลการเข้าร่วมของพนักงาน The Carpet
            Maker
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-[#5c5c6b]">
          <span className="text-[#5218c4]">Admin</span>
          <span>/</span>
          <span className="text-[#1f1f24]">ภาพรวม</span>
        </div>
      </div>

      {/* Colorful Quick-Action & Metric Tiles */}
      <section
        aria-label="ทางลัดและภาพรวมด่วน"
        className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-6"
      >
        <button
          type="button"
          onClick={() => openCreateModal()}
          className="group flex cursor-pointer flex-col items-center justify-center rounded-xl bg-[#5218c4] px-5 py-5 text-center text-white shadow-[0_8px_20px_rgba(82,24,196,0.28)] transition hover:-translate-y-0.5 hover:bg-[#4614a8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#46178f] lg:col-span-2"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 transition group-hover:scale-105">
            <Plus aria-hidden="true" className="h-6 w-6 stroke-[2.5]" />
          </div>
          <span className="mt-2.5 text-base font-bold">
            สร้างห้องเล่นเกมใหม่
          </span>
          <span className="mt-0.5 text-xs font-medium text-white/80">
            สิทธิ์เฉพาะแอดมินเท่านั้น
          </span>
        </button>

        <Link
          to="/admin/rooms"
          className="flex flex-col items-center justify-center rounded-xl bg-[#0f766e] px-4 py-5 text-center text-white shadow-[0_8px_20px_rgba(15,118,110,0.24)] transition hover:-translate-y-0.5 hover:bg-[#0d655e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f766e]"
        >
          <Gamepad2 aria-hidden="true" className="h-7 w-7" />
          <span className="mt-2 text-sm font-bold">ห้องที่เปิดอยู่</span>
          <span className="mt-0.5 font-['Fredoka','Anuphan',system-ui,sans-serif] text-xl font-bold tabular-nums">
            {openRoomsCount} ห้อง
          </span>
        </Link>

        <Link
          to="/admin/quizzes"
          className="flex flex-col items-center justify-center rounded-xl bg-[#d89e00] px-4 py-5 text-center text-white shadow-[0_8px_20px_rgba(216,158,0,0.24)] transition hover:-translate-y-0.5 hover:bg-[#c28d00] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d89e00]"
        >
          <BookOpenCheck aria-hidden="true" className="h-7 w-7" />
          <span className="mt-2 text-sm font-bold">คลังชุดคำถาม</span>
          <span className="mt-0.5 font-['Fredoka','Anuphan',system-ui,sans-serif] text-xl font-bold tabular-nums">
            {QUIZ_SETS.length} ชุด
          </span>
        </Link>

        <Link
          to="/admin/employees"
          className="flex flex-col items-center justify-center rounded-xl bg-[#1368ce] px-4 py-5 text-center text-white shadow-[0_8px_20px_rgba(19,104,206,0.24)] transition hover:-translate-y-0.5 hover:bg-[#0f5bb5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1368ce]"
        >
          <Users aria-hidden="true" className="h-7 w-7" />
          <span className="mt-2 text-sm font-bold">ผู้เล่นทั้งหมด</span>
          <span className="mt-0.5 font-['Fredoka','Anuphan',system-ui,sans-serif] text-xl font-bold tabular-nums">
            320 คน
          </span>
        </Link>

        <Link
          to="/admin/reports"
          className="flex flex-col items-center justify-center rounded-xl bg-[#e21b3c] px-4 py-5 text-center text-white shadow-[0_8px_20px_rgba(226,27,60,0.24)] transition hover:-translate-y-0.5 hover:bg-[#c81634] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e21b3c]"
        >
          <BarChart3 aria-hidden="true" className="h-7 w-7" />
          <span className="mt-2 text-sm font-bold">รายงานผลคะแนน</span>
          <span className="mt-0.5 font-['Fredoka','Anuphan',system-ui,sans-serif] text-xl font-bold tabular-nums">
            9 แผนก
          </span>
        </Link>
      </section>

      {/* Main Analytics Panel */}
      <section
        aria-label="สถิติการเข้าร่วมกิจกรรม"
        className="rounded-2xl border border-[#e4e0ef] bg-white p-5 shadow-[0_4px_18px_rgba(24,16,52,0.05)] sm:p-6"
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#1f1f24]">
              สถิติการเข้าร่วมกิจกรรมรายสัปดาห์
            </h2>
            <p className="text-xs font-medium text-[#5c5c6b]">
              จำนวนพนักงานที่เข้าร่วมเล่นเกมเทียบกับอัตราการตอบถูกเฉลี่ย
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold text-[#3f3f4a]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#5218c4]" />
              ผู้เข้าร่วม (คน)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#0f766e]" />
              ความแม่นยำ (%)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                className="h-auto w-full min-w-[420px]"
                role="img"
                aria-label="กราฟแสดงจำนวนผู้เข้าร่วมและความแม่นยำรายสัปดาห์"
              >
                {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                  const y = padTop + plotH * (1 - ratio);
                  const labelVal = Math.round(ratio * 280);
                  return (
                    <g key={ratio}>
                      <line
                        x1={padLeft}
                        y1={y}
                        x2={chartWidth - padRight}
                        y2={y}
                        stroke="#ebe7f5"
                        strokeDasharray="4 4"
                      />
                      <text
                        x={padLeft - 8}
                        y={y + 4}
                        textAnchor="end"
                        className="fill-[#6b6b7b] text-[10px] font-semibold"
                      >
                        {labelVal}
                      </text>
                    </g>
                  );
                })}

                <path
                  d={participantPath}
                  fill="none"
                  stroke="#5218c4"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                <path
                  d={accuracyPath}
                  fill="none"
                  stroke="#0f766e"
                  strokeWidth="2.5"
                  strokeDasharray="6 4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {participantPoints.map((pt, idx) => (
                  <g key={pt.label}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="4.5"
                      fill="#ffffff"
                      stroke="#5218c4"
                      strokeWidth="2.5"
                    />
                    <circle
                      cx={accuracyPoints[idx].x}
                      cy={accuracyPoints[idx].y}
                      r="4"
                      fill="#ffffff"
                      stroke="#0f766e"
                      strokeWidth="2.5"
                    />
                    <text
                      x={pt.x}
                      y={chartHeight - 8}
                      textAnchor="middle"
                      className="fill-[#5c5c6b] text-[11px] font-semibold"
                    >
                      {pt.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:col-span-4">
            <div className="flex flex-col items-center justify-center rounded-xl bg-[#211b31] px-3 py-4 text-center text-white">
              <Users aria-hidden="true" className="h-5 w-5 text-[#c4b5fd]" />
              <p className="mt-1.5 font-['Fredoka','Anuphan',system-ui,sans-serif] text-2xl font-bold tabular-nums">
                320
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-white/75">
                พนักงานทั้งหมด
              </p>
            </div>

            <div className="flex flex-col items-center justify-center rounded-xl bg-[#211b31] px-3 py-4 text-center text-white">
              <Radio aria-hidden="true" className="h-5 w-5 text-emerald-400" />
              <p className="mt-1.5 font-['Fredoka','Anuphan',system-ui,sans-serif] text-2xl font-bold tabular-nums">
                42
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-white/75">
                ออนไลน์ตอนนี้
              </p>
            </div>

            <div className="flex flex-col items-center justify-center rounded-xl bg-[#211b31] px-3 py-4 text-center text-white">
              <Gamepad2 aria-hidden="true" className="h-5 w-5 text-amber-300" />
              <p className="mt-1.5 font-['Fredoka','Anuphan',system-ui,sans-serif] text-2xl font-bold tabular-nums">
                {rooms.length}
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-white/75">
                ห้องเกมทั้งหมด
              </p>
            </div>

            <div className="flex flex-col items-center justify-center rounded-xl bg-[#211b31] px-3 py-4 text-center text-white">
              <Play aria-hidden="true" className="h-5 w-5 text-sky-400" />
              <p className="mt-1.5 font-['Fredoka','Anuphan',system-ui,sans-serif] text-2xl font-bold tabular-nums">
                {openRoomsCount}
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-white/75">
                กำลังเปิดใช้งาน
              </p>
            </div>

            <div className="flex flex-col items-center justify-center rounded-xl bg-[#211b31] px-3 py-4 text-center text-white">
              <CheckCircle2
                aria-hidden="true"
                className="h-5 w-5 text-emerald-300"
              />
              <p className="mt-1.5 font-['Fredoka','Anuphan',system-ui,sans-serif] text-2xl font-bold tabular-nums">
                78%
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-white/75">
                อัตราตอบถูกเฉลี่ย
              </p>
            </div>

            <div className="flex flex-col items-center justify-center rounded-xl bg-[#211b31] px-3 py-4 text-center text-white">
              <Building2 aria-hidden="true" className="h-5 w-5 text-rose-300" />
              <p className="mt-1.5 font-['Fredoka','Anuphan',system-ui,sans-serif] text-2xl font-bold tabular-nums">
                9
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-white/75">
                แผนกที่เข้าร่วม
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom 2-Column Operational Panels */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-[#e4e0ef] bg-white p-5 shadow-[0_4px_18px_rgba(24,16,52,0.05)] lg:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#1f1f24]">
                ห้องเล่นเกมล่าสุด
              </h2>
              <p className="text-xs text-[#5c5c6b]">
                ห้องที่ผู้ดูแลระบบสร้างไว้และสถานะปัจจุบัน
              </p>
            </div>
            <Link
              to="/admin/rooms"
              className="text-xs font-bold text-[#5218c4] hover:underline"
            >
              ดูทั้งหมด →
            </Link>
          </div>

          <div className="divide-y divide-[#efecf7]">
            {rooms.slice(0, 4).map((room) => {
              const status = STATUS_BADGE[room.status];
              return (
                <div
                  key={room.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-1 last:pb-1"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-[#f2edfc] px-2 py-0.5 font-['Fredoka','Anuphan',system-ui,sans-serif] text-xs font-bold text-[#46178f]">
                        {room.code}
                      </span>
                      <p className="truncate text-sm font-bold text-[#1f1f24]">
                        {room.title}
                      </p>
                    </div>
                    <p className="mt-1 text-xs text-[#5c5c6b]">
                      {room.quizSet} • {room.rounds} ข้อ •{" "}
                      <span className="tabular-nums">
                        {room.maxPlayers === null
                          ? `${room.players} คน (ไม่จำกัด)`
                          : `${room.players}/${room.maxPlayers} คน`}
                      </span>
                    </p>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${status.badgeClass}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full ${status.dotClass}`}
                    />
                    {status.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-[#e4e0ef] bg-white p-5 shadow-[0_4px_18px_rgba(24,16,52,0.05)] lg:col-span-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#1f1f24]">
                พนักงานคะแนนสะสมสูงสุด
              </h2>
              <p className="text-xs text-[#5c5c6b]">
                อันดับคะแนนรวมจากการเข้าร่วมทุกห้อง
              </p>
            </div>
            <Trophy aria-hidden="true" className="h-5 w-5 text-amber-500" />
          </div>

          <div className="space-y-3">
            {[...EMPLOYEES]
              .sort((a, b) => b.totalScore - a.totalScore)
              .slice(0, 4)
              .map((emp, idx) => (
                <div
                  key={emp.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#efecf7] bg-[#faf9fd] px-3.5 py-2.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${
                        idx === 0
                          ? "bg-amber-500"
                          : idx === 1
                            ? "bg-[#5218c4]"
                            : idx === 2
                              ? "bg-[#0f766e]"
                              : "bg-[#3f3f4a]"
                      }`}
                    >
                      {emp.fullName.charAt(0)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#1f1f24]">
                        {emp.fullName}
                      </p>
                      <p className="truncate text-xs text-[#5c5c6b]">
                        {emp.employeeId} • {emp.department}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="font-['Fredoka','Anuphan',system-ui,sans-serif] text-base font-bold text-[#3b1280] tabular-nums">
                      {emp.totalScore.toLocaleString()}
                    </p>
                    <p className="text-[11px] font-semibold text-emerald-700">
                      แม่นยำ {emp.avgAccuracy}%
                    </p>
                  </div>
                </div>
              ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
