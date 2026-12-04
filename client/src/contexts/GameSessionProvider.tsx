import {
  useGameRoomSocket,
  type GameSocketState,
} from "@/services/users/game.service";
import { createContext, useContext, useRef } from "react";
import {
  Navigate,
  Outlet,
  useLocation,
  useNavigate,
  useParams,
} from "react-router";

interface GameSessionContextType extends GameSocketState {
  code: string;
}

const GameSessionContext = createContext<GameSessionContextType | null>(null);

export const GameSessionProvider = () => {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const hasNavigatedFinishedRef = useRef(false);

  const normalizedCode = code?.trim().toUpperCase() ?? "";

  const socketState = useGameRoomSocket(normalizedCode || undefined, {
    onQuestion: (payload) => {
      hasNavigatedFinishedRef.current = false;
      const target = `/game/${payload.code}`;
      if (location.pathname !== target) {
        void navigate(target, { replace: true });
      }
    },
    onScoreboard: (payload) => {
      const target = `/score/${payload.code}`;
      if (location.pathname !== target) {
        void navigate(target, { replace: true });
      }
    },
    onFinished: (roomCode) => {
      const target = `/result/${roomCode}`;
      const isViewingFinalScoreboard =
        location.pathname === `/score/${roomCode}` &&
        hasNavigatedFinishedRef.current;
      hasNavigatedFinishedRef.current = true;
      if (!isViewingFinalScoreboard && location.pathname !== target) {
        void navigate(target, { replace: true });
      }
    },
  });

  if (!normalizedCode) {
    return <Navigate to="/" replace />;
  }

  return (
    <GameSessionContext.Provider
      value={{
        code: normalizedCode,
        ...socketState,
      }}
    >
      <Outlet />
    </GameSessionContext.Provider>
  );
};

export const useGameSession = () => {
  const ctx = useContext(GameSessionContext);
  if (!ctx) {
    throw new Error("useGameSession must be used within GameSessionProvider");
  }
  return ctx;
};
