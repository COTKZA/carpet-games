import {
  useCreateQuizSet,
  useUpdateQuizSet,
} from "@/services/admin/quizzes.service";
import type { QuizSet } from "@/types/admin";
import { FolderPlus, Pencil, Plus, Save, X } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

interface QuizSetModalProps {
  editingQuiz: QuizSet | null;
  onClose: () => void;
  onSuccess?: (quizId: number) => void;
}

interface QuizFormValues {
  title: string;
  category: string;
  defaultTimeSec: number;
}

const QuizSetModal = ({
  editingQuiz,
  onClose,
  onSuccess,
}: QuizSetModalProps) => {
  const createQuizMutation = useCreateQuizSet();
  const updateQuizMutation = useUpdateQuizSet();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<QuizFormValues>({
    defaultValues: {
      title: editingQuiz?.title ?? "",
      category: editingQuiz?.category ?? "ผลิตภัณฑ์และลวดลาย",
      defaultTimeSec: editingQuiz?.defaultTimeSec ?? 20,
    },
  });

  const isSaving = createQuizMutation.isPending || updateQuizMutation.isPending;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSaving) {
        onClose();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isSaving, onClose]);

  const onSubmit = (values: QuizFormValues) => {
    const payload = {
      title: values.title.trim(),
      category: values.category.trim() || "ทั่วไป",
      defaultTimeSec: Number(values.defaultTimeSec),
    };

    if (editingQuiz) {
      updateQuizMutation.mutate(
        { id: editingQuiz.id, payload },
        {
          onSuccess: () => {
            onSuccess?.(editingQuiz.id);
            onClose();
          },
        },
      );
      return;
    }

    createQuizMutation.mutate(payload, {
      onSuccess: (res) => {
        onSuccess?.(res.data.id);
        onClose();
      },
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quiz-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-[0_24px_60px_rgba(14,18,30,0.45)]">
        <div className="flex items-center justify-between border-b border-[#e2e6f0] bg-[#f4f6fb] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#323b55] text-white">
              {editingQuiz ? (
                <Pencil aria-hidden="true" className="h-4 w-4" />
              ) : (
                <FolderPlus aria-hidden="true" className="h-5 w-5" />
              )}
            </span>
            <div>
              <h2
                id="quiz-modal-title"
                className="text-base font-bold text-[#1f2433]"
              >
                {editingQuiz ? "แก้ไขชุดคำถาม" : "สร้างชุดคำถามใหม่"}
              </h2>
              <p className="text-xs text-[#525a6e]">
                {editingQuiz
                  ? "แก้ไขชื่อ หมวดหมู่ และเวลาตอบเริ่มต้นของชุดคำถาม"
                  : "ตั้งชื่อชุดคำถามแล้วเพิ่มข้อคำถามเข้าไปได้ทันที"}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#525a6e] hover:bg-[#e5e9f3] disabled:opacity-50"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 p-6">
          <div>
            <label
              htmlFor="quiz-form-title"
              className="mb-1.5 block text-xs font-bold text-[#1f2433]"
            >
              ชื่อชุดคำถาม
            </label>
            <input
              id="quiz-form-title"
              type="text"
              {...register("title", {
                required: "กรุณากรอกชื่อชุดคำถาม",
                maxLength: {
                  value: 255,
                  message: "ชื่อชุดคำถามต้องไม่เกิน 255 ตัวอักษร",
                },
              })}
              placeholder="เช่น ความรู้การดูแลเครื่องทอพรม"
              className="h-11 w-full rounded-lg border-2 border-[#cbd2e1] bg-white px-3.5 text-sm font-semibold text-[#1f2433] focus:border-[#323b55] focus:outline-none"
            />
            {errors.title && (
              <p className="mt-1 text-xs font-semibold text-red-600">
                {errors.title.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="quiz-form-category"
              className="mb-1.5 block text-xs font-bold text-[#1f2433]"
            >
              หมวดหมู่
            </label>
            <input
              id="quiz-form-category"
              type="text"
              {...register("category", {
                required: "กรุณากรอกหมวดหมู่",
                maxLength: {
                  value: 100,
                  message: "หมวดหมู่ต้องไม่เกิน 100 ตัวอักษร",
                },
              })}
              placeholder="เช่น ผลิตภัณฑ์และลวดลาย"
              className="h-11 w-full rounded-lg border-2 border-[#cbd2e1] bg-white px-3.5 text-sm font-semibold text-[#1f2433] focus:border-[#323b55] focus:outline-none"
            />
            {errors.category && (
              <p className="mt-1 text-xs font-semibold text-red-600">
                {errors.category.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="quiz-form-time"
              className="mb-1.5 block text-xs font-bold text-[#1f2433]"
            >
              เวลาตอบเริ่มต้นต่อข้อ (วินาที)
            </label>
            <input
              id="quiz-form-time"
              type="number"
              min={5}
              max={300}
              {...register("defaultTimeSec", {
                required: "กรุณากรอกเวลาตอบเริ่มต้น",
                valueAsNumber: true,
                min: { value: 5, message: "ต้องอย่างน้อย 5 วินาที" },
                max: { value: 300, message: "ต้องไม่เกิน 300 วินาที" },
              })}
              className="h-11 w-full rounded-lg border-2 border-[#cbd2e1] bg-white px-3.5 text-sm font-semibold text-[#1f2433] tabular-nums focus:border-[#323b55] focus:outline-none"
            />
            {errors.defaultTimeSec && (
              <p className="mt-1 text-xs font-semibold text-red-600">
                {errors.defaultTimeSec.message}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-[#e8ebf4] pt-4">
            <button
              type="button"
              disabled={isSaving}
              onClick={onClose}
              className="h-10 cursor-pointer rounded-lg border border-[#d3d9e8] bg-white px-4 text-xs font-bold text-[#475375] hover:bg-[#f4f6fb] disabled:opacity-50"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-[#323b55] px-5 text-xs font-bold text-white shadow-[0_3px_0_#1c2233] hover:bg-[#272f45] active:translate-y-px disabled:opacity-60"
            >
              {editingQuiz ? (
                <Save aria-hidden="true" className="h-4 w-4" />
              ) : (
                <Plus aria-hidden="true" className="h-4 w-4" />
              )}
              <span>
                {isSaving
                  ? "กำลังบันทึก..."
                  : editingQuiz
                    ? "บันทึกการแก้ไข"
                    : "บันทึกชุดคำถาม"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default QuizSetModal;
