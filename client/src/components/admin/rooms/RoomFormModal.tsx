import {
  useCreateAdminRoom,
  useUpdateAdminRoom,
} from "@/services/admin/rooms.service";
import type {
  AdminRoom,
  QuizSet,
  RoomCoverTheme,
  RoomIcon,
} from "@/types/admin";
import { ROOM_THEME_STYLES } from "@/utils/adminData";
import {
  Gamepad2,
  Infinity as InfinityIcon,
  Pencil,
  Plus,
  Save,
  Users,
  X,
} from "lucide-react";
import { useForm, useWatch } from "react-hook-form";

interface RoomFormModalProps {
  quizSets: QuizSet[];
  /** ส่งห้องมาเมื่อต้องการแก้ไข ไม่ส่งคือสร้างห้องใหม่ */
  room?: AdminRoom;
  initialQuizSetId?: number;
  onClose: () => void;
  onSaved: () => void;
}

interface RoomFormValues {
  title: string;
  description: string;
  quizSetId: string;
  isUnlimitedPlayers: boolean;
  maxPlayers: number;
  timePerQuestion: number;
  status: "open" | "upcoming";
  coverTheme: RoomCoverTheme;
  icon: RoomIcon;
}

const ICON_OPTIONS: { value: RoomIcon; label: string }[] = [
  { value: "sparkles", label: "ลวดลาย" },
  { value: "shield", label: "ความปลอดภัย" },
  { value: "palette", label: "เฉดสี" },
  { value: "zap", label: "สายฟ้า" },
];

