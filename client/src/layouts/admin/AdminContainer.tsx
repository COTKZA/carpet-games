import CreateRoomModal from "@/components/layout/admin/CreateRoomModal";
import Sidebar from "@/components/layout/admin/Sidebar";
import Topbar from "@/components/layout/admin/Topbar";
import type {
  AdminOutletContext,
  AdminRoom,
  QuizQuestion,
  QuizSet,
} from "@/types/admin";
import { INITIAL_QUIZ_SETS, INITIAL_ROOMS } from "@/utils/adminData";
import { useState } from "react";
import { Outlet, useNavigate } from "react-router";

function AdminContainer() {
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [rooms, setRooms] = useState<AdminRoom[]>(INITIAL_ROOMS);
  const [quizSets, setQuizSets] = useState<QuizSet[]>(INITIAL_QUIZ_SETS);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [presetQuizTitle, setPresetQuizTitle] = useState<string | undefined>(
    undefined,
  );

  const openRoomsCount = rooms.filter(
    (room) => room.status === "open" || room.status === "playing",
  ).length;

  const openCreateModal = (quizTitle?: string) => {
    setPresetQuizTitle(quizTitle);
    setIsCreateModalOpen(true);
  };

  const handleCreateRoom = (newRoom: AdminRoom) => {
    setRooms((prev) => [newRoom, ...prev]);
    setIsCreateModalOpen(false);
    setPresetQuizTitle(undefined);
    navigate("/admin/rooms");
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

  const addQuizSet = (newQuizSet: QuizSet) => {
    setQuizSets((prev) => [newQuizSet, ...prev]);
  };

  const addQuestionToQuiz = (quizId: string, newQuestion: QuizQuestion) => {
    setQuizSets((prev) =>
      prev.map((quiz) => {
        if (quiz.id !== quizId) return quiz;
        const updatedQuestions = [...quiz.questions, newQuestion];
        const avgTimeSec = Math.round(
          updatedQuestions.reduce((sum, q) => sum + q.timeLimitSec, 0) /
            updatedQuestions.length,
        );
        return {
          ...quiz,
          avgTimeSec,
          updatedAt: "อัปเดตเมื่อสักครู่",
          questions: updatedQuestions,
        };
      }),
    );
  };

  const deleteQuestionFromQuiz = (quizId: string, questionId: string) => {
    setQuizSets((prev) =>
      prev.map((quiz) => {
        if (quiz.id !== quizId) return quiz;
        return {
          ...quiz,
          updatedAt: "อัปเดตเมื่อสักครู่",
          questions: quiz.questions.filter((q) => q.id !== questionId),
        };
      }),
    );
  };

  const outletContext: AdminOutletContext = {
    rooms,
    quizSets,
    searchQuery,
    openRoomsCount,
    openCreateModal,
    toggleRoomOpenStatus,
    deleteRoom,
    addQuizSet,
    addQuestionToQuiz,
    deleteQuestionFromQuiz,
  };

  return (
    <div className="flex min-h-dvh w-full bg-[#f3f4f8] font-['Anuphan',system-ui,sans-serif] text-[#1f2433] antialiased selection:bg-[#323b55] selection:text-white">
      <Sidebar
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        openRoomsCount={openRoomsCount}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenCreateRoom={() => openCreateModal()}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet context={outletContext} />
        </main>
      </div>

      {isCreateModalOpen && (
        <CreateRoomModal
          quizSets={quizSets}
          initialQuizTitle={presetQuizTitle}
          nextRoomNumber={101 + rooms.length}
          onClose={() => {
            setIsCreateModalOpen(false);
            setPresetQuizTitle(undefined);
          }}
          onCreate={handleCreateRoom}
        />
      )}
    </div>
  );
}

export default AdminContainer;
