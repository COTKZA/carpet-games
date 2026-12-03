import { loginAuth, logoutAuth, meAuth } from "@/services/auth/auth.service";
import {
  createContext,
  useEffect,
  useContext,
  useState,
  type ReactNode,
  useCallback,
} from "react";

interface User {
  id: number;
  employee_id: string;
  name: string;
  department: string;
  role: "user" | "admin";
}

interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  isAuthLoading: boolean;
  error: string | null;
}

interface LoginCredentials {
  employee_id: string;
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
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAuthLoading, setisAuthLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const checkAuth = useCallback(async (): Promise<boolean> => {
    setisAuthLoading(true);
    try {
      const res = await meAuth();
      if (res.data) {
        setIsAuthenticated(true);
        setUser(res.data);
        setisAuthLoading(false);
        setError(null);
        return true;
      }
    } catch (error: any) {
      setIsAuthenticated(false);
      setUser(null);
      setisAuthLoading(false);
      setError(null);
    }
    return false;
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = async (credentials: LoginCredentials): Promise<void> => {
    setisAuthLoading(true);
    try {
      await loginAuth(credentials);
      await checkAuth();
    } catch (error: any) {
      setisAuthLoading(false);
      setError(error.response?.data?.error);
      throw error;
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await logoutAuth();
      setIsAuthenticated(false);
      setUser(null);
      setisAuthLoading(false);
      setError(null);
    } catch (error: any) {
      setisAuthLoading(false);
      setError(error.response?.data.error);
    }
  };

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
