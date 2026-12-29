import { getApiErrorMessage } from "@/lib/api";
import {
  disconnectGameSocket,
  disconnectPerformanceVoteSocket,
  disconnectSeatingSocket,
  disconnectVoteSocket,
} from "@/lib/socket";
import {
  AUTH_ME_KEY,
  meAuth,
  useAuthMeQuery,
  useLoginAuthMutation,
  useLogoutAuthMutation,
  type AuthUser,
  type LoginCredentials,
} from "@/services/auth/auth.service";
import { useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";

interface AuthState {
  isAuthenticated: boolean;
  user: AuthUser | null;
  isAuthLoading: boolean;
  error: string | null;
}

interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<boolean>;
}

interface Props {
  children: ReactNode;
}

const AuthContext = createContext<AuthContextType | null>(null);

const AuthProvider = ({ children }: Props) => {
  const queryClient = useQueryClient();
  const meQuery = useAuthMeQuery();
  const loginMutation = useLoginAuthMutation();
  const logoutMutation = useLogoutAuthMutation();

  const [error, setError] = useState<string | null>(null);

  const user = meQuery.data ?? null;
  const isAuthenticated = Boolean(user);
  const isAuthLoading =
    meQuery.isPending || loginMutation.isPending || logoutMutation.isPending;

  const checkAuth = useCallback(async (): Promise<boolean> => {
    try {
      const nextUser = await queryClient.fetchQuery({
        queryKey: AUTH_ME_KEY,
        queryFn: meAuth,
        staleTime: 0,
      });
      setError(null);
      return Boolean(nextUser);
    } catch {
      setError(null);
      return false;
    }
  }, [queryClient]);

  const login = useCallback(
    async (credentials: LoginCredentials): Promise<void> => {
      try {
        setError(null);
        disconnectGameSocket();
        disconnectVoteSocket();
        disconnectSeatingSocket();
        disconnectPerformanceVoteSocket();
        await loginMutation.mutateAsync(credentials);
      } catch (err: unknown) {
        setError(getApiErrorMessage(err, "ไม่สามารถเข้าสู่ระบบได้"));
        throw err;
      }
    },
    [loginMutation],
  );

  const logout = useCallback(async (): Promise<void> => {
    try {
      setError(null);
      disconnectGameSocket();
      disconnectVoteSocket();
      disconnectSeatingSocket();
      disconnectPerformanceVoteSocket();
      await logoutMutation.mutateAsync();
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "ไม่สามารถออกจากระบบได้"));
    }
  }, [logoutMutation]);

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        user,
        isAuthLoading,
        error,
        login,
        logout,
        checkAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export default AuthProvider;
