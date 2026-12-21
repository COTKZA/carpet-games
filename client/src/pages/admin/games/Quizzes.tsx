import DeleteQuizModal, {
  type QuizDeleteTarget,
} from "@/components/admin/quizzes/DeleteQuizModal";
import QuestionModal from "@/components/admin/quizzes/QuestionModal";
import QuizSetModal from "@/components/admin/quizzes/QuizSetModal";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { resolveUploadImageUrl } from "@/lib/api";
import { useAdminQuizzes } from "@/services/admin/quizzes.service";
import type { AdminOutletContext, QuizQuestion, QuizSet } from "@/types/admin";
import { formatThaiDateTime } from "@/utils/adminData";
import {
  Award,
  BookOpenCheck,
  CheckCircle2,
  Clock,
  FolderPlus,
  HelpCircle,
  Image as ImageIcon,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useState } from "react";
import { useOutletContext } from "react-router";

const CHOICE_STYLES = [
  {
    dotClass: "bg-[#e21b3c]",
    borderClass: "border-[#e21b3c]/30",
    bgSoftClass: "bg-[#fff5f7]",
  },
  {
    dotClass: "bg-[#1368ce]",
    borderClass: "border-[#1368ce]/30",
    bgSoftClass: "bg-[#f3f8ff]",
  },
  {
    dotClass: "bg-[#d89e00]",
    borderClass: "border-[#d89e00]/35",
    bgSoftClass: "bg-[#fffbeb]",
  },
  {
    dotClass: "bg-[#26890c]",
    borderClass: "border-[#26890c]/30",
    bgSoftClass: "bg-[#f3fbf1]",
  },
] as const;

