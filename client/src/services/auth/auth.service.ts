import { api } from "@/lib/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export interface AuthUser {
  id: number;
  employee_id: string;
  name: string;
  department: string;
  role: "user" | "admin";
}

export interface AuthMeResponse {
  data: AuthUser | null;
}

export interface LoginCredentials {
  employee_id: string;
}

export const AUTH_ME_KEY = ["auth", "me"] as const;

export const loginAuth = async (credentials: LoginCredentials) => {
  await api.post("/auth/login", credentials, {
    withCredentials: true,
  });
};

export const meAuth = async (): Promise<AuthUser | null> => {
  try {
    const res = await api.get<AuthMeResponse>("/auth/me", {
      withCredentials: true,
    });
    return res.data?.data ?? null;
  } catch {
    return null;
  }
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

export const useAuthMeQuery = () => {
  return useQuery({
    queryKey: AUTH_ME_KEY,
    queryFn: meAuth,
    retry: false,
    refetchOnWindowFocus: false,
    staleTime: 60_000,
  });
};

export const useLoginAuthMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: loginAuth,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: AUTH_ME_KEY });
      await queryClient.fetchQuery({
        queryKey: AUTH_ME_KEY,
        queryFn: meAuth,
      });
    },
  });
};

export const useLogoutAuthMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logoutAuth,
    onSuccess: () => {
      queryClient.setQueryData(AUTH_ME_KEY, null);
      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] !== "auth",
      });
    },
  });
};
