import { GameSessionProvider } from "@/contexts/GameSessionProvider";
import AdminContainer from "@/layouts/admin/AdminContainer";
import AdminDashboard from "@/pages/admin/Dashboard";
import AdminEmployees from "@/pages/admin/Employees";
import AdminQuizzes from "@/pages/admin/Quizzes";
import AdminReports from "@/pages/admin/Reports";
import AdminRooms from "@/pages/admin/Rooms";
import Login from "@/pages/auth/Login";
import NotFound from "@/pages/NotFound";
import Game from "@/pages/users/Game";
import Home from "@/pages/users/Home";
import LobbyPlay from "@/pages/users/LobbyPlay";
import Result from "@/pages/users/Result";
import Score from "@/pages/users/Scorename";
import { createBrowserRouter, Navigate } from "react-router";
import GuestGuard from "./GuestGuard";
import ProtectedRoute from "./ProtectedRoute";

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

  // Routes Admin
  {
    element: <ProtectedRoute requiredRole="admin" />,
    children: [
      {
        path: "/admin",
        Component: AdminContainer,
        children: [
          {
            index: true,
            Component: AdminDashboard,
          },
          {
            path: "rooms",
            Component: AdminRooms,
          },
          {
            path: "quizzes",
            Component: AdminQuizzes,
          },
          {
            path: "employees",
            Component: AdminEmployees,
          },
          {
            path: "reports",
            Component: AdminReports,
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
