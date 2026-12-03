import type { AdminOutletContext } from "@/types/admin";
import { QUIZ_SETS } from "@/utils/adminData";
import { Award, BookOpenCheck, Clock, Plus } from "lucide-react";
import { useOutletContext } from "react-router";

const Quizzes = () => {
  const { searchQuery, openCreateModal } =
    useOutletContext<AdminOutletContext>();
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredQuizzes = QUIZ_SETS.filter((quiz) => {
    if (!normalizedQuery) return true;
    return (
      quiz.title.toLowerCase().includes(normalizedQuery) ||
      quiz.category.toLowerCase().includes(normalizedQuery)
    );
  });

  return (
    <div className="space-y-6">
      {/* Page Title & Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1f1f24] sm:text-[26px]">
            คลังชุดคำถาม
          </h1>
          <p className="mt-0.5 text-xs font-medium text-[#5c5c6b] sm:text-sm">
            ชุดคำถามสำหรับจัดกิจกรรมตอบคำถามของ The Carpet Maker
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-[#5c5c6b]">
          <span className="text-[#5218c4]">Admin</span>
          <span>/</span>
          <span className="text-[#1f1f24]">คลังชุดคำถาม</span>
        </div>
      </div>

      {/* Quiz Sets Grid */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {filteredQuizzes.map((quiz) => (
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

        {filteredQuizzes.length === 0 && (
          <div className="rounded-2xl border border-[#e4e0ef] bg-white p-10 text-center text-sm font-medium text-[#666675] sm:col-span-2">
            ไม่พบชุดคำถามที่ตรงกับคำค้นหา
          </div>
        )}
      </section>
    </div>
  );
};

export default Quizzes;
