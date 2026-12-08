import {
  useDeleteQuestion,
  useDeleteQuizSet,
} from "@/services/admin/quizzes.service";
import type { QuizQuestion, QuizSet } from "@/types/admin";
import { AlertTriangle, Loader2, Trash2, X } from "lucide-react";
import { useEffect } from "react";

export type QuizDeleteTarget =
  | { type: "quiz"; quiz: QuizSet }
  | { type: "question"; quizSetId: number; question: QuizQuestion };

interface DeleteQuizModalProps {
  target: QuizDeleteTarget;
  onClose: () => void;
  onDeletedQuiz?: (deletedQuizId: number) => void;
}

const DeleteQuizModal = ({
  target,
  onClose,
  onDeletedQuiz,
}: DeleteQuizModalProps) => {
  const deleteQuizMutation = useDeleteQuizSet();
  const deleteQuestionMutation = useDeleteQuestion();

  const isDeleting =
    deleteQuizMutation.isPending || deleteQuestionMutation.isPending;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isDeleting) {
        onClose();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isDeleting, onClose]);

  const handleConfirm = () => {
    if (target.type === "quiz") {
      deleteQuizMutation.mutate(target.quiz.id, {
        onSuccess: () => {
          onDeletedQuiz?.(target.quiz.id);
          onClose();
        },
      });
      return;
    }

    deleteQuestionMutation.mutate(
      {
        quizSetId: target.quizSetId,
        questionId: target.question.id,
      },
      {
        onSuccess: () => {
          onClose();
        },
      },
    );
  };

  const isQuiz = target.type === "quiz";
  const title = isQuiz ? "ยืนยันการลบชุดคำถาม" : "ยืนยันการลบคำถาม";
  const description = isQuiz
    ? `คุณต้องการลบชุดคำถามนี้ใช่หรือไม่? (มีคำถามทั้งหมด ${target.quiz.questions.length} ข้อ ระบบจะซ่อนชุดคำถามนี้จากคลังโดยไม่กระทบประวัติคะแนนเก่า)`
    : "คุณต้องการลบคำถามข้อนี้ออกจากชุดคำถามใช่หรือไม่?";
  const itemName = isQuiz ? target.quiz.title : target.question.text;
  const confirmLabel = isQuiz ? "ลบชุดคำถาม" : "ลบคำถาม";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-quiz-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-[0_24px_60px_rgba(14,18,30,0.45)]">
        <div className="flex items-center justify-between border-b border-[#e2e6f0] bg-[#fef2f2] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-600 text-white">
              <AlertTriangle aria-hidden="true" className="h-5 w-5" />
            </span>
            <h2
              id="delete-quiz-modal-title"
              className="text-base font-bold text-[#1f2433]"
            >
              {title}
            </h2>
          </div>

          <button
            type="button"
            disabled={isDeleting}
            onClick={onClose}
            aria-label="ปิดหน้าต่างยืนยันการลบ"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#525a6e] transition hover:bg-red-100 hover:text-red-700 disabled:opacity-50"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 p-6">
          <p className="text-sm leading-relaxed text-[#475375]">
            {description}
          </p>

          <div className="rounded-xl border border-red-200 bg-red-50/70 px-4 py-3 text-sm font-bold text-[#1f2433]">
            “{itemName}”
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-[#e8ebf4] pt-4">
            <button
              type="button"
              disabled={isDeleting}
              onClick={onClose}
              className="h-10 cursor-pointer rounded-lg border border-[#d3d9e8] bg-white px-4 text-xs font-bold text-[#475375] transition hover:bg-[#f4f6fb] disabled:opacity-50 sm:text-sm"
            >
              ยกเลิก
            </button>
            <button
              type="button"
              disabled={isDeleting}
              aria-busy={isDeleting}
              onClick={handleConfirm}
              className="inline-flex h-10 min-w-33 cursor-pointer items-center justify-center gap-2 rounded-lg border border-red-700/80 bg-red-600 px-4 text-sm font-semibold whitespace-nowrap text-white shadow-[0_1px_2px_rgba(127,29,29,0.22),inset_0_1px_0_rgba(255,255,255,0.16)] transition-[background-color,box-shadow,transform,opacity] duration-150 ease-out select-none enabled:hover:bg-red-700 enabled:hover:shadow-[0_4px_12px_rgba(185,28,28,0.28),inset_0_1px_0_rgba(255,255,255,0.16)] enabled:active:scale-[0.98] enabled:active:bg-red-800 enabled:active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-65 motion-reduce:transition-none motion-reduce:enabled:active:scale-100"
            >
              {isDeleting ? (
                <Loader2
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 animate-spin"
                />
              ) : (
                <Trash2 aria-hidden="true" className="h-4 w-4 shrink-0" />
              )}
              <span>{isDeleting ? "กำลังลบ..." : confirmLabel}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeleteQuizModal;
