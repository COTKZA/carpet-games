import Game from "@/components/layout/users/Game";
import Login from "@/pages/auth/Login";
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
  {
    path: "/login",
    Component: Login,
  },
]);

export default router;
