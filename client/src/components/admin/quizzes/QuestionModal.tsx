import { resolveUploadImageUrl } from "@/lib/api";
import {
  useAddQuestion,
  useUpdateQuestion,
} from "@/services/admin/quizzes.service";
import type { QuizQuestion, QuizSet } from "@/types/admin";
import { toastError } from "@/utils/toast";
import {
  CheckCircle2,
  HelpCircle,
  ImagePlus,
  Pencil,
  Plus,
  Save,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";
import { useForm, useWatch } from "react-hook-form";

const MAX_QUESTION_IMAGE_BYTES = 10 * 1024 * 1024;
const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
]);
const ALLOWED_IMAGE_EXTENSION_REGEX = /\.(png|jpe?g|webp)$/i;

const CHOICE_STYLES = [
  { label: "ตัวเลือกที่ 1", dotClass: "bg-[#e21b3c]" },
  { label: "ตัวเลือกที่ 2", dotClass: "bg-[#1368ce]" },
  { label: "ตัวเลือกที่ 3", dotClass: "bg-[#d89e00]" },
  { label: "ตัวเลือกที่ 4", dotClass: "bg-[#26890c]" },
] as const;

interface QuestionModalProps {
  quizSets: QuizSet[];
  initialQuizSetId?: number;
  editingQuestion: { quizSetId: number; question: QuizQuestion } | null;
  onClose: () => void;
  onSuccess?: (quizSetId: number) => void;
}

interface QuestionFormValues {
  quizSetId: string;
  text: string;
  timeLimitSec: number;
  choice0: string;
  choice1: string;
  choice2: string;
  choice3: string;
  correctIndex: 0 | 1 | 2 | 3;
}

