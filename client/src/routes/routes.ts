import Login from "@/pages/auth/Login";
import { createBrowserRouter } from "react-router";

const router = createBrowserRouter([

  // AUth Login
  {
    children: [
      {
        path: "/login",
        Component: Login,
      },
    ],
  },
]);

export default router;
