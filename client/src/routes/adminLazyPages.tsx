import { lazy } from "react";

export const AdminContainer = lazy(
  () => import("@/layouts/admin/AdminContainer"),
);
export const LuckyDrawLayout = lazy(
  () => import("@/layouts/admin/LuckyDrawLayout"),
);
export const AdminDashboard = lazy(() => import("@/pages/admin/Dashboard"));
export const AdminEmployees = lazy(
  () => import("@/pages/admin/games/Employees"),
);
export const AdminQuizzes = lazy(() => import("@/pages/admin/games/Quizzes"));
export const AdminReports = lazy(() => import("@/pages/admin/games/Reports"));
export const AdminRooms = lazy(() => import("@/pages/admin/games/Rooms"));
export const LuckyStageView = lazy(() =>
  import("@/pages/admin/lucky-draw/LuckyStageView").then((m) => ({
    default: m.LuckyStageView,
  })),
);
export const LuckyDirectoryView = lazy(() =>
  import("@/pages/admin/lucky-draw/LuckyDirectoryView").then((m) => ({
    default: m.LuckyDirectoryView,
  })),
);
export const LuckySetupView = lazy(() =>
  import("@/pages/admin/lucky-draw/LuckySetupView").then((m) => ({
    default: m.LuckySetupView,
  })),
);
export const LuckyResultsView = lazy(() =>
  import("@/pages/admin/lucky-draw/LuckyResultsView").then((m) => ({
    default: m.LuckyResultsView,
  })),
);
export const AdminVoteResults = lazy(
  () => import("@/pages/admin/vote/VoteResults"),
);
export const AdminVoteManage = lazy(
  () => import("@/pages/admin/vote/VoteManage"),
);
export const AdminPerformanceVoteResults = lazy(
  () => import("@/pages/admin/performance-vote/PerformanceVoteResults"),
);
export const AdminPerformanceVoteManage = lazy(
  () => import("@/pages/admin/performance-vote/PerformanceVoteManage"),
);
export const AdminSeatingDashboard = lazy(
  () => import("@/pages/admin/seating/SeatingDashboard"),
);
export const AdminSeatingQrCodes = lazy(
  () => import("@/pages/admin/seating/SeatingQrCodes"),
);
