import Game from "@/pages/users/Game";
import Lobby from "@/pages/users/Lobby";
import Login from "@/pages/auth/Login";
import Home from "@/pages/users/Home";
import { createBrowserRouter } from "react-router";

const router = createBrowserRouter([
  // Routes Auth
  {
    path: "/login",
    Component: Login,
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
        Component: Lobby,
      },
      {
        path: "/game",
        Component: Game,
      },
    ],
  },
]);

export default router;
