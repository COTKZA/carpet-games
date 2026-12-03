import type { AdminRoom } from "@/types/admin";
import { QUIZ_SETS } from "@/utils/adminData";
import { Gamepad2, Infinity as InfinityIcon, Plus, X } from "lucide-react";
import { useState } from "react";

interface CreateRoomModalProps {
  initialQuizTitle?: string;
  nextRoomNumber: number;
  onClose: () => void;
  onCreate: (room: AdminRoom) => void;
}

const CreateRoomModal = ({
  initialQuizTitle,
  nextRoomNumber,
  onClose,
  onCreate,
}: CreateRoomModalProps) => {
  const [title, setTitle] = useState("");
  const [quizSet, setQuizSet] = useState(
    initialQuizTitle ?? QUIZ_SETS[0].title,
  );
  const [isUnlimitedPlayers, setIsUnlimitedPlayers] = useState(false);
  const [maxPlayersInput, setMaxPlayersInput] = useState("50");
  const [timeSecInput, setTimeSecInput] = useState("20");
  const [status, setStatus] = useState<"open" | "upcoming">("open");

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    const parsedMaxPlayers = Number.parseInt(maxPlayersInput, 10);
    if (
      !isUnlimitedPlayers &&
      (!Number.isFinite(parsedMaxPlayers) || parsedMaxPlayers < 2)
    ) {
      return;
    }

    const parsedTimeSec = Number.parseInt(timeSecInput, 10);
    if (!Number.isFinite(parsedTimeSec) || parsedTimeSec < 5) {
      return;
    }

    const matchedQuiz = QUIZ_SETS.find((q) => q.title === quizSet);
    onCreate({
      id: `room-${Date.now()}`,
      code: `RM-${nextRoomNumber}`,
      title: trimmedTitle,
      quizSet,
      players: 0,
      maxPlayers: isUnlimitedPlayers ? null : parsedMaxPlayers,
      rounds: matchedQuiz?.questionCount ?? 15,
      timePerQuestion: parsedTimeSec,
      status,
      createdAt: "เมื่อสักครู่",
    });
  };

  return (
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
            onClick={onClose}
            aria-label="ปิดหน้าต่างสร้างห้อง"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#5c5c6b] transition hover:bg-[#ebe6f7] hover:text-[#1f1f24]"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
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
              value={title}
              onChange={(e) => setTitle(e.target.value)}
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
              value={quizSet}
              onChange={(e) => setQuizSet(e.target.value)}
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
                    value={maxPlayersInput}
                    onChange={(e) => setMaxPlayersInput(e.target.value)}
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
                      onClick={() => setMaxPlayersInput(String(preset))}
                      className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-bold tabular-nums transition ${
                        maxPlayersInput === String(preset)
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
                value={timeSecInput}
                onChange={(e) => setTimeSecInput(e.target.value)}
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
                  onClick={() => setTimeSecInput(String(preset))}
                  className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-bold tabular-nums transition ${
                    timeSecInput === String(preset)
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
                onClick={() => setStatus("open")}
                className={`cursor-pointer rounded-lg border-2 px-3 py-2.5 text-xs font-bold transition ${
                  status === "open"
                    ? "border-[#5218c4] bg-[#f4f0ff] text-[#46178f]"
                    : "border-[#e4e0ef] bg-white text-[#5c5c6b]"
                }`}
              >
                เปิดให้เข้าร่วมทันที
              </button>
              <button
                type="button"
                onClick={() => setStatus("upcoming")}
                className={`cursor-pointer rounded-lg border-2 px-3 py-2.5 text-xs font-bold transition ${
                  status === "upcoming"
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
              onClick={onClose}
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
  );
};

export default CreateRoomModal;
