import type { AdminRoom, QuizSet } from "@/types/admin";
import { Gamepad2, Infinity as InfinityIcon, Plus, X } from "lucide-react";
import { useState } from "react";

interface CreateRoomModalProps {
  quizSets: QuizSet[];
  initialQuizTitle?: string;
  nextRoomNumber: number;
  onClose: () => void;
  onCreate: (room: AdminRoom) => void;
}

const CreateRoomModal = ({
  quizSets,
  initialQuizTitle,
  nextRoomNumber,
  onClose,
  onCreate,
}: CreateRoomModalProps) => {
  const [title, setTitle] = useState("");
  const [quizSet, setQuizSet] = useState(
    initialQuizTitle ?? quizSets[0]?.title ?? "",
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

    const matchedQuiz = quizSets.find((q) => q.title === quizSet);
    onCreate({
      id: `room-${Date.now()}`,
      code: `RM-${nextRoomNumber}`,
      title: trimmedTitle,
      quizSet,
      players: 0,
      maxPlayers: isUnlimitedPlayers ? null : parsedMaxPlayers,
      rounds: matchedQuiz?.questions.length ?? 0,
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
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-[0_24px_60px_rgba(14,18,30,0.45)]">
        <div className="flex items-center justify-between border-b border-[#e2e6f0] bg-[#f4f6fb] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#323b55] text-white">
              <Gamepad2 aria-hidden="true" className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="create-room-title"
                className="text-base font-bold text-[#1f2433]"
              >
                สร้างห้องเล่นเกมใหม่
              </h2>
              <p className="text-xs font-medium text-[#525a6e]">
                เฉพาะผู้ดูแลระบบ (Admin) เท่านั้นที่สามารถสร้างห้องได้
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างสร้างห้อง"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#525a6e] transition hover:bg-[#e5e9f3] hover:text-[#1f2433]"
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
              className="h-11 w-full rounded-lg border-2 border-[#cbd2e1] bg-white px-3.5 text-sm font-semibold text-[#1f2433] placeholder:font-normal placeholder:text-[#80889c] focus:border-[#323b55] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="room-quiz-set"
              className="mb-1.5 block text-xs font-bold text-[#1f2433]"
            >
              เลือกชุดคำถาม
            </label>
            <select
              id="room-quiz-set"
              value={quizSet}
              onChange={(e) => setQuizSet(e.target.value)}
              className="h-11 w-full rounded-lg border-2 border-[#cbd2e1] bg-white px-3 text-sm font-semibold text-[#1f2433] focus:border-[#323b55] focus:outline-none"
            >
              {quizSets.map((quiz) => (
                <option key={quiz.id} value={quiz.title}>
                  {quiz.title} ({quiz.questions.length} ข้อ)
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

              <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-[#323b55] select-none">
                <input
                  type="checkbox"
                  checked={isUnlimitedPlayers}
                  onChange={(e) => setIsUnlimitedPlayers(e.target.checked)}
                  className="h-4 w-4 accent-[#323b55]"
                />
                <InfinityIcon aria-hidden="true" className="h-3.5 w-3.5" />
                <span>ไม่จำกัดจำนวนคน</span>
              </label>
            </div>

            {isUnlimitedPlayers ? (
              <div className="flex h-11 items-center gap-2 rounded-lg border-2 border-[#c2cadf] bg-[#f0f3fa] px-3.5 text-sm font-bold text-[#323b55]">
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
                    className="h-11 w-full rounded-lg border-2 border-[#cbd2e1] bg-white pr-12 pl-3.5 text-sm font-semibold text-[#1f2433] tabular-nums placeholder:font-normal placeholder:text-[#80889c] focus:border-[#323b55] focus:outline-none"
                  />
                  <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-xs font-bold text-[#525a6e]">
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
                          ? "bg-[#323b55] text-white"
                          : "bg-[#eef1f8] text-[#475375] hover:bg-[#e1e6f2]"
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
              className="block text-xs font-bold text-[#1f2433]"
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
                className="h-11 w-full rounded-lg border-2 border-[#cbd2e1] bg-white pr-16 pl-3.5 text-sm font-semibold text-[#1f2433] tabular-nums placeholder:font-normal placeholder:text-[#80889c] focus:border-[#323b55] focus:outline-none"
              />
              <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-xs font-bold text-[#525a6e]">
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
                      ? "bg-[#323b55] text-white"
                      : "bg-[#eef1f8] text-[#475375] hover:bg-[#e1e6f2]"
                  }`}
                >
                  {preset} วิ
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-xs font-bold text-[#1f2433]">
              สถานะการเปิดห้อง
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setStatus("open")}
                className={`cursor-pointer rounded-lg border-2 px-3 py-2.5 text-xs font-bold transition ${
                  status === "open"
                    ? "border-[#323b55] bg-[#eef1f8] text-[#323b55]"
                    : "border-[#e2e6f0] bg-white text-[#525a6e]"
                }`}
              >
                เปิดให้เข้าร่วมทันที
              </button>
              <button
                type="button"
                onClick={() => setStatus("upcoming")}
                className={`cursor-pointer rounded-lg border-2 px-3 py-2.5 text-xs font-bold transition ${
                  status === "upcoming"
                    ? "border-[#323b55] bg-[#eef1f8] text-[#323b55]"
                    : "border-[#e2e6f0] bg-white text-[#525a6e]"
                }`}
              >
                สร้างรอไว้ก่อน
              </button>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-[#e8ebf4] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="h-10 cursor-pointer rounded-lg border border-[#d3d9e8] bg-white px-4 text-xs font-bold text-[#475375] transition hover:bg-[#f4f6fb] sm:text-sm"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-[#323b55] px-5 text-xs font-bold text-white shadow-[0_3px_0_#1c2233] transition hover:bg-[#272f45] active:translate-y-px sm:text-sm"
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
