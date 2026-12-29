import { getGameSocket } from "@/lib/socket";
import { ADMIN_DASHBOARD_KEY } from "@/services/admin/dashboard.service";
import { ADMIN_ROOMS_KEY } from "@/services/admin/rooms.service";
import { USER_ROOMS_KEY } from "@/services/users/rooms.service";
import type {
  AnswerAckPayload,
  AnswersCountPayload,
  AnswerSpeechStatus,
  GameFinishedPayload,
  GameFinishedResultPayload,
  GameSessionPhase,
  LiveQuestionPayload,
  LobbySocketPayload,
  MyRankPayload,
  QuestionEndedPayload,
  ScoreboardPayload,
} from "@/types/users";
import { toastError } from "@/utils/toast";
import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";

export function useRoomsRealtimeSync() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const socket = getGameSocket();
    let debounceTimer: number | null = null;

    const handleConnect = () => {
      socket.emit("rooms:subscribe");
    };
    const handleRoomsUpdated = () => {
      if (debounceTimer !== null) {
        window.clearTimeout(debounceTimer);
      }
      const jitterMs = 300 + Math.floor(Math.random() * 1200);
      debounceTimer = window.setTimeout(() => {
        debounceTimer = null;
        void queryClient.invalidateQueries({ queryKey: USER_ROOMS_KEY });
        void queryClient.invalidateQueries({ queryKey: ADMIN_ROOMS_KEY });
        void queryClient.invalidateQueries({ queryKey: ADMIN_DASHBOARD_KEY });
      }, jitterMs);
    };

    socket.on("connect", handleConnect);
    socket.on("rooms:updated", handleRoomsUpdated);

    if (socket.connected) {
      socket.emit("rooms:subscribe");
    } else {
      socket.connect();
    }

    return () => {
      if (debounceTimer !== null) {
        window.clearTimeout(debounceTimer);
      }
      socket.off("connect", handleConnect);
      socket.off("rooms:updated", handleRoomsUpdated);
      if (socket.connected) {
        socket.emit("rooms:unsubscribe");
      }
    };
  }, [queryClient]);
}

export interface GameSocketState {
  isConnected: boolean;
  phase: GameSessionPhase;
  lobby: LobbySocketPayload | null;
  activeQuestion: LiveQuestionPayload | null;
  timeLeft: number;
  answersCount: number;
  myAnswer: AnswerAckPayload | null;
  pendingChoiceId: number | null;
  questionEnded: QuestionEndedPayload | null;
  scoreboard: ScoreboardPayload | null;
  myRank: MyRankPayload | null;
  scoreboardTimeLeft: number | null;
  isAdvancing: boolean;
  isEndingGame: boolean;
  finishedResult: GameFinishedResultPayload | null;
  lastError: string | null;
  leaveRoom: () => void;
  toggleLock: () => void;
  startGame: () => void;
  submitAnswer: (questionId: number, choiceId: number) => void;
  skipQuestion: () => void;
  reportAnswerSpeech: (questionId: number, status: AnswerSpeechStatus) => void;
  showScoreboard: () => void;
  nextQuestion: () => void;
  endGame: () => void;
}

