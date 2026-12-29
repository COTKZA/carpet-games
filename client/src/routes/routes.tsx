import { GameSessionProvider } from "@/contexts/GameSessionProvider";
import Login from "@/pages/auth/Login";
import NotFound from "@/pages/NotFound";
import CheckIn from "@/pages/users/CheckIn";
import Game from "@/pages/users/Game";
import Home from "@/pages/users/Home";
import JoinRoom from "@/pages/users/JoinRoom";
import LobbyPlay from "@/pages/users/LobbyPlay";
import MySeating from "@/pages/users/MySeating";
import PerformanceVote from "@/pages/users/PerformanceVote";
import Result from "@/pages/users/Result";
import Score from "@/pages/users/Scorename";
import Vote from "@/pages/users/Vote";
import { Suspense, type ReactNode } from "react";
import { createBrowserRouter, Navigate } from "react-router";
import {
  AdminContainer,
  AdminDashboard,
  AdminEmployees,
  AdminPerformanceVoteManage,
  AdminPerformanceVoteResults,
  AdminQuizzes,
  AdminReports,
  AdminRooms,
  AdminSeatingDashboard,
  AdminSeatingQrCodes,
  AdminVoteManage,
  AdminVoteResults,
  LuckyDirectoryView,
  LuckyDrawLayout,
  LuckyResultsView,
  LuckySetupView,
  LuckyStageView,
} from "./adminLazyPages";
import GuestGuard from "./GuestGuard";
import ProtectedRoute from "./ProtectedRoute";

const routeFallback = (
  <div className="flex min-h-screen items-center justify-center bg-[#f4f6fb]">
    <div className="h-9 w-9 animate-spin rounded-full border-4 border-[#323b55] border-t-transparent" />
  </div>
);

const withSuspense = (node: ReactNode) => (
  <Suspense fallback={routeFallback}>{node}</Suspense>
);

const router = createBrowserRouter([
  {
    path: "*",
    Component: NotFound,
  },

  // Routes Auth
  {
    element: <GuestGuard />,
    children: [{ path: "/login", Component: Login }],
  },

  // โหวตการแสดง เข้าจาก QR Code ได้โดยไม่ต้อง login
  { path: "/performance-vote", Component: PerformanceVote },

  // Routes Admin (lazy-loaded chunks separate from player bundle)
  {
    element: <ProtectedRoute requiredRole="admin" />,
    children: [
      {
        path: "/admin",
        element: withSuspense(<AdminContainer />),
        children: [
          {
            index: true,
            element: withSuspense(<AdminDashboard />),
          },
          {
            path: "rooms",
            element: withSuspense(<AdminRooms />),
          },
          {
            path: "quizzes",
            element: withSuspense(<AdminQuizzes />),
          },
          {
            path: "employees",
            element: withSuspense(<AdminEmployees />),
          },
          {
            path: "reports",
            element: withSuspense(<AdminReports />),
          },
          {
            path: "lucky-draw",
            element: withSuspense(<LuckyDrawLayout />),
            children: [
              {
                index: true,
                element: <Navigate to="stage" replace />,
              },
              {
                path: "welcome",
                element: <Navigate to="/admin/lucky-draw/stage" replace />,
              },
              {
                path: "stage",
                element: withSuspense(<LuckyStageView />),
              },
              {
                path: "directory",
                element: withSuspense(<LuckyDirectoryView />),
              },
              {
                path: "setup",
                element: withSuspense(<LuckySetupView />),
              },
              {
                path: "results",
                element: withSuspense(<LuckyResultsView />),
              },
            ],
          },
          {
            path: "vote",
            children: [
              {
                index: true,
                element: <Navigate to="results" replace />,
              },
              {
                path: "results",
                element: withSuspense(<AdminVoteResults />),
              },
              {
                path: "manage",
                element: withSuspense(<AdminVoteManage />),
              },
            ],
          },
          {
            path: "performance-vote",
            children: [
              {
                index: true,
                element: <Navigate to="results" replace />,
              },
              {
                path: "results",
                element: withSuspense(<AdminPerformanceVoteResults />),
              },
              {
                path: "manage",
                element: withSuspense(<AdminPerformanceVoteManage />),
              },
            ],
          },
          {
            path: "seating",
            children: [
              {
                index: true,
                element: withSuspense(<AdminSeatingDashboard />),
              },
              {
                path: "qr-codes",
                element: withSuspense(<AdminSeatingQrCodes />),
              },
            ],
          },
        ],
      },
    ],
  },

  // Routes User
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: "/",
        Component: Home,
      },
      {
        path: "/vote",
        Component: Vote,
      },
      {
        path: "/seating",
        Component: MySeating,
      },
      {
        path: "/checkin/:tableCode",
        Component: CheckIn,
      },
      {
        path: "/join/:code",
        Component: JoinRoom,
      },
      {
        element: <GameSessionProvider />,
        children: [
          {
            path: "/lobby/:code",
            Component: LobbyPlay,
          },
          {
            path: "/game/:code",
            Component: Game,
          },
          {
            path: "/score/:code",
            Component: Score,
          },
          {
            path: "/result/:code",
            Component: Result,
          },
        ],
      },
      // Legacy route fallbacks
      { path: "/lobby", element: <Navigate to="/" replace /> },
      { path: "/game", element: <Navigate to="/" replace /> },
      { path: "/score", element: <Navigate to="/" replace /> },
      { path: "/result", element: <Navigate to="/" replace /> },
    ],
  },
]);

export default router;
