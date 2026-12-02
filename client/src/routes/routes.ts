import Login from "@/pages/auth/Login";
import GamePlay from "@/pages/users/GamePlay";
import Home from "@/pages/users/Home";
import { createBrowserRouter } from "react-router";

const router = createBrowserRouter([
  {
    path: "/",
    Component: Home,
  },
  {
    path: "/game",
    Component: GamePlay,
  },
  {
    path: "/login",
    Component: Login,
  },
]);

export default router;
