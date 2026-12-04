import { api } from "@/lib/api";

interface LoginCredentials {
  employee_id: string;
}

export const loginAuth = async (credentials: LoginCredentials) => {
  await api.post("/auth/login", credentials, {
    withCredentials: true,
  });
};

export const meAuth = async () => {
  const res = await api.get("/auth/me", {
    withCredentials: true,
  });

  return res.data;
};

export const logoutAuth = async () => {
  await api.post(
    "/auth/logout",
    {},
    {
      withCredentials: true,
    },
  );
};
