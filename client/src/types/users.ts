import type { RoomIcon, RoomStatus } from "./admin";

export interface UserGameRoom {
  id: number;
  code: string;
  title: string;
  description: string;
  quizSet: string;
  players: number;
  maxPlayers: number | null;
  rounds: number;
  timePerQuestion: number;
  estimatedMinutes: number;
  status: RoomStatus;
  isLocked: boolean;
  coverTheme: string;
  icon: RoomIcon;
  createdAt: string;
}

export interface LobbyPlayer {
  id: number;
  userId: number;
  employeeId: string;
  name: string;
  department: string;
  role: "admin" | "user";
  isConnected: boolean;
  isCurrentUser?: boolean;
}

export interface RoomDetailResponse {
  id: number;
  code: string;
  title: string;
  description: string;
  quizSet: string;
  rounds: number;
  timePerQuestion: number;
  estimatedMinutes: number;
  maxPlayers: number | null;
  status: RoomStatus;
  isLocked: boolean;
  currentQuestionIndex: number;
  playerCount: number;
  players: LobbyPlayer[];
}

export interface LobbySocketPayload {
  room: {
    id: number;
    code: string;
    title: string;
    quizSet: string;
    rounds: number;
    timePerQuestion: number;
    estimatedMinutes: number;
    maxPlayers: number | null;
    status: RoomStatus;
    isLocked: boolean;
    currentQuestionIndex: number;
  };
  playerCount: number;
  players: LobbyPlayer[];
}

export interface LobbyPlayersPage {
  /** เรียงจากเข้าห้องล่าสุด */
  players: LobbyPlayer[];
  nextBeforeId: number | null;
}

export interface LiveQuestionChoice {
  id: number;
  choiceIndex: number;
  text: string;
}

export interface LiveQuestionPayload {
  code: string;
  roomTitle: string;
  questionIndex: number;
  questionNumber: number;
  totalQuestions: number;
  question: {
    id: number;
    text: string;
    imageUrl: string | null;
    timeLimitSec: number;
    choices: LiveQuestionChoice[];
  };
  questionStartedAt: string;
  serverNow?: string;
  answersCount: number;
  totalPlayers: number;
}

export interface AnswerAckPayload {
  questionId: number;
  choiceId: number;
}

export interface AnswersCountPayload {
  questionId: number;
  answersCount: number;
  totalPlayers: number;
}

export interface QuestionCorrectPlayer {
  userId: number;
  name: string;
  department: string;
  pointsEarned: number;
  responseTimeMs: number;
  streak: number;
}

export interface QuestionPlayerResult {
  userId: number;
  choiceId: number | null;
  isCorrect: boolean;
  pointsEarned: number;
  responseTimeMs: number | null;
  streak: number;
}

export interface LeaderboardEntry {
  id: number;
  userId: number;
  rank: number;
  name: string;
  department: string;
  score: number;
  correctCount: number;
  answeredCount: number;
  streak: number;
  climbed: boolean;
  isCurrentUser?: boolean;
}

export type AnswerSpeechStatus = "started" | "ended";

export interface QuestionEndedPayload {
  code: string;
  roomTitle: string;
  questionId: number;
  questionNumber: number;
  totalQuestions: number;
  correctChoiceId: number | null;
  choiceStats: { choiceId: number; count: number }[];
  correctCount?: number;
  correctPlayers: QuestionCorrectPlayer[];
  playerResults: QuestionPlayerResult[];
  totalPlayers: number;
  leaderboard: LeaderboardEntry[];
  hasNextQuestion: boolean;
}

export interface ScoreboardPayload {
  code: string;
  roomTitle: string;
  questionNumber: number;
  totalQuestions: number;
  totalPlayers: number;
  /** เฉพาะอันดับต้น ๆ อันดับที่เหลือโหลดผ่าน API */
  leaderboard: LeaderboardEntry[];
  hasNextQuestion: boolean;
  countdownSec?: number;
  autoAdvanceAt?: string;
  serverNow?: string;
}

export interface MyRankPayload {
  code: string;
  questionNumber: number;
  entry: LeaderboardEntry | null;
}

export interface LeaderboardResponse {
  room: {
    id: number;
    code: string;
    title: string;
    status: RoomStatus;
    currentQuestionNumber: number;
    totalQuestions: number;
    hasNextQuestion: boolean;
  };
  totalPlayers: number;
  players: LeaderboardEntry[];
  myEntry: LeaderboardEntry | null;
}

export interface PodiumWinner {
  id: number;
  userId: number;
  rank: number;
  name: string;
  department: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  isCurrentUser: boolean;
}

export interface RoomResultResponse {
  room: {
    id: number;
    code: string;
    title: string;
    status: RoomStatus;
    totalQuestions: number;
    finishedAt: string | null;
  };
  podium: PodiumWinner[];
  totalPlayers: number;
  myResult: PodiumWinner | null;
}

export interface GameFinishedResultPayload {
  room: {
    id: number;
    code: string;
    title: string;
    status: RoomStatus;
    totalQuestions: number;
    finishedAt: string | null;
  };
  podium: PodiumWinner[];
  totalPlayers: number;
}

export interface GameFinishedPayload {
  code: string;
  result?: GameFinishedResultPayload;
  /** อันดับสุดท้าย ส่งมาเฉพาะเมื่อแอดมินจบเกมก่อนครบทุกข้อ */
  scoreboard?: ScoreboardPayload;
}

export type GameSessionPhase =
  "connecting" | "lobby" | "question" | "reveal" | "scoreboard" | "finished";
