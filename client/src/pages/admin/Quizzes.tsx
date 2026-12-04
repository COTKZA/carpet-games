import ConfirmDeleteModal from "@/components/common/ConfirmDeleteModal";
import {
  useAddQuestion,
  useCreateQuizSet,
  useDeleteQuestion,
  useDeleteQuizSet,
  useUpdateQuestion,
  useUpdateQuizSet,
} from "@/services/admin/quizzes.service";
import type { AdminOutletContext, QuizQuestion, QuizSet } from "@/types/admin";
import { formatThaiDateTime } from "@/utils/adminData";
import {
  Award,
  BookOpenCheck,
  CheckCircle2,
  Clock,
  FolderPlus,
  HelpCircle,
  Pencil,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useOutletContext } from "react-router";

const CHOICE_STYLES = [
  {
    label: "ตัวเลือกที่ 1",
    dotClass: "bg-[#e21b3c]",
    borderClass: "border-[#e21b3c]/30",
    bgSoftClass: "bg-[#fff5f7]",
  },
  {
    label: "ตัวเลือกที่ 2",
    dotClass: "bg-[#1368ce]",
    borderClass: "border-[#1368ce]/30",
    bgSoftClass: "bg-[#f3f8ff]",
  },
  {
    label: "ตัวเลือกที่ 3",
    dotClass: "bg-[#d89e00]",
    borderClass: "border-[#d89e00]/35",
    bgSoftClass: "bg-[#fffbeb]",
  },
  {
    label: "ตัวเลือกที่ 4",
    dotClass: "bg-[#26890c]",
    borderClass: "border-[#26890c]/30",
    bgSoftClass: "bg-[#f3fbf1]",
  },
] as const;

interface QuizFormValues {
  title: string;
  category: string;
  defaultTimeSec: number;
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

type DeleteTarget =
  | { type: "quiz"; quiz: QuizSet }
  | { type: "question"; quizSetId: number; question: QuizQuestion }
  | null;

const Quizzes = () => {
  const { quizSets, isQuizzesLoading, searchQuery, openCreateModal } =
    useOutletContext<AdminOutletContext>();

  const createQuizMutation = useCreateQuizSet();
  const updateQuizMutation = useUpdateQuizSet();
  const deleteQuizMutation = useDeleteQuizSet();
  const addQuestionMutation = useAddQuestion();
  const updateQuestionMutation = useUpdateQuestion();
  const deleteQuestionMutation = useDeleteQuestion();

  const [selectedQuizId, setSelectedQuizId] = useState<number | null>(null);

  // Quiz Set modal state (create or edit)
  const [isQuizModalOpen, setIsQuizModalOpen] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState<QuizSet | null>(null);

  // Question modal state (create or edit)
  const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<{
    quizSetId: number;
    question: QuizQuestion;
  } | null>(null);

  // Delete confirmation modal state
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null);

  const quizForm = useForm<QuizFormValues>({
    defaultValues: {
      title: "",
      category: "",
      defaultTimeSec: 20,
    },
  });

  const questionForm = useForm<QuestionFormValues>({
    defaultValues: {
      quizSetId: "",
      text: "",
      timeLimitSec: 20,
      choice0: "",
      choice1: "",
      choice2: "",
      choice3: "",
      correctIndex: 0,
    },
  });

  const watchedCorrectIndex = questionForm.watch("correctIndex");
  const watchedQuestionTime = questionForm.watch("timeLimitSec");

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredQuizzes = quizSets.filter((quiz) => {
    if (!normalizedQuery) return true;
    return (
      quiz.title.toLowerCase().includes(normalizedQuery) ||
      quiz.category.toLowerCase().includes(normalizedQuery) ||
      quiz.questions.some((q) => q.text.toLowerCase().includes(normalizedQuery))
    );
  });

  const activeQuiz =
    quizSets.find((q) => q.id === selectedQuizId) ?? quizSets[0] ?? null;

  // Open Create Quiz Set Modal
  const openCreateQuizModal = () => {
    setEditingQuiz(null);
    quizForm.reset({
      title: "",
      category: "",
      defaultTimeSec: 20,
    });
    setIsQuizModalOpen(true);
  };

