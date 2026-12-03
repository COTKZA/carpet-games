import AdminContainer from "@/layouts/admin/AdminContainer";
import AdminDashboard from "@/pages/admin/Dashboard";
import AdminEmployees from "@/pages/admin/Employees";
import AdminQuizzes from "@/pages/admin/Quizzes";
import AdminReports from "@/pages/admin/Reports";
import AdminRooms from "@/pages/admin/Rooms";

import Login from "@/pages/auth/Login";

import Game from "@/pages/users/Game";
import Home from "@/pages/users/Home";
import LobbyPlay from "@/pages/users/LobbyPlay";
import Result from "@/pages/users/Result";
import Score from "@/pages/users/Scorename";

import { createBrowserRouter } from "react-router";
import ProtectedRoute from "./ProtectedRoute";
import GuestGuard from "./GuestGuard";
import NotFound from "@/pages/NotFound";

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
        path: "/lobby",
        Component: LobbyPlay,
      },
      {
        path: "/game",
        Component: Game,
      },
      {
        path: "/score",
        Component: Score,
      },
      {
        path: "/result",
        Component: Result,
      },
    ],
  },
]);

export default router;