const RoomFormModal = ({
  quizSets,
  room,
  initialQuizSetId,
  onClose,
  onSaved,
}: RoomFormModalProps) => {
  const createRoomMutation = useCreateAdminRoom();
  const updateRoomMutation = useUpdateAdminRoom();
  const isSaving = createRoomMutation.isPending || updateRoomMutation.isPending;

  const defaultQuizId = room?.quizSetId ?? initialQuizSetId ?? quizSets[0]?.id;
  const playersInRoom = room?.players ?? 0;
  const minPlayers = Math.max(2, playersInRoom);

  const quizOptions = quizSets.map((quiz) => ({
    id: quiz.id,
    title: quiz.title,
    questionCount: quiz.questions.length,
  }));
  if (room && !quizOptions.some((quiz) => quiz.id === room.quizSetId)) {
    quizOptions.unshift({
      id: room.quizSetId,
      title: room.quizSet,
      questionCount: room.rounds,
    });
  }

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<RoomFormValues>({
    defaultValues: {
      title: room?.title ?? "",
      description: room?.description ?? "",
      quizSetId: defaultQuizId ? String(defaultQuizId) : "",
      isUnlimitedPlayers: room ? room.maxPlayers === null : false,
      maxPlayers: room?.maxPlayers ?? Math.max(50, minPlayers),
      timePerQuestion: room?.timePerQuestion ?? 20,
      status: "open",
      coverTheme:
        room && room.coverTheme in ROOM_THEME_STYLES
          ? (room.coverTheme as RoomCoverTheme)
          : "navy",
      icon: room?.icon ?? "sparkles",
    },
  });

  const isUnlimitedPlayers = useWatch({ control, name: "isUnlimitedPlayers" });
  const maxPlayers = useWatch({ control, name: "maxPlayers" });
  const timePerQuestion = useWatch({ control, name: "timePerQuestion" });
  const status = useWatch({ control, name: "status" });
  const coverTheme = useWatch({ control, name: "coverTheme" });
  const icon = useWatch({ control, name: "icon" });

  const onSubmit = (values: RoomFormValues) => {
    const parsedQuizId = Number.parseInt(values.quizSetId, 10);
    if (!Number.isFinite(parsedQuizId) || parsedQuizId < 1) return;

    const details = {
      title: values.title.trim(),
      quizSetId: parsedQuizId,
      maxPlayers: values.isUnlimitedPlayers ? null : Number(values.maxPlayers),
      timePerQuestion: Number(values.timePerQuestion),
      coverTheme: values.coverTheme,
      icon: values.icon,
    };
    const description = values.description.trim();

    if (room) {
      updateRoomMutation.mutate(
        { id: room.id, payload: { ...details, description } },
        { onSuccess: onSaved },
      );
      return;
    }

    createRoomMutation.mutate(
      {
        ...details,
        description: description || undefined,
        status: values.status,
      },
      { onSuccess: onSaved },
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="room-form-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
    >
      <div className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-[0_24px_60px_rgba(14,18,30,0.45)]">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#e2e6f0] bg-[#f4f6fb] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#323b55] text-white">
              {room ? (
                <Pencil aria-hidden="true" className="h-4.5 w-4.5" />
              ) : (
                <Gamepad2 aria-hidden="true" className="h-5 w-5" />
              )}
            </span>
            <div>
              <h2
                id="room-form-title"
                className="text-base font-bold text-[#1f2433]"
              >
                {room ? "แก้ไขห้องเล่นเกม" : "สร้างห้องเล่นเกมใหม่"}
              </h2>
              <p className="text-xs font-medium text-[#525a6e]">
                {room
                  ? `รหัสห้อง ${room.code} ลิงก์และ QR Code ยังใช้ของเดิมได้`
                  : "เฉพาะผู้ดูแลระบบ (Admin) เท่านั้นที่สามารถสร้างห้องได้"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={room ? "ปิดหน้าต่างแก้ไขห้อง" : "ปิดหน้าต่างสร้างห้อง"}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#525a6e] transition hover:bg-[#e5e9f3] hover:text-[#1f2433]"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 p-6">
          {playersInRoom > 0 && (
            <p className="flex items-start gap-2 rounded-lg bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-900">
              <Users
                aria-hidden="true"
                className="mt-0.5 h-3.5 w-3.5 shrink-0"
              />
              <span>
                มีผู้เล่นรออยู่ในห้อง {playersInRoom.toLocaleString()} คน เมื่อบันทึกแล้ว
                หน้าล็อบบี้ของทุกคนจะเปลี่ยนตามทันที
              </span>
            </p>
          )}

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
              {...register("title", {
                required: "กรุณากรอกชื่อห้องเล่นเกม",
                maxLength: { value: 255, message: "ชื่อห้องต้องไม่เกิน 255 ตัวอักษร" },
              })}
              placeholder="เช่น ทายลายพรมรอบพิเศษ ประจำสัปดาห์"
              className="h-11 w-full rounded-lg border-2 border-[#cbd2e1] bg-white px-3.5 text-sm font-semibold text-[#1f2433] placeholder:font-normal placeholder:text-[#80889c] focus:border-[#323b55] focus:outline-none"
            />
            {errors.title && (
              <p className="mt-1 text-xs font-semibold text-red-600">
                {errors.title.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="room-description"
              className="mb-1.5 block text-xs font-bold text-[#1f1f24]"
            >
              คำอธิบายห้อง (ไม่บังคับ)
            </label>
            <textarea
              id="room-description"
              rows={2}
              {...register("description", {
                maxLength: {
                  value: 1000,
                  message: "คำอธิบายต้องไม่เกิน 1000 ตัวอักษร",
                },
              })}
              placeholder="อธิบายกติกาหรือหัวข้อกิจกรรมสั้นๆ..."
              className="w-full rounded-lg border-2 border-[#cbd2e1] bg-white px-3.5 py-2 text-sm font-medium text-[#1f2433] placeholder:font-normal placeholder:text-[#80889c] focus:border-[#323b55] focus:outline-none"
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
              {...register("quizSetId", {
                required: "กรุณาเลือกชุดคำถาม",
              })}
              disabled={quizOptions.length === 0}
              className="h-11 w-full rounded-lg border-2 border-[#cbd2e1] bg-white px-3 text-sm font-semibold text-[#1f2433] focus:border-[#323b55] focus:outline-none disabled:bg-slate-100"
            >
              {quizOptions.length === 0 ? (
                <option value="">ยังไม่มีชุดคำถาม กรุณาสร้างชุดคำถามก่อน</option>
              ) : (
                quizOptions.map((quiz) => (
                  <option key={quiz.id} value={String(quiz.id)}>
                    {quiz.title} ({quiz.questionCount} ข้อ)
                  </option>
                ))
              )}
            </select>
            {errors.quizSetId && (
              <p className="mt-1 text-xs font-semibold text-red-600">
                {errors.quizSetId.message}
              </p>
            )}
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
                  {...register("isUnlimitedPlayers")}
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
                    min={minPlayers}
                    max={1000}
                    {...register("maxPlayers", {
                      valueAsNumber: true,
                      validate: (val) =>
                        isUnlimitedPlayers ||
                        (Number.isFinite(val) &&
                          val >= minPlayers &&
                          val <= 1000) ||
                        `จำนวนผู้เล่นต้องอยู่ระหว่าง ${minPlayers} - 1,000 คน`,
                    })}
                    placeholder="กรอกจำนวนผู้เล่น เช่น 50"
                    className="h-11 w-full rounded-lg border-2 border-[#cbd2e1] bg-white pr-12 pl-3.5 text-sm font-semibold text-[#1f2433] tabular-nums placeholder:font-normal placeholder:text-[#80889c] focus:border-[#323b55] focus:outline-none"
                  />
                  <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-xs font-bold text-[#525a6e]">
                    คน
                  </span>
                </div>
                {errors.maxPlayers && (
                  <p className="text-xs font-semibold text-red-600">
                    {errors.maxPlayers.message}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-1.5">
                  {[20, 30, 50, 100]
                    .filter((preset) => preset >= minPlayers)
                    .map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() =>
                          setValue("maxPlayers", preset, {
                            shouldValidate: true,
                          })
                        }
                        className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-bold tabular-nums transition ${
                          Number(maxPlayers) === preset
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
                {...register("timePerQuestion", {
                  required: "กรุณากรอกเวลาตอบต่อข้อ",
                  valueAsNumber: true,
                  min: { value: 5, message: "เวลาตอบต้องอย่างน้อย 5 วินาที" },
                  max: { value: 300, message: "เวลาตอบต้องไม่เกิน 300 วินาที" },
                })}
                placeholder="กรอกเวลา เช่น 20"
                className="h-11 w-full rounded-lg border-2 border-[#cbd2e1] bg-white pr-16 pl-3.5 text-sm font-semibold text-[#1f2433] tabular-nums placeholder:font-normal placeholder:text-[#80889c] focus:border-[#323b55] focus:outline-none"
              />
              <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-xs font-bold text-[#525a6e]">
                วินาที
              </span>
            </div>
            {errors.timePerQuestion && (
              <p className="text-xs font-semibold text-red-600">
                {errors.timePerQuestion.message}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-1.5">
              {[10, 15, 20, 30, 60].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() =>
                    setValue("timePerQuestion", preset, {
                      shouldValidate: true,
                    })
                  }
                  className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-bold tabular-nums transition ${
                    Number(timePerQuestion) === preset
                      ? "bg-[#323b55] text-white"
                      : "bg-[#eef1f8] text-[#475375] hover:bg-[#e1e6f2]"
                  }`}
                >
                  {preset} วิ
                </button>
              ))}
            </div>
          </div>

          {/* Theme & Icon */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <p className="mb-1.5 text-xs font-bold text-[#1f2433]">
                สีการ์ดห้องเกม
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(ROOM_THEME_STYLES) as RoomCoverTheme[]).map(
                  (key) => {
                    const style = ROOM_THEME_STYLES[key];
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setValue("coverTheme", key)}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
                          coverTheme === key
                            ? "border-[#323b55] bg-[#eef1f8] text-[#323b55]"
                            : "border-[#e2e6f0] bg-white text-[#525a6e]"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-3 w-3 rounded-full ${style.coverBg}`}
                        />
                        {style.label}
                      </button>
                    );
                  },
                )}
              </div>
            </div>

            <div>
              <p className="mb-1.5 text-xs font-bold text-[#1f2433]">
                ไอคอนกิจกรรม
              </p>
              <div className="flex flex-wrap gap-1.5">
                {ICON_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setValue("icon", opt.value)}
                    className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
                      icon === opt.value
                        ? "border-[#323b55] bg-[#eef1f8] text-[#323b55]"
                        : "border-[#e2e6f0] bg-white text-[#525a6e]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {!room && (
            <div>
              <p className="mb-1.5 text-xs font-bold text-[#1f2433]">
                สถานะการเปิดห้อง
              </p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setValue("status", "open")}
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
                  onClick={() => setValue("status", "upcoming")}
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
          )}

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
              disabled={isSaving || quizOptions.length === 0}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-[#323b55] px-5 text-xs font-bold text-white shadow-[0_3px_0_#1c2233] transition hover:bg-[#272f45] active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
            >
              {room ? (
                <>
                  <Save aria-hidden="true" className="h-4 w-4" />
                  <span>{isSaving ? "กำลังบันทึก..." : "บันทึกการแก้ไข"}</span>
                </>
              ) : (
                <>
                  <Plus aria-hidden="true" className="h-4 w-4" />
                  <span>{isSaving ? "กำลังสร้าง..." : "สร้างห้องเกม"}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RoomFormModal;
