import Game from "@/components/layout/users/Game";
import Lobby from "@/components/layout/users/Lobby";
import Login from "@/pages/auth/Login";
import Home from "@/pages/users/Home";
import { createBrowserRouter } from "react-router";

const router = createBrowserRouter([

  // AUth Login
  {
    path: "/",
    Component: Home,
  },
  {
    path: "/lobby",
    Component: Lobby,
  },
  {
    path: "/game",
    Component: Game,
  },
  {
    path: "/login",
    Component: Login,
  },
]);

export default router;
