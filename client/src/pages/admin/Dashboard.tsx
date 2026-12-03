import AdminContainer from "@/layouts/admin/AdminContainer";
import type {
  AdminRoom,
  AdminTab,
  EmployeeRecord,
  QuizSet,
  RoomStatus,
  WeeklyActivityPoint,
} from "@/types/admin";
import {
  Award,
  BarChart3,
  BookOpenCheck,
  Building2,
  CheckCircle2,
  Clock,
  Gamepad2,
  Infinity as InfinityIcon,
  Lock,
  Play,
  Plus,
  Radio,
  ShieldCheck,
  Trash2,
  Trophy,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";

const INITIAL_ROOMS: AdminRoom[] = [
  {
    id: "room-1",
    code: "RM-101",
    title: "ทายลายพรมในตำนาน",
    quizSet: "ลายพรมเอกลักษณ์ The Carpet Maker",
    players: 28,
    maxPlayers: 50,
    rounds: 15,
    timePerQuestion: 20,
    status: "open",
    createdAt: "วันนี้ 09:30",
  },
  {
    id: "room-2",
    code: "RM-102",
    title: "Speed Quiz ความปลอดภัยในโรงงาน",
    quizSet: "มาตรฐานความปลอดภัย 5ส ประจำวัน",
    players: 19,
    maxPlayers: 40,
    rounds: 12,
    timePerQuestion: 15,
    status: "playing",
    createdAt: "วันนี้ 10:00",
  },
  {
    id: "room-3",
    code: "RM-103",
    title: "จับคู่สีเส้นด้ายสายฟ้า",
    quizSet: "รหัสสีและเฉดเส้นด้าย",
    players: 34,
    maxPlayers: 50,
    rounds: 20,
    timePerQuestion: 20,
    status: "open",
    createdAt: "วันนี้ 10:15",
  },
  {
    id: "room-4",
    code: "RM-104",
    title: "ศึกชิงเจ้าแห่งความไว ประจำเดือน",
    quizSet: "ความรู้รอบตัวและประวัติบริษัท",
    players: 0,
    maxPlayers: 100,
    rounds: 20,
    timePerQuestion: 20,
    status: "upcoming",
    createdAt: "เมื่อวาน 16:40",
  },
  {
    id: "room-5",
    code: "RM-100",
    title: "ทดสอบความรู้พนักงานใหม่ รุ่น 14",
    quizSet: "ความรู้รอบตัวและประวัติบริษัท",
    players: 46,
    maxPlayers: 50,
    rounds: 15,
    timePerQuestion: 25,
    status: "finished",
    createdAt: "2 วันก่อน",
  },
];

const QUIZ_SETS: QuizSet[] = [
  {
    id: "q-1",
    title: "ลายพรมเอกลักษณ์ The Carpet Maker",
    category: "ผลิตภัณฑ์และลวดลาย",
    questionCount: 15,
    avgTimeSec: 20,
    timesPlayed: 14,
    updatedAt: "อัปเดตเมื่อ 2 วันก่อน",
  },
  {
    id: "q-2",
    title: "มาตรฐานความปลอดภัย 5ส ประจำวัน",
    category: "ความปลอดภัยในโรงงาน",
    questionCount: 12,
    avgTimeSec: 15,
    timesPlayed: 22,
    updatedAt: "อัปเดตเมื่อ 4 วันก่อน",
  },
  {
    id: "q-3",
    title: "รหัสสีและเฉดเส้นด้าย",
    category: "ฝ่ายผลิตและย้อมสี",
    questionCount: 20,
    avgTimeSec: 20,
    timesPlayed: 9,
    updatedAt: "อัปเดตเมื่อ 1 สัปดาห์ก่อน",
  },
  {
    id: "q-4",
    title: "ความรู้รอบตัวและประวัติบริษัท",
    category: "วัฒนธรรมองค์กร",
    questionCount: 20,
    avgTimeSec: 20,
    timesPlayed: 18,
    updatedAt: "อัปเดตเมื่อ 3 วันก่อน",
  },
];

const EMPLOYEES: EmployeeRecord[] = [
  {
    id: "e-1",
    employeeId: "TCM-0428",
    fullName: "ชัชวาล วัฒนากูล",
    department: "ออกแบบและผลิตพรม",
    position: "หัวหน้าแผนกทอพรม",
    gamesPlayed: 12,
    totalScore: 24850,
    avgAccuracy: 88,
    role: "admin",
  },
  {
    id: "e-2",
    employeeId: "TCM-0192",
    fullName: "พิมพ์ชนก สุวรรณ",
    department: "ออกแบบลายพรม",
    position: "นักออกแบบอาวุโส",
    gamesPlayed: 14,
    totalScore: 28940,
    avgAccuracy: 92,
    role: "employee",
  },
  {
    id: "e-3",
    employeeId: "TCM-0315",
    fullName: "ธนากร พงศ์ไพบูลย์",
    department: "ควบคุมคุณภาพ",
    position: "เจ้าหน้าที่ QC",
    gamesPlayed: 11,
    totalScore: 21420,
    avgAccuracy: 84,
    role: "employee",
  },
  {
    id: "e-4",
    employeeId: "TCM-0509",
    fullName: "กมลวรรณ จันทร์เพ็ญ",
    department: "ฝ่ายบุคคล",
    position: "เจ้าหน้าที่ HR",
    gamesPlayed: 10,
    totalScore: 18610,
    avgAccuracy: 81,
    role: "employee",
  },
  {
    id: "e-5",
    employeeId: "TCM-0614",
    fullName: "ณัฐพล รัตนโชติ",
    department: "วิศวกรรมโรงงาน",
    position: "วิศวกรซ่อมบำรุง",
    gamesPlayed: 9,
    totalScore: 17390,
    avgAccuracy: 79,
    role: "employee",
  },
  {
    id: "e-6",
    employeeId: "TCM-0721",
    fullName: "ศิริพร มณีรัตน์",
    department: "ย้อมสีเส้นด้าย",
    position: "หัวหน้าชุดย้อมสี",
    gamesPlayed: 8,
    totalScore: 15820,
    avgAccuracy: 76,
    role: "employee",
  },
];

const WEEKLY_STATS: WeeklyActivityPoint[] = [
  { label: "สัปดาห์ 1", participants: 112, accuracy: 68 },
  { label: "สัปดาห์ 2", participants: 148, accuracy: 72 },
  { label: "สัปดาห์ 3", participants: 136, accuracy: 75 },
  { label: "สัปดาห์ 4", participants: 184, accuracy: 79 },
  { label: "สัปดาห์ 5", participants: 215, accuracy: 82 },
  { label: "สัปดาห์ 6", participants: 248, accuracy: 85 },
];

const DEPARTMENT_SCORES = [
  { name: "ออกแบบลายพรม", members: 34, avgScore: 6180, rate: 92 },
  { name: "ออกแบบและผลิตพรม", members: 68, avgScore: 5840, rate: 86 },
  { name: "ควบคุมคุณภาพ (QC)", members: 42, avgScore: 5490, rate: 82 },
  { name: "วิศวกรรมโรงงาน", members: 51, avgScore: 5120, rate: 77 },
  { name: "ย้อมสีเส้นด้าย", members: 46, avgScore: 4860, rate: 73 },
];

const STATUS_BADGE: Record<
  RoomStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  open: {
    label: "เปิดให้เข้าร่วม",
    badgeClass: "bg-emerald-50 text-emerald-800 border border-emerald-200",
    dotClass: "bg-emerald-500",
  },
  playing: {
    label: "กำลังแข่งขัน",
    badgeClass: "bg-violet-50 text-[#46178f] border border-violet-200",
    dotClass: "bg-[#681fd6]",
  },
  upcoming: {
    label: "รอเปิดห้อง",
    badgeClass: "bg-amber-50 text-amber-800 border border-amber-200",
    dotClass: "bg-amber-500",
  },
  finished: {
    label: "จบการแข่งขัน",
    badgeClass: "bg-slate-100 text-slate-600 border border-slate-200",
    dotClass: "bg-slate-400",
  },
};