  // Open Edit Quiz Set Modal
  const openEditQuizModal = (quiz: QuizSet) => {
    setEditingQuiz(quiz);
    quizForm.reset({
      title: quiz.title,
      category: quiz.category,
      defaultTimeSec: quiz.defaultTimeSec,
    });
    setIsQuizModalOpen(true);
  };

  // Open Add Question Modal
  const openAddQuestionModal = (quizId?: number) => {
    const chosenId = quizId ?? activeQuiz?.id ?? quizSets[0]?.id;
    const chosenQuiz = quizSets.find((q) => q.id === chosenId);
    setEditingQuestion(null);
    questionForm.reset({
      quizSetId: chosenId ? String(chosenId) : "",
      text: "",
      timeLimitSec: chosenQuiz?.defaultTimeSec ?? 20,
      choice0: "",
      choice1: "",
      choice2: "",
      choice3: "",
      correctIndex: 0,
    });
    setIsQuestionModalOpen(true);
  };

  // Open Edit Question Modal
  const openEditQuestionModal = (quizSetId: number, question: QuizQuestion) => {
    setEditingQuestion({ quizSetId, question });
    questionForm.reset({
      quizSetId: String(quizSetId),
      text: question.text,
      timeLimitSec: question.timeLimitSec,
      choice0: question.choices[0] ?? "",
      choice1: question.choices[1] ?? "",
      choice2: question.choices[2] ?? "",
      choice3: question.choices[3] ?? "",
      correctIndex: question.correctIndex,
    });
    setIsQuestionModalOpen(true);
  };