const Quizzes = () => {
  const { quizSets: allQuizSets, openCreateModal } =
    useOutletContext<AdminOutletContext>();

  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebouncedValue(searchQuery, 300);
  const [selectedQuizId, setSelectedQuizId] = useState<number | null>(null);

  const {
    data: quizzes = [],
    isLoading: isQuizzesLoading,
    isFetching: isQuizzesFetching,
  } = useAdminQuizzes(debouncedSearch);

  // Modal states (delegated to dedicated modal components)
  const [quizModalState, setQuizModalState] = useState<{
    open: boolean;
    editingQuiz: QuizSet | null;
  }>({ open: false, editingQuiz: null });

  const [questionModalState, setQuestionModalState] = useState<{
    open: boolean;
    initialQuizSetId?: number;
    editingQuestion: { quizSetId: number; question: QuizQuestion } | null;
  }>({ open: false, editingQuestion: null });

  const [deleteTarget, setDeleteTarget] = useState<QuizDeleteTarget | null>(
    null,
  );

  const activeQuiz =
    quizzes.find((q) => q.id === selectedQuizId) ?? quizzes[0] ?? null;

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
            onClick={() =>
              setQuizModalState({ open: true, editingQuiz: null })
            }
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-[#cbd2e1] bg-white px-4 text-xs font-bold text-[#323b55] transition hover:bg-[#f0f3fa] sm:text-sm"
          >
            <FolderPlus aria-hidden="true" className="h-4 w-4" />
            <span>สร้างชุดคำถามใหม่</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setQuestionModalState({
                open: true,
                initialQuizSetId: activeQuiz?.id,
                editingQuestion: null,
              })
            }
            disabled={allQuizSets.length === 0}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-[#323b55] px-4 text-xs font-bold text-white shadow-[0_3px_0_#1c2233] transition hover:bg-[#272f45] active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
          >
            <Plus aria-hidden="true" className="h-4 w-4" />
            <span>เพิ่มคำถามใหม่</span>
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e2e6f0] bg-white px-4 py-3 shadow-[0_4px_18px_rgba(14,18,30,0.05)]">
        <div className="relative w-full max-w-md flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-3 my-auto h-4 w-4 text-[#667085]"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ค้นหาชื่อชุดคำถาม หมวดหมู่ หรือคำถาม..."
            aria-label="ค้นหาชุดคำถาม"
            className="h-9 w-full rounded-lg border border-[#d6dce8] bg-[#f8f9fc] pr-8 pl-9 text-xs font-medium text-[#1f2433] placeholder:text-[#7c8499] focus:border-[#323b55] focus:bg-white focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="ล้างคำค้นหาชุดคำถาม"
              className="absolute inset-y-0 right-2 my-auto flex h-5 w-5 cursor-pointer items-center justify-center rounded text-[#667085] hover:bg-[#e8ecf5] hover:text-[#1f2433]"
            >
              <X aria-hidden="true" className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <span className="text-xs font-semibold text-[#525a6e] tabular-nums">
          พบ {quizzes.length.toLocaleString()} ชุดคำถาม
        </span>
      </div>

      {/* Quiz Sets Selection Grid */}
      <section
        aria-label="รายการชุดคำถามทั้งหมด"
        className={`grid grid-cols-1 gap-4 transition-opacity sm:grid-cols-2 ${
          isQuizzesFetching && !isQuizzesLoading ? "opacity-60" : "opacity-100"
        }`}
      >
        {isQuizzesLoading && (
          <div className="rounded-2xl border border-[#e2e6f0] bg-white p-10 text-center text-sm font-medium text-[#667085] sm:col-span-2">
            กำลังโหลดคลังชุดคำถาม...
          </div>
        )}

        {!isQuizzesLoading &&
          quizzes.map((quiz) => {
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
                          setQuizModalState({ open: true, editingQuiz: quiz });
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
                      setQuestionModalState({
                        open: true,
                        initialQuizSetId: quiz.id,
                        editingQuestion: null,
                      });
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

        {!isQuizzesLoading && quizzes.length === 0 && (
          <div className="rounded-2xl border border-[#e2e6f0] bg-white p-10 text-center text-sm font-medium text-[#667085] sm:col-span-2">
            {!debouncedSearch.trim()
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
                onClick={() =>
                  setQuizModalState({ open: true, editingQuiz: activeQuiz })
                }
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[#cbd2e1] bg-white px-3 text-xs font-bold text-[#323b55] transition hover:bg-[#f0f3fa]"
              >
                <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
                <span>แก้ไขชุดคำถาม</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setQuestionModalState({
                    open: true,
                    initialQuizSetId: activeQuiz.id,
                    editingQuestion: null,
                  })
                }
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
                onClick={() =>
                  setQuestionModalState({
                    open: true,
                    initialQuizSetId: activeQuiz.id,
                    editingQuestion: null,
                  })
                }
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
                        <div className="mt-1 flex flex-wrap items-center gap-3 text-xs font-semibold text-[#5c5c6b]">
                          <span className="inline-flex items-center gap-1">
                            <Clock aria-hidden="true" className="h-3.5 w-3.5" />
                            เวลาตอบ {question.timeLimitSec} วินาที
                          </span>
                          {question.imageUrl && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#eaedf5] px-2 py-0.5 text-[11px] font-bold text-[#323b55]">
                              <ImageIcon
                                aria-hidden="true"
                                className="h-3 w-3"
                              />
                              มีรูปประกอบ
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          setQuestionModalState({
                            open: true,
                            editingQuestion: {
                              quizSetId: activeQuiz.id,
                              question,
                            },
                          })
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

                  {question.imageUrl && (
                    <div className="mt-3 flex justify-start">
                      <div className="overflow-hidden rounded-xl border border-[#dfe4f0] bg-[#1e2436]">
                        <img
                          src={resolveUploadImageUrl(question.imageUrl)}
                          alt={question.text}
                          loading="lazy"
                          className="max-h-40 w-auto max-w-full object-contain"
                        />
                      </div>
                    </div>
                  )}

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

      {/* Separated Modal Components for Quizzes Page */}
      {quizModalState.open && (
        <QuizSetModal
          editingQuiz={quizModalState.editingQuiz}
          onClose={() =>
            setQuizModalState({ open: false, editingQuiz: null })
          }
          onSuccess={(quizId) => setSelectedQuizId(quizId)}
        />
      )}

      {questionModalState.open && (
        <QuestionModal
          quizSets={allQuizSets}
          initialQuizSetId={questionModalState.initialQuizSetId}
          editingQuestion={questionModalState.editingQuestion}
          onClose={() =>
            setQuestionModalState({ open: false, editingQuestion: null })
          }
          onSuccess={(quizSetId) => setSelectedQuizId(quizSetId)}
        />
      )}

      {deleteTarget && (
        <DeleteQuizModal
          target={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onDeletedQuiz={(deletedId) => {
            if (selectedQuizId === deletedId) {
              setSelectedQuizId(null);
            }
          }}
        />
      )}
    </div>
  );
};

export default Quizzes;