const TAB_TITLE: Record<AdminTab, { heading: string; crumb: string }> = {
  dashboard: { heading: "ภาพรวมผู้ดูแลระบบ", crumb: "ภาพรวม" },
  rooms: { heading: "จัดการห้องเล่นเกม", crumb: "จัดการห้องเกม" },
  quizzes: { heading: "คลังชุดคำถาม", crumb: "คลังชุดคำถาม" },
  employees: { heading: "ข้อมูลพนักงานและผู้เล่น", crumb: "ข้อมูลพนักงาน" },
  reports: { heading: "ผลคะแนนและสถิติแผนก", crumb: "ผลคะแนนและสถิติ" },
};

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [rooms, setRooms] = useState<AdminRoom[]>(INITIAL_ROOMS);
  const [roomFilter, setRoomFilter] = useState<"all" | RoomStatus>("all");

  // Create room modal UI state (Admin-only capability)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newRoomTitle, setNewRoomTitle] = useState("");
  const [newRoomQuiz, setNewRoomQuiz] = useState(QUIZ_SETS[0].title);
  const [isUnlimitedPlayers, setIsUnlimitedPlayers] = useState(false);
  const [newRoomMaxPlayers, setNewRoomMaxPlayers] = useState("50");
  const [newRoomTimeSec, setNewRoomTimeSec] = useState("20");
  const [newRoomStatus, setNewRoomStatus] = useState<"open" | "upcoming">(
    "open",
  );

  const openRoomsCount = rooms.filter(
    (room) => room.status === "open" || room.status === "playing",
  ).length;

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredRooms = rooms.filter((room) => {
    const matchesStatus = roomFilter === "all" || room.status === roomFilter;
    const matchesSearch =
      !normalizedQuery ||
      room.title.toLowerCase().includes(normalizedQuery) ||
      room.code.toLowerCase().includes(normalizedQuery) ||
      room.quizSet.toLowerCase().includes(normalizedQuery);
    return matchesStatus && matchesSearch;
  });

  const filteredEmployees = EMPLOYEES.filter((emp) => {
    if (!normalizedQuery) return true;
    return (
      emp.fullName.toLowerCase().includes(normalizedQuery) ||
      emp.employeeId.toLowerCase().includes(normalizedQuery) ||
      emp.department.toLowerCase().includes(normalizedQuery) ||
      emp.position.toLowerCase().includes(normalizedQuery)
    );
  });

  const openCreateModal = (presetQuizTitle?: string) => {
    if (presetQuizTitle) {
      setNewRoomQuiz(presetQuizTitle);
    }
    setIsCreateModalOpen(true);
  };

  const handleCreateRoom = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedTitle = newRoomTitle.trim();
    if (!trimmedTitle) return;

    const parsedMaxPlayers = Number.parseInt(newRoomMaxPlayers, 10);
    if (
      !isUnlimitedPlayers &&
      (!Number.isFinite(parsedMaxPlayers) || parsedMaxPlayers < 2)
    ) {
      return;
    }

    const parsedTimeSec = Number.parseInt(newRoomTimeSec, 10);
    if (!Number.isFinite(parsedTimeSec) || parsedTimeSec < 5) {
      return;
    }

    const matchedQuiz = QUIZ_SETS.find((q) => q.title === newRoomQuiz);
    const nextCodeNum = 101 + rooms.length;
    const createdRoom: AdminRoom = {
      id: `room-${Date.now()}`,
      code: `RM-${nextCodeNum}`,
      title: trimmedTitle,
      quizSet: newRoomQuiz,
      players: 0,
      maxPlayers: isUnlimitedPlayers ? null : parsedMaxPlayers,
      rounds: matchedQuiz?.questionCount ?? 15,
      timePerQuestion: parsedTimeSec,
      status: newRoomStatus,
      createdAt: "เมื่อสักครู่",
    };

    setRooms((prev) => [createdRoom, ...prev]);
    setNewRoomTitle("");
    setIsUnlimitedPlayers(false);
    setNewRoomMaxPlayers("50");
    setNewRoomTimeSec("20");
    setIsCreateModalOpen(false);
    setActiveTab("rooms");
  };

  const toggleRoomOpenStatus = (roomId: string) => {
    setRooms((prev) =>
      prev.map((room) => {
        if (room.id !== roomId) return room;
        if (room.status === "open") return { ...room, status: "upcoming" };
        if (room.status === "upcoming") return { ...room, status: "open" };
        return room;
      }),
    );
  };

  const deleteRoom = (roomId: string) => {
    setRooms((prev) => prev.filter((room) => room.id !== roomId));
  };

  // Chart coordinates (SVG 560x210)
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

  const currentTitle = TAB_TITLE[activeTab];

  return (
    <AdminContainer
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      onOpenCreateRoom={() => openCreateModal()}
      openRoomsCount={openRoomsCount}
    >
      {/* Page Title & Breadcrumb Row (matching reference header rhythm) */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1f1f24] sm:text-[26px]">
            {currentTitle.heading}
          </h1>
          <p className="mt-0.5 text-xs font-medium text-[#5c5c6b] sm:text-sm">
            จัดการห้องเล่นเกมและติดตามข้อมูลการเข้าร่วมของพนักงาน The Carpet
            Maker
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-[#5c5c6b]">
          <span className="text-[#5218c4]">Admin</span>
          <span>/</span>
          <span className="text-[#1f1f24]">{currentTitle.crumb}</span>
        </div>
      </div>

      {/* DASHBOARD OVERVIEW TAB */}
      {activeTab === "dashboard" && (
        <div className="space-y-6">
          {/* Colorful Quick-Action & Metric Tiles (Matrix Admin rhythm adapted to Carpet Games) */}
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

            <button
              type="button"
              onClick={() => setActiveTab("rooms")}
              className="flex cursor-pointer flex-col items-center justify-center rounded-xl bg-[#0f766e] px-4 py-5 text-center text-white shadow-[0_8px_20px_rgba(15,118,110,0.24)] transition hover:-translate-y-0.5 hover:bg-[#0d655e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f766e]"
            >
              <Gamepad2 aria-hidden="true" className="h-7 w-7" />
              <span className="mt-2 text-sm font-bold">ห้องที่เปิดอยู่</span>
              <span className="mt-0.5 font-['Fredoka','Anuphan',system-ui,sans-serif] text-xl font-bold tabular-nums">
                {openRoomsCount} ห้อง
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("quizzes")}
              className="flex cursor-pointer flex-col items-center justify-center rounded-xl bg-[#d89e00] px-4 py-5 text-center text-white shadow-[0_8px_20px_rgba(216,158,0,0.24)] transition hover:-translate-y-0.5 hover:bg-[#c28d00] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d89e00]"
            >
              <BookOpenCheck aria-hidden="true" className="h-7 w-7" />
              <span className="mt-2 text-sm font-bold">คลังชุดคำถาม</span>
              <span className="mt-0.5 font-['Fredoka','Anuphan',system-ui,sans-serif] text-xl font-bold tabular-nums">
                {QUIZ_SETS.length} ชุด
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("employees")}
              className="flex cursor-pointer flex-col items-center justify-center rounded-xl bg-[#1368ce] px-4 py-5 text-center text-white shadow-[0_8px_20px_rgba(19,104,206,0.24)] transition hover:-translate-y-0.5 hover:bg-[#0f5bb5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1368ce]"
            >
              <Users aria-hidden="true" className="h-7 w-7" />
              <span className="mt-2 text-sm font-bold">ผู้เล่นทั้งหมด</span>
              <span className="mt-0.5 font-['Fredoka','Anuphan',system-ui,sans-serif] text-xl font-bold tabular-nums">
                320 คน
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("reports")}
              className="flex cursor-pointer flex-col items-center justify-center rounded-xl bg-[#e21b3c] px-4 py-5 text-center text-white shadow-[0_8px_20px_rgba(226,27,60,0.24)] transition hover:-translate-y-0.5 hover:bg-[#c81634] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e21b3c]"
            >
              <BarChart3 aria-hidden="true" className="h-7 w-7" />
              <span className="mt-2 text-sm font-bold">รายงานผลคะแนน</span>
              <span className="mt-0.5 font-['Fredoka','Anuphan',system-ui,sans-serif] text-xl font-bold tabular-nums">
                9 แผนก
              </span>
            </button>
          </section>

          {/* Main Analytics Card: Line Chart + 2x3 Dark Metric Tiles (matching Matrix Admin core panel) */}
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
              {/* Left 8 cols: Crisp SVG Chart */}
              <div className="lg:col-span-8">
                <div className="w-full overflow-x-auto">
                  <svg
                    viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                    className="h-auto w-full min-w-[420px]"
                    role="img"
                    aria-label="กราฟแสดงจำนวนผู้เข้าร่วมและความแม่นยำรายสัปดาห์"
                  >
                    {/* Horizontal dashed gridlines */}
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

                    {/* Participant line */}
                    <path
                      d={participantPath}
                      fill="none"
                      stroke="#5218c4"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    {/* Accuracy line */}
                    <path
                      d={accuracyPath}
                      fill="none"
                      stroke="#0f766e"
                      strokeWidth="2.5"
                      strokeDasharray="6 4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    {/* Data points & X-axis labels */}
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

              {/* Right 4 cols: 2x3 Dark Charcoal Summary Grid (Matrix Admin signature block) */}
              <div className="grid grid-cols-2 gap-3 lg:col-span-4">
                <div className="flex flex-col items-center justify-center rounded-xl bg-[#211b31] px-3 py-4 text-center text-white">
                  <Users
                    aria-hidden="true"
                    className="h-5 w-5 text-[#c4b5fd]"
                  />
                  <p className="mt-1.5 font-['Fredoka','Anuphan',system-ui,sans-serif] text-2xl font-bold tabular-nums">
                    320
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-white/75">
                    พนักงานทั้งหมด
                  </p>
                </div>

                <div className="flex flex-col items-center justify-center rounded-xl bg-[#211b31] px-3 py-4 text-center text-white">
                  <Radio
                    aria-hidden="true"
                    className="h-5 w-5 text-emerald-400"
                  />
                  <p className="mt-1.5 font-['Fredoka','Anuphan',system-ui,sans-serif] text-2xl font-bold tabular-nums">
                    42
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-white/75">
                    ออนไลน์ตอนนี้
                  </p>
                </div>

                <div className="flex flex-col items-center justify-center rounded-xl bg-[#211b31] px-3 py-4 text-center text-white">
                  <Gamepad2
                    aria-hidden="true"
                    className="h-5 w-5 text-amber-300"
                  />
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
                  <Building2
                    aria-hidden="true"
                    className="h-5 w-5 text-rose-300"
                  />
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
            {/* Left 7 cols: Recent Game Rooms */}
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
                <button
                  type="button"
                  onClick={() => setActiveTab("rooms")}
                  className="cursor-pointer text-xs font-bold text-[#5218c4] hover:underline"
                >
                  ดูทั้งหมด →
                </button>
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

                      <div className="flex items-center gap-2">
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
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Right 5 cols: Top Performing Employees */}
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
                <Trophy
                  aria-hidden="true"
                  className="h-5 w-5 text-amber-500"
                />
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
      )}

      {/* ROOMS MANAGEMENT TAB (ADMIN ONLY) */}
      {activeTab === "rooms" && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e4e0ef] bg-white p-4 shadow-[0_4px_18px_rgba(24,16,52,0.05)]">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: "all", label: `ทั้งหมด (${rooms.length})` },
                  { id: "open", label: "เปิดให้เข้าร่วม" },
                  { id: "playing", label: "กำลังแข่งขัน" },
                  { id: "upcoming", label: "รอเปิดห้อง" },
                  { id: "finished", label: "จบการแข่งขัน" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setRoomFilter(tab.id)}
                  className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    roomFilter === tab.id
                      ? "bg-[#5218c4] text-white"
                      : "bg-[#f4f2fa] text-[#4b4b59] hover:bg-[#eae5f7]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => openCreateModal()}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-[#2e2e33] px-4 text-xs font-bold text-white shadow-[0_3px_0_#141418] transition hover:bg-[#1f1f24] active:translate-y-px sm:text-sm"
            >
              <Plus aria-hidden="true" className="h-4 w-4" />
              <span>สร้างห้องเล่นเกมใหม่</span>
            </button>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#e4e0ef] bg-white shadow-[0_4px_18px_rgba(24,16,52,0.05)]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[740px] text-left text-sm">
                <thead className="border-b border-[#e8e4f3] bg-[#f8f6fc] text-xs font-bold text-[#4b4b59]">
                  <tr>
                    <th className="px-5 py-3.5">รหัสห้อง</th>
                    <th className="px-5 py-3.5">ชื่อห้องและชุดคำถาม</th>
                    <th className="px-5 py-3.5">ผู้เล่น</th>
                    <th className="px-5 py-3.5">ตั้งค่าเกม</th>
                    <th className="px-5 py-3.5">สถานะ</th>
                    <th className="px-5 py-3.5 text-right">จัดการ (แอดมิน)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#efecf7]">
                  {filteredRooms.map((room) => {
                    const status = STATUS_BADGE[room.status];
                    const canToggle =
                      room.status === "open" || room.status === "upcoming";

                    return (
                      <tr key={room.id} className="hover:bg-[#faf9fd]">
                        <td className="px-5 py-4">
                          <span className="rounded-md bg-[#f2edfc] px-2.5 py-1 font-['Fredoka','Anuphan',system-ui,sans-serif] text-xs font-bold text-[#46178f]">
                            {room.code}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <p className="font-bold text-[#1f1f24]">
                            {room.title}
                          </p>
                          <p className="mt-0.5 text-xs text-[#5c5c6b]">
                            {room.quizSet} • สร้างเมื่อ {room.createdAt}
                          </p>
                        </td>
                        <td className="px-5 py-4 font-semibold text-[#1f1f24] tabular-nums">
                          {room.maxPlayers === null
                            ? `${room.players} คน (ไม่จำกัด)`
                            : `${room.players} / ${room.maxPlayers} คน`}
                        </td>
                        <td className="px-5 py-4 text-xs font-semibold text-[#5c5c6b]">
                          {room.rounds} ข้อ • {room.timePerQuestion} วิ/ข้อ
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${status.badgeClass}`}
                          >
                            <span
                              aria-hidden="true"
                              className={`h-1.5 w-1.5 rounded-full ${status.dotClass}`}
                            />
                            {status.label}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-2">
                            {canToggle && (
                              <button
                                type="button"
                                onClick={() => toggleRoomOpenStatus(room.id)}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#dfd9ef] bg-white px-3 py-1.5 text-xs font-bold text-[#3b1280] transition hover:bg-[#f4f0ff]"
                              >
                                {room.status === "open" ? (
                                  <>
                                    <Lock
                                      aria-hidden="true"
                                      className="h-3.5 w-3.5"
                                    />
                                    <span>ปิดชั่วคราว</span>
                                  </>
                                ) : (
                                  <>
                                    <Play
                                      aria-hidden="true"
                                      className="h-3.5 w-3.5"
                                    />
                                    <span>เปิดห้อง</span>
                                  </>
                                )}
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => deleteRoom(room.id)}
                              aria-label={`ลบห้อง ${room.title}`}
                              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#7c7c8d] transition hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 aria-hidden="true" className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}

                  {filteredRooms.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-10 text-center text-sm font-medium text-[#666675]"
                      >
                        ไม่พบห้องเล่นเกมที่ตรงกับเงื่อนไขที่เลือก
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* QUIZ BANK TAB */}
      {activeTab === "quizzes" && (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {QUIZ_SETS.map((quiz) => (
            <article
              key={quiz.id}
              className="flex flex-col justify-between rounded-2xl border border-[#e4e0ef] bg-white p-5 shadow-[0_4px_18px_rgba(24,16,52,0.05)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#f2edfc] px-3 py-1 text-xs font-bold text-[#46178f]">
                    {quiz.category}
                  </span>
                  <span className="text-xs font-medium text-[#666675]">
                    {quiz.updatedAt}
                  </span>
                </div>

                <h2 className="mt-3 text-lg font-bold text-[#1f1f24]">
                  {quiz.title}
                </h2>

                <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-semibold text-[#5c5c6b]">
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpenCheck
                      aria-hidden="true"
                      className="h-4 w-4 text-[#5218c4]"
                    />
                    {quiz.questionCount} ข้อ
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock
                      aria-hidden="true"
                      className="h-4 w-4 text-[#5218c4]"
                    />
                    เฉลี่ย {quiz.avgTimeSec} วินาที/ข้อ
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Award
                      aria-hidden="true"
                      className="h-4 w-4 text-[#5218c4]"
                    />
                    ใช้จัดแข่งแล้ว {quiz.timesPlayed} ครั้ง
                  </span>
                </div>
              </div>

              <div className="mt-5 border-t border-[#efecf7] pt-4">
                <button
                  type="button"
                  onClick={() => openCreateModal(quiz.title)}
                  className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#5218c4] px-4 text-xs font-bold text-white shadow-[0_3px_0_#360f85] transition hover:bg-[#4614a8] active:translate-y-px sm:text-sm"
                >
                  <Plus aria-hidden="true" className="h-4 w-4" />
                  <span>สร้างห้องเกมจากชุดคำถามนี้</span>
                </button>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* EMPLOYEES TAB */}
      {activeTab === "employees" && (
        <section className="overflow-hidden rounded-2xl border border-[#e4e0ef] bg-white shadow-[0_4px_18px_rgba(24,16,52,0.05)]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e8e4f3] px-5 py-4">
            <div className="flex items-center gap-2">
              <UserCheck
                aria-hidden="true"
                className="h-5 w-5 text-[#5218c4]"
              />
              <h2 className="text-base font-bold text-[#1f1f24]">
                รายชื่อพนักงานและประวัติการเข้าร่วม
              </h2>
            </div>
            <span className="text-xs font-semibold text-[#5c5c6b]">
              แสดง {filteredEmployees.length} จาก {EMPLOYEES.length} รายการ
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-[#e8e4f3] bg-[#f8f6fc] text-xs font-bold text-[#4b4b59]">
                <tr>
                  <th className="px-5 py-3.5">รหัสพนักงาน</th>
                  <th className="px-5 py-3.5">ชื่อ - นามสกุล</th>
                  <th className="px-5 py-3.5">แผนก / ตำแหน่ง</th>
                  <th className="px-5 py-3.5">สิทธิ์ในระบบ</th>
                  <th className="px-5 py-3.5 text-right">เข้าร่วม</th>
                  <th className="px-5 py-3.5 text-right">ความแม่นยำ</th>
                  <th className="px-5 py-3.5 text-right">คะแนนสะสม</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#efecf7]">
                {filteredEmployees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-[#faf9fd]">
                    <td className="px-5 py-3.5 font-bold text-[#46178f]">
                      {emp.employeeId}
                    </td>
                    <td className="px-5 py-3.5 font-bold text-[#1f1f24]">
                      {emp.fullName}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[#1f1f24]">
                        {emp.department}
                      </p>
                      <p className="text-xs text-[#5c5c6b]">{emp.position}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      {emp.role === "admin" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#f2edfc] px-2.5 py-1 text-xs font-bold text-[#46178f]">
                          <ShieldCheck
                            aria-hidden="true"
                            className="h-3.5 w-3.5"
                          />
                          ผู้ดูแลระบบ
                        </span>
                      ) : (
                        <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                          พนักงาน
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right font-semibold tabular-nums">
                      {emp.gamesPlayed} เกม
                    </td>
                    <td className="px-5 py-3.5 text-right font-bold text-emerald-700 tabular-nums">
                      {emp.avgAccuracy}%
                    </td>
                    <td className="px-5 py-3.5 text-right font-['Fredoka','Anuphan',system-ui,sans-serif] text-base font-bold text-[#1f1f24] tabular-nums">
                      {emp.totalScore.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* REPORTS TAB */}
      {activeTab === "reports" && (
        <section className="rounded-2xl border border-[#e4e0ef] bg-white p-5 shadow-[0_4px_18px_rgba(24,16,52,0.05)] sm:p-6">
          <h2 className="text-base font-bold text-[#1f1f24]">
            อันดับคะแนนเฉลี่ยแยกตามแผนก
          </h2>
          <p className="mt-0.5 text-xs text-[#5c5c6b]">
            สรุปอัตราการเข้าร่วมและคะแนนเฉลี่ยของแต่ละแผนกในรอบเดือนล่าสุด
          </p>

          <div className="mt-5 space-y-4">
            {DEPARTMENT_SCORES.map((dept) => (
              <div key={dept.name} className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="font-bold text-[#1f1f24]">
                    {dept.name}{" "}
                    <span className="text-xs font-medium text-[#5c5c6b]">
                      ({dept.members} คน)
                    </span>
                  </span>
                  <span className="font-['Fredoka','Anuphan',system-ui,sans-serif] font-bold text-[#46178f] tabular-nums">
                    เฉลี่ย {dept.avgScore.toLocaleString()} คะแนน • แม่นยำ{" "}
                    {dept.rate}%
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-[#efeaf8]">
                  <div
                    style={{ width: `${dept.rate}%` }}
                    className="h-full rounded-full bg-[#5218c4]"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ADMIN-ONLY CREATE GAME ROOM MODAL */}
      {isCreateModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-room-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
        >
          <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-[0_24px_60px_rgba(16,4,40,0.45)]">
            <div className="flex items-center justify-between border-b border-[#ece8f5] bg-[#f8f6fc] px-6 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#5218c4] text-white">
                  <Gamepad2 aria-hidden="true" className="h-5 w-5" />
                </span>
                <div>
                  <h2
                    id="create-room-title"
                    className="text-base font-bold text-[#1f1f24]"
                  >
                    สร้างห้องเล่นเกมใหม่
                  </h2>
                  <p className="text-xs font-medium text-[#5c5c6b]">
                    เฉพาะผู้ดูแลระบบ (Admin) เท่านั้นที่สามารถสร้างห้องได้
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                aria-label="ปิดหน้าต่างสร้างห้อง"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#5c5c6b] transition hover:bg-[#ebe6f7] hover:text-[#1f1f24]"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateRoom} className="space-y-4 p-6">
              <div>
                <label
                  htmlFor="room-title"
                  className="mb-1.5 block text-xs font-bold text-[#1f1f24]"
                >
                  ชื่อห้องเล่นเกม
                </label>
                <input
                  id="room-title"
                  type="text"
                  required
                  value={newRoomTitle}
                  onChange={(e) => setNewRoomTitle(e.target.value)}
                  placeholder="เช่น ทายลายพรมรอบพิเศษ ประจำสัปดาห์"
                  className="h-11 w-full rounded-lg border-2 border-[#d5d0e3] bg-white px-3.5 text-sm font-semibold text-[#1f1f24] placeholder:font-normal placeholder:text-[#848494] focus:border-[#5218c4] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="room-quiz-set"
                  className="mb-1.5 block text-xs font-bold text-[#1f1f24]"
                >
                  เลือกชุดคำถาม
                </label>
                <select
                  id="room-quiz-set"
                  value={newRoomQuiz}
                  onChange={(e) => setNewRoomQuiz(e.target.value)}
                  className="h-11 w-full rounded-lg border-2 border-[#d5d0e3] bg-white px-3 text-sm font-semibold text-[#1f1f24] focus:border-[#5218c4] focus:outline-none"
                >
                  {QUIZ_SETS.map((quiz) => (
                    <option key={quiz.id} value={quiz.title}>
                      {quiz.title} ({quiz.questionCount} ข้อ)
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="room-max-players"
                    className="text-xs font-bold text-[#1f1f24]"
                  >
                    จำนวนผู้เล่นสูงสุด
                  </label>

                  <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-[#46178f] select-none">
                    <input
                      type="checkbox"
                      checked={isUnlimitedPlayers}
                      onChange={(e) => setIsUnlimitedPlayers(e.target.checked)}
                      className="h-4 w-4 accent-[#5218c4]"
                    />
                    <InfinityIcon aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>ไม่จำกัดจำนวนคน</span>
                  </label>
                </div>

                {isUnlimitedPlayers ? (
                  <div className="flex h-11 items-center gap-2 rounded-lg border-2 border-[#d9ccf7] bg-[#f6f2ff] px-3.5 text-sm font-bold text-[#46178f]">
                    <InfinityIcon aria-hidden="true" className="h-4 w-4" />
                    <span>เปิดรับผู้เล่นไม่จำกัดจำนวนคน</span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="relative">
                      <input
                        id="room-max-players"
                        type="number"
                        min={2}
                        max={1000}
                        required
                        value={newRoomMaxPlayers}
                        onChange={(e) => setNewRoomMaxPlayers(e.target.value)}
                        placeholder="กรอกจำนวนผู้เล่น เช่น 50"
                        className="h-11 w-full rounded-lg border-2 border-[#d5d0e3] bg-white pr-12 pl-3.5 text-sm font-semibold text-[#1f1f24] tabular-nums placeholder:font-normal placeholder:text-[#848494] focus:border-[#5218c4] focus:outline-none"
                      />
                      <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-xs font-bold text-[#5c5c6b]">
                        คน
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {[20, 30, 50, 100].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setNewRoomMaxPlayers(String(preset))}
                          className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-bold tabular-nums transition ${
                            newRoomMaxPlayers === String(preset)
                              ? "bg-[#5218c4] text-white"
                              : "bg-[#f3f0fa] text-[#4b4b59] hover:bg-[#e7e0f7]"
                          }`}
                        >
                          {preset} คน
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="room-time-sec"
                  className="block text-xs font-bold text-[#1f1f24]"
                >
                  เวลาตอบต่อข้อ
                </label>

                <div className="relative">
                  <input
                    id="room-time-sec"
                    type="number"
                    min={5}
                    max={300}
                    required
                    value={newRoomTimeSec}
                    onChange={(e) => setNewRoomTimeSec(e.target.value)}
                    placeholder="กรอกเวลา เช่น 20"
                    className="h-11 w-full rounded-lg border-2 border-[#d5d0e3] bg-white pr-16 pl-3.5 text-sm font-semibold text-[#1f1f24] tabular-nums placeholder:font-normal placeholder:text-[#848494] focus:border-[#5218c4] focus:outline-none"
                  />
                  <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-xs font-bold text-[#5c5c6b]">
                    วินาที
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {[10, 15, 20, 30, 60].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setNewRoomTimeSec(String(preset))}
                      className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-bold tabular-nums transition ${
                        newRoomTimeSec === String(preset)
                          ? "bg-[#5218c4] text-white"
                          : "bg-[#f3f0fa] text-[#4b4b59] hover:bg-[#e7e0f7]"
                      }`}
                    >
                      {preset} วิ
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-1.5 text-xs font-bold text-[#1f1f24]">
                  สถานะการเปิดห้อง
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setNewRoomStatus("open")}
                    className={`cursor-pointer rounded-lg border-2 px-3 py-2.5 text-xs font-bold transition ${
                      newRoomStatus === "open"
                        ? "border-[#5218c4] bg-[#f4f0ff] text-[#46178f]"
                        : "border-[#e4e0ef] bg-white text-[#5c5c6b]"
                    }`}
                  >
                    เปิดให้เข้าร่วมทันที
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewRoomStatus("upcoming")}
                    className={`cursor-pointer rounded-lg border-2 px-3 py-2.5 text-xs font-bold transition ${
                      newRoomStatus === "upcoming"
                        ? "border-[#5218c4] bg-[#f4f0ff] text-[#46178f]"
                        : "border-[#e4e0ef] bg-white text-[#5c5c6b]"
                    }`}
                  >
                    สร้างรอไว้ก่อน
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-[#efecf7] pt-4">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="h-10 cursor-pointer rounded-lg border border-[#dcd7ea] bg-white px-4 text-xs font-bold text-[#4b4b59] transition hover:bg-[#f6f4fb] sm:text-sm"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-[#5218c4] px-5 text-xs font-bold text-white shadow-[0_3px_0_#340e80] transition hover:bg-[#4513a6] active:translate-y-px sm:text-sm"
                >
                  <Plus aria-hidden="true" className="h-4 w-4" />
                  <span>สร้างห้องเกม</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminContainer>
  );
};

export default Dashboard;
