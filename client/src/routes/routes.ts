import AdminDashboard from "@/pages/admin/Dashboard";
import Login from "@/pages/auth/Login";
import Game from "@/pages/users/Game";
import Home from "@/pages/users/Home";
import LobbyPlay from "@/pages/users/LobbyPlay";
import Result from "@/pages/users/Result";
import Score from "@/pages/users/Scorename";
import { createBrowserRouter } from "react-router";

const router = createBrowserRouter([
  // Routes Auth
  {
    path: "/login",
    Component: Login,
  },

  // Routes Admin
  {
    children: [
      {
        path: "/admin",
        Component: AdminDashboard,
      },
    ],
  },

  // Routes User
  {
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