const QuestionModal = ({
  quizSets,
  initialQuizSetId,
  editingQuestion,
  onClose,
  onSuccess,
}: QuestionModalProps) => {
  const addQuestionMutation = useAddQuestion();
  const updateQuestionMutation = useUpdateQuestion();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const objectPreviewUrlRef = useRef<string | null>(null);
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [objectPreviewUrl, setObjectPreviewUrl] = useState<string | null>(null);
  const [removeExistingImage, setRemoveExistingImage] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const defaultQuizId =
    editingQuestion?.quizSetId ?? initialQuizSetId ?? quizSets[0]?.id;
  const defaultQuiz = quizSets.find((q) => q.id === defaultQuizId);

  const existingImageUrl =
    !removeExistingImage && editingQuestion?.question.imageUrl
      ? resolveUploadImageUrl(editingQuestion.question.imageUrl)
      : "";
  const previewUrl = objectPreviewUrl ?? existingImageUrl;

  useEffect(() => {
    return () => {
      if (objectPreviewUrlRef.current) {
        URL.revokeObjectURL(objectPreviewUrlRef.current);
      }
    };
  }, []);

  const applyImageFile = (file: File | undefined) => {
    if (!file) return;

    const hasValidExt = ALLOWED_IMAGE_EXTENSION_REGEX.test(file.name);
    const mime = file.type.toLowerCase();
    const hasValidMime = mime === "" || ALLOWED_IMAGE_MIME_TYPES.has(mime);

    if (!hasValidExt || !hasValidMime) {
      toastError(
        "รองรับเฉพาะไฟล์รูปภาพนามสกุล PNG, JPG, JPEG และ WebP เท่านั้น",
      );
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      return;
    }

    if (file.size > MAX_QUESTION_IMAGE_BYTES) {
      toastError("ขนาดไฟล์รูปภาพต้องไม่เกิน 10 MB");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      return;
    }

    if (objectPreviewUrlRef.current) {
      URL.revokeObjectURL(objectPreviewUrlRef.current);
    }
    const nextUrl = URL.createObjectURL(file);
    objectPreviewUrlRef.current = nextUrl;
    setObjectPreviewUrl(nextUrl);
    setSelectedImageFile(file);
    setRemoveExistingImage(false);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    applyImageFile(file);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    applyImageFile(event.dataTransfer.files?.[0]);
  };

  const handleRemoveImage = () => {
    if (objectPreviewUrlRef.current) {
      URL.revokeObjectURL(objectPreviewUrlRef.current);
      objectPreviewUrlRef.current = null;
    }
    setObjectPreviewUrl(null);
    setSelectedImageFile(null);
    if (editingQuestion?.question.imageUrl) {
      setRemoveExistingImage(true);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<QuestionFormValues>({
    defaultValues: {
      quizSetId: defaultQuizId ? String(defaultQuizId) : "",
      text: editingQuestion?.question.text ?? "",
      timeLimitSec:
        editingQuestion?.question.timeLimitSec ??
        defaultQuiz?.defaultTimeSec ??
        20,
      choice0: editingQuestion?.question.choices[0] ?? "",
      choice1: editingQuestion?.question.choices[1] ?? "",
      choice2: editingQuestion?.question.choices[2] ?? "",
      choice3: editingQuestion?.question.choices[3] ?? "",
      correctIndex: editingQuestion?.question.correctIndex ?? 0,
    },
  });

  const watchedCorrectIndex = useWatch({ control, name: "correctIndex" });
  const watchedQuestionTime = useWatch({ control, name: "timeLimitSec" });
  const isSaving =
    addQuestionMutation.isPending || updateQuestionMutation.isPending;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSaving) {
        onClose();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isSaving, onClose]);

  const onSubmit = (values: QuestionFormValues) => {
    const targetId = Number.parseInt(values.quizSetId, 10);
    if (!Number.isFinite(targetId) || targetId < 1) return;

    const payload = {
      text: values.text.trim(),
      choices: [
        values.choice0.trim(),
        values.choice1.trim(),
        values.choice2.trim(),
        values.choice3.trim(),
      ] as [string, string, string, string],
      correctIndex: values.correctIndex,
      timeLimitSec: Number(values.timeLimitSec),
      imageFile: selectedImageFile,
      removeImage: !selectedImageFile && removeExistingImage,
    };

    if (editingQuestion) {
      updateQuestionMutation.mutate(
        {
          quizSetId: editingQuestion.quizSetId,
          questionId: editingQuestion.question.id,
          payload,
        },
        {
          onSuccess: () => {
            onSuccess?.(editingQuestion.quizSetId);
            onClose();
          },
        },
      );
      return;
    }

    addQuestionMutation.mutate(
      { quizSetId: targetId, payload },
      {
        onSuccess: () => {
          onSuccess?.(targetId);
          onClose();
        },
      },
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="question-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
    >
      <div className="max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-[0_24px_60px_rgba(14,18,30,0.45)]">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#e2e6f0] bg-[#f4f6fb] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#323b55] text-white">
              {editingQuestion ? (
                <Pencil aria-hidden="true" className="h-4 w-4" />
              ) : (
                <HelpCircle aria-hidden="true" className="h-5 w-5" />
              )}
            </span>
            <div>
              <h2
                id="question-modal-title"
                className="text-base font-bold text-[#1f2433]"
              >
                {editingQuestion ? "แก้ไขคำถาม" : "เพิ่มคำถามใหม่"}
              </h2>
              <p className="text-xs text-[#525a6e]">
                {editingQuestion
                  ? "แก้ไขข้อความคำถาม เวลาตอบ ตัวเลือกทั้ง 4 ข้อ และเฉลย"
                  : "กรอกคำถาม ตัวเลือก 4 ข้อ และเลือกคำตอบที่ถูกต้อง"}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            aria-label="ปิดหน้าต่างคำถาม"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#525a6e] hover:bg-[#e5e9f3] disabled:opacity-50"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 p-6">
          {!editingQuestion && (
            <div>
              <label
                htmlFor="target-quiz-select"
                className="mb-1.5 block text-xs font-bold text-[#1f2433]"
              >
                เพิ่มลงในชุดคำถาม
              </label>
              <select
                id="target-quiz-select"
                {...register("quizSetId", {
                  required: "กรุณาเลือกชุดคำถาม",
                })}
                className="h-11 w-full rounded-lg border-2 border-[#cbd2e1] bg-white px-3 text-sm font-semibold text-[#1f2433] focus:border-[#323b55] focus:outline-none"
              >
                {quizSets.map((quiz) => (
                  <option key={quiz.id} value={String(quiz.id)}>
                    {quiz.title} ({quiz.questions.length} ข้อ)
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label
              htmlFor="question-text"
              className="mb-1.5 block text-xs font-bold text-[#1f2433]"
            >
              ข้อความคำถาม
            </label>
            <textarea
              id="question-text"
              rows={2}
              {...register("text", {
                required: "กรุณากรอกข้อความคำถาม",
              })}
              placeholder="พิมพ์คำถามที่ต้องการใช้ในการแข่งขัน..."
              className="w-full rounded-lg border-2 border-[#cbd2e1] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#1f2433] placeholder:font-normal placeholder:text-[#80889c] focus:border-[#323b55] focus:outline-none"
            />
            {errors.text && (
              <p className="mt-1 text-xs font-semibold text-red-600">
                {errors.text.message}
              </p>
            )}
          </div>

          {/* Optional Question Image Upload */}
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor="question-image-input"
                className="flex items-center gap-1.5 text-xs font-bold text-[#1f2433]"
              >
                <ImagePlus
                  aria-hidden="true"
                  className="h-3.5 w-3.5 text-[#323b55]"
                />
                <span>รูปภาพประกอบคำถาม</span>
                <span className="rounded-full bg-[#eef1f8] px-2 py-0.5 text-[10px] font-semibold text-[#525a6e]">
                  ไม่บังคับ
                </span>
              </label>

              {previewUrl && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => fileInputRef.current?.click()}
                    className="cursor-pointer rounded-md bg-[#eef1f8] px-2.5 py-1 text-[11px] font-bold text-[#323b55] transition hover:bg-[#e1e6f2] disabled:opacity-50"
                  >
                    เปลี่ยนรูป
                  </button>
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={handleRemoveImage}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-red-50 px-2.5 py-1 text-[11px] font-bold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                  >
                    <Trash2 aria-hidden="true" className="h-3 w-3" />
                    <span>ลบรูป</span>
                  </button>
                </div>
              )}
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => {
                if (!isSaving) {
                  fileInputRef.current?.click();
                }
              }}
              className={`relative flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed transition ${
                isDragging
                  ? "border-[#323b55] bg-[#eef2fb]"
                  : "border-[#cfd6e6] bg-[#f8f9fc] hover:border-[#323b55]/60"
              } ${previewUrl ? "h-48" : "px-4 py-5"}`}
            >
              {previewUrl ? (
                <>
                  <img
                    src={previewUrl}
                    alt="ตัวอย่างรูปประกอบคำถาม"
                    className="h-full w-full bg-[#1e2436] object-contain"
                  />
                  <div className="absolute right-2.5 bottom-2.5 rounded-lg bg-[#1e2436]/85 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-xs">
                    คลิกเพื่อเปลี่ยนรูปภาพ
                  </div>
                </>
              ) : (
                <div className="text-center">
                  <UploadCloud
                    aria-hidden="true"
                    className="mx-auto h-8 w-8 text-[#475375]"
                  />
                  <p className="mt-2 text-xs font-bold text-[#1f2433] sm:text-sm">
                    คลิกเลือกรูปภาพ หรือลากไฟล์มาวางที่นี่
                  </p>
                  <p className="mt-1 text-[11px] text-[#667085]">
                    รองรับเฉพาะ PNG, JPG, JPEG, WebP (ไม่เกิน 10 MB) → แปลงเป็น{" "}
                    <span className="font-bold text-[#323b55]">.webp</span>
                  </p>
                </div>
              )}

              <input
                id="question-image-input"
                ref={fileInputRef}
                type="file"
                accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            {selectedImageFile && (
              <p className="mt-1.5 text-xs font-medium text-[#525a6e]">
                ไฟล์ที่เลือก: {selectedImageFile.name} (
                {(selectedImageFile.size / 1024 / 1024).toFixed(2)} MB)
              </p>
            )}
          </div>

          {/* Custom time per question */}
          <div className="space-y-2">
            <label
              htmlFor="question-time-sec"
              className="block text-xs font-bold text-[#1f2433]"
            >
              เวลาตอบสำหรับข้อนี้
            </label>
            <div className="relative">
              <input
                id="question-time-sec"
                type="number"
                min={5}
                max={300}
                {...register("timeLimitSec", {
                  required: "กรุณากรอกเวลาตอบ",
                  valueAsNumber: true,
                  min: { value: 5, message: "ต้องอย่างน้อย 5 วินาที" },
                  max: { value: 300, message: "ต้องไม่เกิน 300 วินาที" },
                })}
                className="h-10 w-full rounded-lg border-2 border-[#cbd2e1] bg-white pr-16 pl-3.5 text-sm font-semibold text-[#1f2433] tabular-nums focus:border-[#323b55] focus:outline-none"
              />
              <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-xs font-bold text-[#525a6e]">
                วินาที
              </span>
            </div>
            {errors.timeLimitSec && (
              <p className="text-xs font-semibold text-red-600">
                {errors.timeLimitSec.message}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-1.5">
              {[10, 15, 20, 30, 60].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() =>
                    setValue("timeLimitSec", preset, {
                      shouldValidate: true,
                    })
                  }
                  className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-bold tabular-nums transition ${
                    Number(watchedQuestionTime) === preset
                      ? "bg-[#323b55] text-white"
                      : "bg-[#eef1f8] text-[#475375] hover:bg-[#e1e6f2]"
                  }`}
                >
                  {preset} วิ
                </button>
              ))}
            </div>
          </div>

          {/* 4 Answer Choices with Correct Answer Selector */}
          <div className="space-y-2.5">
            <p className="text-xs font-bold text-[#1f2433]">
              ตัวเลือกคำตอบทั้ง 4 ข้อ (กดเลือกปุ่มด้านขวาเพื่อกำหนดเฉลย)
            </p>

            {([0, 1, 2, 3] as const).map((idx) => {
              const style = CHOICE_STYLES[idx];
              const isCorrect = watchedCorrectIndex === idx;
              const fieldName = `choice${idx}` as
                | "choice0"
                | "choice1"
                | "choice2"
                | "choice3";
              const fieldError = errors[fieldName];

              return (
                <div key={idx} className="space-y-1">
                  <div
                    className={`flex items-center gap-2.5 rounded-xl border-2 p-2 transition ${
                      isCorrect
                        ? "border-emerald-500 bg-emerald-50/70"
                        : "border-[#e2e6f0] bg-white"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`ml-1.5 h-3.5 w-3.5 shrink-0 rounded-full ${style.dotClass}`}
                    />

                    <input
                      type="text"
                      {...register(fieldName, {
                        required: `กรุณากรอก${style.label}`,
                      })}
                      placeholder={`กรอก${style.label}`}
                      aria-label={style.label}
                      className="h-9 min-w-0 flex-1 bg-transparent text-sm font-semibold text-[#1f2433] placeholder:font-normal placeholder:text-[#80889c] focus:outline-none"
                    />

                    <button
                      type="button"
                      onClick={() => setValue("correctIndex", idx)}
                      className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                        isCorrect
                          ? "bg-emerald-600 text-white"
                          : "bg-[#eef1f8] text-[#475375] hover:bg-[#e1e6f2]"
                      }`}
                    >
                      <CheckCircle2
                        aria-hidden="true"
                        className="h-3.5 w-3.5"
                      />
                      <span>{isCorrect ? "คำตอบที่ถูก" : "ตั้งเป็นเฉลย"}</span>
                    </button>
                  </div>
                  {fieldError && (
                    <p className="text-xs font-semibold text-red-600">
                      {fieldError.message}
                    </p>
                  )}
                </div>
              );
            })}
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
              {editingQuestion ? (
                <Save aria-hidden="true" className="h-4 w-4" />
              ) : (
                <Plus aria-hidden="true" className="h-4 w-4" />
              )}
              <span>
                {isSaving
                  ? "กำลังบันทึก..."
                  : editingQuestion
                    ? "บันทึกการแก้ไข"
                    : "เพิ่มคำถาม"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default QuestionModal;