  const handleSubmitQuizSet = (values: QuizFormValues) => {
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
            setIsQuizModalOpen(false);
            setEditingQuiz(null);
          },
        },
      );
      return;
    }

    createQuizMutation.mutate(payload, {
      onSuccess: (res) => {
        setSelectedQuizId(res.data.id);
        setIsQuizModalOpen(false);
      },
    });
  };

  const handleSubmitQuestion = (values: QuestionFormValues) => {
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
            setIsQuestionModalOpen(false);
            setEditingQuestion(null);
          },
        },
      );
      return;
    }

    addQuestionMutation.mutate(
      { quizSetId: targetId, payload },
      {
        onSuccess: () => {
          setSelectedQuizId(targetId);
          setIsQuestionModalOpen(false);
        },
      },
    );
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;

    if (deleteTarget.type === "quiz") {
      deleteQuizMutation.mutate(deleteTarget.quiz.id, {
        onSuccess: () => {
          if (selectedQuizId === deleteTarget.quiz.id) {
            setSelectedQuizId(null);
          }
          setDeleteTarget(null);
        },
      });
      return;
    }

    deleteQuestionMutation.mutate(
      {
        quizSetId: deleteTarget.quizSetId,
        questionId: deleteTarget.question.id,
      },
      {
        onSuccess: () => {
          setDeleteTarget(null);
        },
      },
    );
  };

  const isQuizSaving =
    createQuizMutation.isPending || updateQuizMutation.isPending;
  const isQuestionSaving =
    addQuestionMutation.isPending || updateQuestionMutation.isPending;
  const isDeleting =
    deleteQuizMutation.isPending || deleteQuestionMutation.isPending;

  return (
    <div className="space-y-6">
      {/* Page Title & Primary Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1f1f24] sm:text-[26px]">
            คลังชุดคำถาม
          </h1>
          <p className="mt-0.5 text-xs font-medium text-[#5c5c6b] sm:text-sm">
            สร้างชุดคำถาม เพิ่ม แก้ไข หรือลบคำถามสำหรับจัดกิจกรรม The Carpet
            Maker
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={openCreateQuizModal}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-[#cbd2e1] bg-white px-4 text-xs font-bold text-[#323b55] transition hover:bg-[#f0f3fa] sm:text-sm"
          >
            <FolderPlus aria-hidden="true" className="h-4 w-4" />
            <span>สร้างชุดคำถามใหม่</span>
          </button>

          <button
            type="button"
            onClick={() => openAddQuestionModal()}
            disabled={quizSets.length === 0}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-[#323b55] px-4 text-xs font-bold text-white shadow-[0_3px_0_#1c2233] transition hover:bg-[#272f45] active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
          >
            <Plus aria-hidden="true" className="h-4 w-4" />
            <span>เพิ่มคำถามใหม่</span>
          </button>
        </div>
      </div>

      {/* Quiz Sets Selection Grid */}
      <section
        aria-label="รายการชุดคำถามทั้งหมด"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        {isQuizzesLoading && (
          <div className="rounded-2xl border border-[#e2e6f0] bg-white p-10 text-center text-sm font-medium text-[#667085] sm:col-span-2">
            กำลังโหลดคลังชุดคำถาม...
          </div>
        )}

        {!isQuizzesLoading &&
          filteredQuizzes.map((quiz) => {
            const isSelected = activeQuiz?.id === quiz.id;

            return (
              <article
                key={quiz.id}
                onClick={() => setSelectedQuizId(quiz.id)}
                className={`flex cursor-pointer flex-col justify-between rounded-2xl border bg-white p-5 transition ${
                  isSelected
                    ? "border-[#323b55] shadow-[0_8px_24px_rgba(50,59,85,0.16)] ring-2 ring-[#323b55]/15"
                    : "border-[#e2e6f0] shadow-[0_4px_18px_rgba(14,18,30,0.05)] hover:border-[#b8c2dc]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#eaedf5] px-3 py-1 text-xs font-bold text-[#323b55]">
                      {quiz.category}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <span className="mr-1 text-xs font-medium text-[#667085]">
                        อัปเดต {formatThaiDateTime(quiz.updatedAt)}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openEditQuizModal(quiz);
                        }}
                        aria-label={`แก้ไขชุดคำถาม ${quiz.title}`}
                        title="แก้ไขชุดคำถาม"
                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[#525a6e] transition hover:bg-[#eef1f8] hover:text-[#323b55]"
                      >
                        <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteTarget({ type: "quiz", quiz });
                        }}
                        aria-label={`ลบชุดคำถาม ${quiz.title}`}
                        title="ลบชุดคำถาม"
                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[#7c7c8d] transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <h2 className="mt-3 text-lg font-bold text-[#1f2433]">
                    {quiz.title}
                  </h2>

                  <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-semibold text-[#525a6e]">
                    <span className="inline-flex items-center gap-1.5">
                      <BookOpenCheck
                        aria-hidden="true"
                        className="h-4 w-4 text-[#323b55]"
                      />
                      {quiz.questions.length} ข้อ
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock
                        aria-hidden="true"
                        className="h-4 w-4 text-[#323b55]"
                      />
                      เฉลี่ย {quiz.avgTimeSec} วินาที/ข้อ
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Award
                        aria-hidden="true"
                        className="h-4 w-4 text-[#323b55]"
                      />
                      จัดแข่งแล้ว {quiz.timesPlayed} ครั้ง
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-[#eaedf5] pt-4">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openAddQuestionModal(quiz.id);
                    }}
                    className="inline-flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#cbd2e1] bg-[#f4f6fb] px-3 text-xs font-bold text-[#323b55] transition hover:bg-[#e8edf7]"
                  >
                    <Plus aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>เพิ่มคำถามเข้าชุดนี้</span>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openCreateModal(quiz.id);
                    }}
                    className="inline-flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#323b55] px-3 text-xs font-bold text-white shadow-[0_3px_0_#1c2233] transition hover:bg-[#272f45] active:translate-y-px"
                  >
                    <span>สร้างห้องเกม</span>
                  </button>
                </div>
              </article>
            );
          })}

        {!isQuizzesLoading && filteredQuizzes.length === 0 && (
          <div className="rounded-2xl border border-[#e2e6f0] bg-white p-10 text-center text-sm font-medium text-[#667085] sm:col-span-2">
            {quizSets.length === 0
              ? 'ยังไม่มีชุดคำถามในระบบ กดปุ่ม "สร้างชุดคำถามใหม่" เพื่อเริ่มต้น'
              : "ไม่พบชุดคำถามที่ตรงกับคำค้นหา"}
          </div>
        )}
      </section>

      {/* Selected Quiz Questions List */}
      {activeQuiz && (
        <section
          aria-label={`รายการคำถามในชุด ${activeQuiz.title}`}
          className="rounded-2xl border border-[#e2e6f0] bg-white p-5 shadow-[0_4px_18px_rgba(14,18,30,0.05)] sm:p-6"
        >
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#eaedf5] pb-4">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eaedf5] text-[#323b55]">
                <HelpCircle aria-hidden="true" className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-base font-bold text-[#1f2433] sm:text-lg">
                  คำถามในชุด: {activeQuiz.title}
                </h2>
                <p className="text-xs font-medium text-[#525a6e]">
                  ทั้งหมด {activeQuiz.questions.length} ข้อ • หมวดหมู่{" "}
                  {activeQuiz.category}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openEditQuizModal(activeQuiz)}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[#cbd2e1] bg-white px-3 text-xs font-bold text-[#323b55] transition hover:bg-[#f0f3fa]"
              >
                <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
                <span>แก้ไขชุดคำถาม</span>
              </button>

              <button
                type="button"
                onClick={() => openAddQuestionModal(activeQuiz.id)}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-[#323b55] px-3.5 text-xs font-bold text-white shadow-[0_3px_0_#1c2233] transition hover:bg-[#272f45] active:translate-y-px"
              >
                <Plus aria-hidden="true" className="h-4 w-4" />
                <span>เพิ่มคำถามข้อใหม่</span>
              </button>
            </div>
          </div>

          {activeQuiz.questions.length === 0 ? (
            <div className="rounded-xl border-2 border-dashed border-[#d3d9e8] bg-[#f7f8fc] px-6 py-10 text-center">
              <p className="text-sm font-bold text-[#1f2433]">
                ยังไม่มีคำถามในชุดคำถามนี้
              </p>
              <p className="mt-1 text-xs text-[#525a6e]">
                กดปุ่มด้านล่างเพื่อเพิ่มคำถามข้อแรกพร้อมตัวเลือก 4 ข้อและเฉลย
              </p>
              <button
                type="button"
                onClick={() => openAddQuestionModal(activeQuiz.id)}
                className="mt-4 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-[#323b55] px-4 text-xs font-bold text-white transition hover:bg-[#272f45]"
              >
                <Plus aria-hidden="true" className="h-4 w-4" />
                <span>เพิ่มคำถามข้อแรก</span>
              </button>
            </div>
          ) : (
            <ol className="space-y-4">
              {activeQuiz.questions.map((question, idx) => (
                <li
                  key={question.id}
                  className="rounded-xl border border-[#e5e9f3] bg-[#fafbfe] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#323b55] font-['Fredoka','Anuphan',system-ui,sans-serif] text-xs font-bold text-white tabular-nums">
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#1f1f24] sm:text-base">
                          {question.text}
                        </p>
                        <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#5c5c6b]">
                          <Clock aria-hidden="true" className="h-3.5 w-3.5" />
                          เวลาตอบ {question.timeLimitSec} วินาที
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          openEditQuestionModal(activeQuiz.id, question)
                        }
                        aria-label={`แก้ไขคำถามข้อที่ ${idx + 1}`}
                        title="แก้ไขคำถาม"
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#525a6e] transition hover:bg-[#eef1f8] hover:text-[#323b55]"
                      >
                        <Pencil aria-hidden="true" className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setDeleteTarget({
                            type: "question",
                            quizSetId: activeQuiz.id,
                            question,
                          })
                        }
                        aria-label={`ลบคำถามข้อที่ ${idx + 1}`}
                        title="ลบคำถาม"
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#7c7c8d] transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 aria-hidden="true" className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* 4 Color-Coded Answer Choices Preview */}
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {question.choices.map((choiceText, choiceIdx) => {
                      const style = CHOICE_STYLES[choiceIdx];
                      const isCorrect = question.correctIndex === choiceIdx;

                      return (
                        <div
                          key={choiceIdx}
                          className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs font-semibold sm:text-sm ${
                            isCorrect
                              ? "border-emerald-300 bg-emerald-50 text-emerald-950"
                              : `${style.borderClass} ${style.bgSoftClass} text-[#2e2e36]`
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <span
                              aria-hidden="true"
                              className={`h-2.5 w-2.5 shrink-0 rounded-full ${style.dotClass}`}
                            />
                            <span className="truncate">{choiceText}</span>
                          </span>

                          {isCorrect && (
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                              <CheckCircle2
                                aria-hidden="true"
                                className="h-3 w-3"
                              />
                              เฉลย
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      )}

      {/* CREATE / EDIT QUIZ SET MODAL (React Hook Form) */}
      {isQuizModalOpen && (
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
                onClick={() => {
                  setIsQuizModalOpen(false);
                  setEditingQuiz(null);
                }}
                aria-label="ปิดหน้าต่าง"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#525a6e] hover:bg-[#e5e9f3]"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={quizForm.handleSubmit(handleSubmitQuizSet)}
              className="space-y-4 p-6"
            >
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
                  {...quizForm.register("title", {
                    required: "กรุณากรอกชื่อชุดคำถาม",
                    maxLength: {
                      value: 255,
                      message: "ชื่อชุดคำถามต้องไม่เกิน 255 ตัวอักษร",
                    },
                  })}
                  placeholder="เช่น ความรู้การดูแลเครื่องทอพรม"
                  className="h-11 w-full rounded-lg border-2 border-[#cbd2e1] bg-white px-3.5 text-sm font-semibold text-[#1f2433] focus:border-[#323b55] focus:outline-none"
                />
                {quizForm.formState.errors.title && (
                  <p className="mt-1 text-xs font-semibold text-red-600">
                    {quizForm.formState.errors.title.message}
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
                  {...quizForm.register("category", {
                    required: "กรุณากรอกหมวดหมู่",
                    maxLength: {
                      value: 100,
                      message: "หมวดหมู่ต้องไม่เกิน 100 ตัวอักษร",
                    },
                  })}
                  placeholder="เช่น ผลิตภัณฑ์และลวดลาย"
                  className="h-11 w-full rounded-lg border-2 border-[#cbd2e1] bg-white px-3.5 text-sm font-semibold text-[#1f2433] focus:border-[#323b55] focus:outline-none"
                />
                {quizForm.formState.errors.category && (
                  <p className="mt-1 text-xs font-semibold text-red-600">
                    {quizForm.formState.errors.category.message}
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
                  {...quizForm.register("defaultTimeSec", {
                    required: "กรุณากรอกเวลาตอบเริ่มต้น",
                    valueAsNumber: true,
                    min: { value: 5, message: "ต้องอย่างน้อย 5 วินาที" },
                    max: { value: 300, message: "ต้องไม่เกิน 300 วินาที" },
                  })}
                  className="h-11 w-full rounded-lg border-2 border-[#cbd2e1] bg-white px-3.5 text-sm font-semibold text-[#1f2433] tabular-nums focus:border-[#323b55] focus:outline-none"
                />
                {quizForm.formState.errors.defaultTimeSec && (
                  <p className="mt-1 text-xs font-semibold text-red-600">
                    {quizForm.formState.errors.defaultTimeSec.message}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-[#e8ebf4] pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsQuizModalOpen(false);
                    setEditingQuiz(null);
                  }}
                  className="h-10 cursor-pointer rounded-lg border border-[#d3d9e8] bg-white px-4 text-xs font-bold text-[#475375] hover:bg-[#f4f6fb]"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={isQuizSaving}
                  className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-[#323b55] px-5 text-xs font-bold text-white shadow-[0_3px_0_#1c2233] hover:bg-[#272f45] active:translate-y-px disabled:opacity-60"
                >
                  {editingQuiz ? (
                    <Save aria-hidden="true" className="h-4 w-4" />
                  ) : (
                    <Plus aria-hidden="true" className="h-4 w-4" />
                  )}
                  <span>
                    {isQuizSaving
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
      )}

      {/* ADD / EDIT QUESTION MODAL (React Hook Form) */}
      {isQuestionModalOpen && (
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
                onClick={() => {
                  setIsQuestionModalOpen(false);
                  setEditingQuestion(null);
                }}
                aria-label="ปิดหน้าต่างคำถาม"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#525a6e] hover:bg-[#e5e9f3]"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={questionForm.handleSubmit(handleSubmitQuestion)}
              className="space-y-4 p-6"
            >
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
                    {...questionForm.register("quizSetId", {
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
                  {...questionForm.register("text", {
                    required: "กรุณากรอกข้อความคำถาม",
                  })}
                  placeholder="พิมพ์คำถามที่ต้องการใช้ในการแข่งขัน..."
                  className="w-full rounded-lg border-2 border-[#cbd2e1] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#1f2433] placeholder:font-normal placeholder:text-[#80889c] focus:border-[#323b55] focus:outline-none"
                />
                {questionForm.formState.errors.text && (
                  <p className="mt-1 text-xs font-semibold text-red-600">
                    {questionForm.formState.errors.text.message}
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
                    {...questionForm.register("timeLimitSec", {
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
                {questionForm.formState.errors.timeLimitSec && (
                  <p className="text-xs font-semibold text-red-600">
                    {questionForm.formState.errors.timeLimitSec.message}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-1.5">
                  {[10, 15, 20, 30, 60].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() =>
                        questionForm.setValue("timeLimitSec", preset, {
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
                  const fieldError = questionForm.formState.errors[fieldName];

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
                          {...questionForm.register(fieldName, {
                            required: `กรุณากรอก${style.label}`,
                          })}
                          placeholder={`กรอก${style.label}`}
                          aria-label={style.label}
                          className="h-9 min-w-0 flex-1 bg-transparent text-sm font-semibold text-[#1f2433] placeholder:font-normal placeholder:text-[#80889c] focus:outline-none"
                        />

                        <button
                          type="button"
                          onClick={() =>
                            questionForm.setValue("correctIndex", idx)
                          }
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
                          <span>
                            {isCorrect ? "คำตอบที่ถูก" : "ตั้งเป็นเฉลย"}
                          </span>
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
                  onClick={() => {
                    setIsQuestionModalOpen(false);
                    setEditingQuestion(null);
                  }}
                  className="h-10 cursor-pointer rounded-lg border border-[#d3d9e8] bg-white px-4 text-xs font-bold text-[#475375] hover:bg-[#f4f6fb]"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={isQuestionSaving}
                  className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-[#323b55] px-5 text-xs font-bold text-white shadow-[0_3px_0_#1c2233] hover:bg-[#272f45] active:translate-y-px disabled:opacity-60"
                >
                  {editingQuestion ? (
                    <Save aria-hidden="true" className="h-4 w-4" />
                  ) : (
                    <Plus aria-hidden="true" className="h-4 w-4" />
                  )}
                  <span>
                    {isQuestionSaving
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
      )}

      {/* DELETE CONFIRMATION POPUP MODAL */}
      {deleteTarget && (
        <ConfirmDeleteModal
          title={
            deleteTarget.type === "quiz"
              ? "ยืนยันการลบชุดคำถาม"
              : "ยืนยันการลบคำถาม"
          }
          description={
            deleteTarget.type === "quiz"
              ? `คุณต้องการลบชุดคำถามนี้ใช่หรือไม่? (มีคำถามทั้งหมด ${deleteTarget.quiz.questions.length} ข้อ ระบบจะซ่อนชุดคำถามนี้จากคลังโดยไม่กระทบประวัติคะแนนเก่า)`
              : "คุณต้องการลบคำถามข้อนี้ออกจากชุดคำถามใช่หรือไม่?"
          }
          itemName={
            deleteTarget.type === "quiz"
              ? deleteTarget.quiz.title
              : deleteTarget.question.text
          }
          confirmLabel={
            deleteTarget.type === "quiz" ? "ลบชุดคำถาม" : "ลบคำถาม"
          }
          isLoading={isDeleting}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleConfirmDelete}
        />
      )}
    </div>
  );
};

export default Quizzes;
