import AdminDashboard from "@/pages/admin/Dashboard";
import Login from "@/pages/auth/Login";
import Game from "@/pages/users/Game";
import Home from "@/pages/users/Home";
import LobbyPlay from "@/pages/users/LobbyPlay";
import Result from "@/pages/users/Result";
import Score from "@/pages/users/Scorename";
import { createBrowserRouter } from "react-router";

const router = createBrowserRouter([
  {
    path: "/",
    Component: Home,
  },
  {
    path: "/admin",
    Component: AdminDashboard,
  },
  {
    path: "/login",
    Component: Login,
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
]);

export default router;