export function useGameRoomSocket(
  code: string | undefined,
  callbacks?: {
    onQuestion?: (payload: LiveQuestionPayload) => void;
    onScoreboard?: (payload: ScoreboardPayload) => void;
    onFinished?: (code: string) => void;
  },
): GameSocketState {
  const normalizedCode = code?.trim().toUpperCase();
  const callbacksRef = useRef(callbacks);
  useEffect(() => {
    callbacksRef.current = callbacks;
  });

  const [isConnected, setIsConnected] = useState(false);
  const [phase, setPhase] = useState<GameSessionPhase>("connecting");
  const [lobby, setLobby] = useState<LobbySocketPayload | null>(null);
  const [activeQuestion, setActiveQuestion] =
    useState<LiveQuestionPayload | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [answersCount, setAnswersCount] = useState(0);
  const [myAnswer, setMyAnswer] = useState<AnswerAckPayload | null>(null);
  const [pendingChoiceId, setPendingChoiceId] = useState<number | null>(null);
  const [questionEnded, setQuestionEnded] =
    useState<QuestionEndedPayload | null>(null);
  const [scoreboard, setScoreboard] = useState<ScoreboardPayload | null>(null);
  const [myRank, setMyRank] = useState<MyRankPayload | null>(null);
  const [scoreboardTimeLeft, setScoreboardTimeLeft] = useState<number | null>(
    null,
  );
  const [isAdvancing, setIsAdvancing] = useState(false);
  const [isEndingGame, setIsEndingGame] = useState(false);
  const [finishedResult, setFinishedResult] =
    useState<GameFinishedResultPayload | null>(null);
  const [lastError, setLastError] = useState<string | null>(null);

  const clockOffsetRef = useRef(0);
  const questionReceivedAtRef = useRef<number | null>(null);
  const scoreboardReceivedAtRef = useRef<number | null>(null);

  useEffect(() => {
    if (!normalizedCode) return;

    const socket = getGameSocket();

    const joinRoom = () => {
      setIsConnected(true);
      setLastError(null);
      socket.emit("room:join", { code: normalizedCode });
    };

    const handleDisconnect = () => {
      setIsConnected(false);
      setIsEndingGame(false);
    };

    const handleLobbyUpdated = (payload: LobbySocketPayload) => {
      setLobby(payload);
      setPhase((prev) => {
        if (payload.room.status === "finished") return "finished";
        if (
          payload.room.status === "open" ||
          payload.room.status === "upcoming"
        )
          return "lobby";
        return prev === "connecting" ? "lobby" : prev;
      });
    };

    const handleQuestion = (payload: LiveQuestionPayload) => {
      setActiveQuestion(payload);
      setAnswersCount(payload.answersCount);
      setMyAnswer(null);
      setPendingChoiceId(null);
      setQuestionEnded(null);
      setScoreboardTimeLeft(null);
      setIsAdvancing(false);
      setFinishedResult(null);
      setPhase("question");

      const nowMs = Date.now();
      questionReceivedAtRef.current = nowMs;

      if (payload.serverNow) {
        const serverNowMs = new Date(payload.serverNow).getTime();
        clockOffsetRef.current = Number.isFinite(serverNowMs)
          ? nowMs - serverNowMs
          : 0;
      } else {
        clockOffsetRef.current = 0;
      }

      const startedMs = new Date(payload.questionStartedAt).getTime();
      const adjustedNowMs = payload.serverNow
        ? nowMs - clockOffsetRef.current
        : nowMs;
      const elapsedSec = Number.isFinite(startedMs)
        ? Math.max(0, (adjustedNowMs - startedMs) / 1000)
        : 0;

      setTimeLeft(
        Math.max(0, Math.ceil(payload.question.timeLimitSec - elapsedSec)),
      );
      callbacksRef.current?.onQuestion?.(payload);
    };

    const handleAnswerAck = (payload: AnswerAckPayload) => {
      setMyAnswer(payload);
      setPendingChoiceId(null);
    };

    const handleAnswersCount = (payload: AnswersCountPayload) => {
      setAnswersCount(payload.answersCount);
    };

    const handleQuestionEnded = (payload: QuestionEndedPayload) => {
      setQuestionEnded(payload);
      setPendingChoiceId(null);
      setTimeLeft(0);
      setPhase("reveal");
    };

    const handleScoreboard = (payload: ScoreboardPayload) => {
      setScoreboard(payload);
      setPendingChoiceId(null);
      setTimeLeft(0);
      setIsAdvancing(false);
      setPhase("scoreboard");

      const nowMs = Date.now();
      scoreboardReceivedAtRef.current = nowMs;

      if (payload.serverNow) {
        const serverNowMs = new Date(payload.serverNow).getTime();
        clockOffsetRef.current = Number.isFinite(serverNowMs)
          ? nowMs - serverNowMs
          : 0;
      } else {
        clockOffsetRef.current = 0;
      }

      if (payload.autoAdvanceAt) {
        const targetMs = new Date(payload.autoAdvanceAt).getTime();
        const adjustedNowMs = payload.serverNow
          ? nowMs - clockOffsetRef.current
          : nowMs;
        if (Number.isFinite(targetMs)) {
          setScoreboardTimeLeft(
            Math.max(0, Math.ceil((targetMs - adjustedNowMs) / 1000)),
          );
        } else {
          setScoreboardTimeLeft(payload.countdownSec ?? 3);
        }
      } else {
        setScoreboardTimeLeft(null);
      }

      callbacksRef.current?.onScoreboard?.(payload);
    };

    const handleFinished = (payload: GameFinishedPayload) => {
      if (payload.result) {
        setFinishedResult(payload.result);
      }
      if (payload.scoreboard) {
        setScoreboard(payload.scoreboard);
      }
      setIsEndingGame(false);
      setScoreboardTimeLeft(null);
      setIsAdvancing(false);
      setPhase("finished");
      callbacksRef.current?.onFinished?.(payload.code);
    };

    const handleRoomError = (payload: { message: string }) => {
      setPendingChoiceId(null);
      setIsAdvancing(false);
      setIsEndingGame(false);
      setLastError(payload.message);
      toastError(payload.message);
    };

    socket.on("connect", joinRoom);
    socket.on("disconnect", handleDisconnect);
    socket.on("lobby:updated", handleLobbyUpdated);
    socket.on("game:question", handleQuestion);
    socket.on("game:answer_ack", handleAnswerAck);
    socket.on("game:answers_count", handleAnswersCount);
    socket.on("game:question_ended", handleQuestionEnded);
    socket.on("game:scoreboard", handleScoreboard);
    socket.on("game:my_rank", setMyRank);
    socket.on("game:finished", handleFinished);
    socket.on("room:error", handleRoomError);

    if (socket.connected) {
      joinRoom();
    } else {
      socket.connect();
    }

    return () => {
      socket.off("connect", joinRoom);
      socket.off("disconnect", handleDisconnect);
      socket.off("lobby:updated", handleLobbyUpdated);
      socket.off("game:question", handleQuestion);
      socket.off("game:answer_ack", handleAnswerAck);
      socket.off("game:answers_count", handleAnswersCount);
      socket.off("game:question_ended", handleQuestionEnded);
      socket.off("game:scoreboard", handleScoreboard);
      socket.off("game:my_rank", setMyRank);
      socket.off("game:finished", handleFinished);
      socket.off("room:error", handleRoomError);
    };
  }, [normalizedCode]);

  useEffect(() => {
    if (phase !== "question" || !activeQuestion) return;

    const startedMs = new Date(activeQuestion.questionStartedAt).getTime();
    const limitSec = activeQuestion.question.timeLimitSec;
    const hasServerSync = Boolean(activeQuestion.serverNow);
    const fallbackAnchorMs = questionReceivedAtRef.current ?? Date.now();

    const updateTimer = () => {
      const nowMs = Date.now();
      const adjustedNowMs = hasServerSync
        ? nowMs - clockOffsetRef.current
        : nowMs;
      const elapsedSec = Number.isFinite(startedMs)
        ? Math.max(0, (adjustedNowMs - startedMs) / 1000)
        : Math.max(0, (nowMs - fallbackAnchorMs) / 1000);
      const remaining = Math.max(0, Math.ceil(limitSec - elapsedSec));
      setTimeLeft(remaining);
    };

    updateTimer();
    const interval = window.setInterval(updateTimer, 250);
    return () => window.clearInterval(interval);
  }, [phase, activeQuestion]);

  useEffect(() => {
    if (phase !== "scoreboard" || !scoreboard?.autoAdvanceAt) return;

    const targetMs = new Date(scoreboard.autoAdvanceAt).getTime();
    const fallbackCountdownSec = scoreboard.countdownSec ?? 3;
    const hasServerSync = Boolean(scoreboard.serverNow);
    const fallbackAnchorMs = scoreboardReceivedAtRef.current ?? Date.now();

    const updateCountdown = () => {
      const nowMs = Date.now();
      const adjustedNowMs = hasServerSync
        ? nowMs - clockOffsetRef.current
        : nowMs;
      const remaining = Number.isFinite(targetMs)
        ? Math.max(0, Math.ceil((targetMs - adjustedNowMs) / 1000))
        : Math.max(
            0,
            Math.ceil(fallbackCountdownSec - (nowMs - fallbackAnchorMs) / 1000),
          );
      setScoreboardTimeLeft(remaining);
    };

    updateCountdown();
    const interval = window.setInterval(updateCountdown, 100);
    return () => window.clearInterval(interval);
  }, [phase, scoreboard]);

  const leaveRoom = useCallback(() => {
    if (!normalizedCode) return;
    const socket = getGameSocket();
    if (socket.connected) {
      socket.emit("room:leave", { code: normalizedCode });
    }
  }, [normalizedCode]);

  const toggleLock = useCallback(() => {
    if (!normalizedCode) return;
    const socket = getGameSocket();
    socket.emit("room:toggle_lock", { code: normalizedCode });
  }, [normalizedCode]);

  const startGame = useCallback(() => {
    if (!normalizedCode) return;
    const socket = getGameSocket();
    socket.emit("game:start", { code: normalizedCode });
  }, [normalizedCode]);

  const submitAnswer = useCallback(
    (questionId: number, choiceId: number) => {
      if (!normalizedCode) return;
      setPendingChoiceId(choiceId);
      const socket = getGameSocket();
      socket.emit("game:submit_answer", {
        code: normalizedCode,
        questionId,
        choiceId,
      });
    },
    [normalizedCode],
  );

  const skipQuestion = useCallback(() => {
    if (!normalizedCode) return;
    const socket = getGameSocket();
    socket.emit("game:skip_question", { code: normalizedCode });
  }, [normalizedCode]);

  const reportAnswerSpeech = useCallback(
    (questionId: number, status: AnswerSpeechStatus) => {
      if (!normalizedCode) return;
      const socket = getGameSocket();
      if (!socket.connected) return;
      socket.emit("game:answer_speech", {
        code: normalizedCode,
        questionId,
        status,
      });
    },
    [normalizedCode],
  );

  const showScoreboard = useCallback(() => {
    if (!normalizedCode) return;
    const socket = getGameSocket();
    socket.emit("game:show_scoreboard", { code: normalizedCode });
  }, [normalizedCode]);

  const nextQuestion = useCallback(() => {
    if (!normalizedCode || isAdvancing) return;
    setIsAdvancing(true);
    const socket = getGameSocket();
    socket.emit("game:next_question", { code: normalizedCode });
  }, [normalizedCode, isAdvancing]);

  const endGame = useCallback(() => {
    const socket = getGameSocket();
    if (!normalizedCode || !socket.connected) return;
    setIsEndingGame(true);
    socket.emit("game:end", { code: normalizedCode });
  }, [normalizedCode]);

  return {
    isConnected,
    phase,
    lobby,
    activeQuestion,
    timeLeft,
    answersCount,
    myAnswer,
    pendingChoiceId,
    questionEnded,
    scoreboard,
    myRank,
    scoreboardTimeLeft,
    isAdvancing,
    isEndingGame,
    finishedResult,
    lastError,
    leaveRoom,
    toggleLock,
    startGame,
    submitAnswer,
    skipQuestion,
    reportAnswerSpeech,
    showScoreboard,
    nextQuestion,
    endGame,
  };
}
