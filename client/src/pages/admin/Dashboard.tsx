import { useAdminDashboard } from "@/services/admin/dashboard.service";
import type { AdminOutletContext } from "@/types/admin";
import { STATUS_BADGE } from "@/utils/adminData";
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
  const { rooms, quizSets, openRoomsCount, openCreateModal } =
    useOutletContext<AdminOutletContext>();
  const { data: dashboard, isLoading } = useAdminDashboard();

  const totalEmployees = dashboard?.totalEmployees ?? 0;
  const onlineNow = dashboard?.onlineNow ?? 0;
  const totalRooms = dashboard?.totalRooms ?? rooms.length;
  const activeRoomsCount = dashboard?.openRoomsCount ?? openRoomsCount;
  const quizSetsCount = dashboard?.quizSetsCount ?? quizSets.length;
  const avgAccuracy = dashboard?.avgAccuracy ?? 0;
  const totalDepartments = dashboard?.totalDepartments ?? 0;
  const participatingDepartments =
    dashboard?.participatingDepartmentsCount ?? 0;
  const recentRooms = dashboard?.recentRooms ?? rooms.slice(0, 4);
  const topEmployees = dashboard?.topEmployees ?? [];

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

        <div className="flex items-center gap-2 text-xs font-semibold text-[#525a6e]">
          <span className="text-[#323b55]">Admin</span>
          <span>/</span>
          <span className="text-[#1f2433]">ภาพรวม</span>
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
          className="group flex cursor-pointer flex-col items-center justify-center rounded-xl bg-[#323b55] px-5 py-5 text-center text-white shadow-[0_8px_20px_rgba(50,59,85,0.28)] transition hover:-translate-y-0.5 hover:bg-[#272f45] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#323b55] lg:col-span-2"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 transition group-hover:scale-105">
            <Plus aria-hidden="true" className="h-6 w-6 stroke-[2.5]" />
          </div>
          <span className="mt-2.5 text-base font-bold">สร้างห้องเล่นเกมใหม่</span>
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
            {activeRoomsCount} ห้อง
          </span>
        </Link>

        <Link
          to="/admin/quizzes"
          className="flex flex-col items-center justify-center rounded-xl bg-[#d89e00] px-4 py-5 text-center text-white shadow-[0_8px_20px_rgba(216,158,0,0.24)] transition hover:-translate-y-0.5 hover:bg-[#c28d00] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d89e00]"
        >
          <BookOpenCheck aria-hidden="true" className="h-7 w-7" />
          <span className="mt-2 text-sm font-bold">คลังชุดคำถาม</span>
          <span className="mt-0.5 font-['Fredoka','Anuphan',system-ui,sans-serif] text-xl font-bold tabular-nums">
            {quizSetsCount} ชุด
          </span>
        </Link>

        <Link
          to="/admin/employees"
          className="flex flex-col items-center justify-center rounded-xl bg-[#1368ce] px-4 py-5 text-center text-white shadow-[0_8px_20px_rgba(19,104,206,0.24)] transition hover:-translate-y-0.5 hover:bg-[#0f5bb5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1368ce]"
        >
          <Users aria-hidden="true" className="h-7 w-7" />
          <span className="mt-2 text-sm font-bold">ผู้เล่นทั้งหมด</span>
          <span className="mt-0.5 font-['Fredoka','Anuphan',system-ui,sans-serif] text-xl font-bold tabular-nums">
            {isLoading ? "..." : `${totalEmployees} คน`}
          </span>
        </Link>

        <Link
          to="/admin/reports"
          className="flex flex-col items-center justify-center rounded-xl bg-[#e21b3c] px-4 py-5 text-center text-white shadow-[0_8px_20px_rgba(226,27,60,0.24)] transition hover:-translate-y-0.5 hover:bg-[#c81634] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e21b3c]"
        >
          <BarChart3 aria-hidden="true" className="h-7 w-7" />
          <span className="mt-2 text-sm font-bold">รายงานผลคะแนน</span>
          <span className="mt-0.5 font-['Fredoka','Anuphan',system-ui,sans-serif] text-xl font-bold tabular-nums">
            {isLoading ? "..." : `${totalDepartments} แผนก`}
          </span>
        </Link>
      </section>

      {/* Main Analytics Panel */}
      <section
        aria-label="สถิติการเข้าร่วมกิจกรรม"
        className="rounded-2xl border border-[#e2e6f0] bg-white p-5 shadow-[0_4px_18px_rgba(14,18,30,0.05)] sm:p-6"
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#1f2433]">
              สถิติการเข้าร่วมกิจกรรมแบบเรียลไทม์
            </h2>
            <p className="text-xs font-medium text-[#525a6e]">
              สรุปจำนวนพนักงาน ห้องเกม และอัตราการตอบถูกเฉลี่ยจากฐานข้อมูลจริง
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <div className="flex flex-col items-center justify-center rounded-xl bg-[#262d42] px-3 py-4 text-center text-white">
            <Users aria-hidden="true" className="h-5 w-5 text-[#b8c2dc]" />
            <p className="mt-1.5 font-['Fredoka','Anuphan',system-ui,sans-serif] text-2xl font-bold tabular-nums">
              {totalEmployees}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-white/75">
              พนักงานทั้งหมด
            </p>
          </div>

          <div className="flex flex-col items-center justify-center rounded-xl bg-[#262d42] px-3 py-4 text-center text-white">
            <Radio aria-hidden="true" className="h-5 w-5 text-emerald-400" />
            <p className="mt-1.5 font-['Fredoka','Anuphan',system-ui,sans-serif] text-2xl font-bold tabular-nums">
              {onlineNow}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-white/75">
              ออนไลน์ในห้องตอนนี้
            </p>
          </div>

          <div className="flex flex-col items-center justify-center rounded-xl bg-[#262d42] px-3 py-4 text-center text-white">
            <Gamepad2 aria-hidden="true" className="h-5 w-5 text-amber-300" />
            <p className="mt-1.5 font-['Fredoka','Anuphan',system-ui,sans-serif] text-2xl font-bold tabular-nums">
              {totalRooms}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-white/75">
              ห้องเกมทั้งหมด
            </p>
          </div>

          <div className="flex flex-col items-center justify-center rounded-xl bg-[#262d42] px-3 py-4 text-center text-white">
            <Play aria-hidden="true" className="h-5 w-5 text-sky-400" />
            <p className="mt-1.5 font-['Fredoka','Anuphan',system-ui,sans-serif] text-2xl font-bold tabular-nums">
              {activeRoomsCount}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-white/75">
              กำลังเปิดใช้งาน
            </p>
          </div>

          <div className="flex flex-col items-center justify-center rounded-xl bg-[#262d42] px-3 py-4 text-center text-white">
            <CheckCircle2
              aria-hidden="true"
              className="h-5 w-5 text-emerald-300"
            />
            <p className="mt-1.5 font-['Fredoka','Anuphan',system-ui,sans-serif] text-2xl font-bold tabular-nums">
              {avgAccuracy}%
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-white/75">
              อัตราตอบถูกเฉลี่ย
            </p>
          </div>

          <div className="flex flex-col items-center justify-center rounded-xl bg-[#262d42] px-3 py-4 text-center text-white">
            <Building2 aria-hidden="true" className="h-5 w-5 text-rose-300" />
            <p className="mt-1.5 font-['Fredoka','Anuphan',system-ui,sans-serif] text-2xl font-bold tabular-nums">
              {participatingDepartments}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-white/75">
              แผนกที่เข้าร่วม
            </p>
          </div>
        </div>
      </section>

      {/* Bottom 2-Column Operational Panels */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-[#e2e6f0] bg-white p-5 shadow-[0_4px_18px_rgba(14,18,30,0.05)] lg:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#1f2433]">
                ห้องเล่นเกมล่าสุด
              </h2>
              <p className="text-xs text-[#525a6e]">
                ห้องที่ผู้ดูแลระบบสร้างไว้และสถานะปัจจุบัน
              </p>
            </div>
            <Link
              to="/admin/rooms"
              className="text-xs font-bold text-[#323b55] hover:underline"
            >
              ดูทั้งหมด →
            </Link>
          </div>

          {recentRooms.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#d3d9e8] bg-[#f7f8fc] px-4 py-8 text-center text-xs font-medium text-[#667085]">
              ยังไม่มีห้องเล่นเกมในระบบ กดปุ่ม "สร้างห้องเล่นเกมใหม่" ด้านบนเพื่อเริ่มต้น
            </div>
          ) : (
            <div className="divide-y divide-[#eaedf5]">
              {recentRooms.map((room) => {
                const status = STATUS_BADGE[room.status];
                return (
                  <div
                    key={room.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-1 last:pb-1"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-[#eaedf5] px-2 py-0.5 font-['Fredoka','Anuphan',system-ui,sans-serif] text-xs font-bold text-[#323b55]">
                          {room.code}
                        </span>
                        <p className="truncate text-sm font-bold text-[#1f2433]">
                          {room.title}
                        </p>
                      </div>
                      <p className="mt-1 text-xs text-[#525a6e]">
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
          )}
        </section>

        <section className="rounded-2xl border border-[#e2e6f0] bg-white p-5 shadow-[0_4px_18px_rgba(14,18,30,0.05)] lg:col-span-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#1f2433]">
                พนักงานคะแนนสะสมสูงสุด
              </h2>
              <p className="text-xs text-[#525a6e]">
                อันดับคะแนนรวมจากการเข้าร่วมทุกห้อง
              </p>
            </div>
            <Trophy aria-hidden="true" className="h-5 w-5 text-amber-500" />
          </div>

          {topEmployees.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#d3d9e8] bg-[#f7f8fc] px-4 py-8 text-center text-xs font-medium text-[#667085]">
              ยังไม่มีข้อมูลคะแนนการแข่งขัน
            </div>
          ) : (
            <div className="space-y-3">
              {topEmployees.map((emp, idx) => (
                <div
                  key={emp.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#eaedf5] bg-[#f7f8fc] px-3.5 py-2.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${
                        idx === 0
                          ? "bg-amber-500"
                          : idx === 1
                            ? "bg-[#323b55]"
                            : idx === 2
                              ? "bg-[#0f766e]"
                              : "bg-[#525a6e]"
                      }`}
                    >
                      {emp.fullName.charAt(0)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#1f2433]">
                        {emp.fullName}
                      </p>
                      <p className="truncate text-xs text-[#525a6e]">
                        {emp.employeeId} • {emp.department}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="font-['Fredoka','Anuphan',system-ui,sans-serif] text-base font-bold text-[#323b55] tabular-nums">
                      {emp.totalScore.toLocaleString()}
                    </p>
                    <p className="text-[11px] font-semibold text-emerald-700">
                      แม่นยำ {emp.avgAccuracy}%
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
