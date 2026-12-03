export type RoomStatus = "open" | "playing" | "upcoming" | "finished";

export interface AdminRoom {
  id: string;
  code: string;
  title: string;
  quizSet: string;
  players: number;
  maxPlayers: number | null;
  rounds: number;
  timePerQuestion: number;
  status: RoomStatus;
  createdAt: string;
}

export interface QuizQuestion {
  id: string;
  text: string;
  choices: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  timeLimitSec: number;
}

export interface QuizSet {
  id: string;
  title: string;
  category: string;
  avgTimeSec: number;
  timesPlayed: number;
  updatedAt: string;
  questions: QuizQuestion[];
}

export interface EmployeeRecord {
  id: string;
  employeeId: string;
  fullName: string;
  department: string;
  position: string;
  gamesPlayed: number;
  totalScore: number;
  avgAccuracy: number;
  role: "admin" | "employee";
}

export interface WeeklyActivityPoint {
  label: string;
  participants: number;
  accuracy: number;
}

export interface DepartmentScore {
  name: string;
  members: number;
  avgScore: number;
  rate: number;
}

export interface AdminOutletContext {
  rooms: AdminRoom[];
  quizSets: QuizSet[];
  searchQuery: string;
  openRoomsCount: number;
  openCreateModal: (presetQuizTitle?: string) => void;
  toggleRoomOpenStatus: (roomId: string) => void;
  deleteRoom: (roomId: string) => void;
  addQuizSet: (quizSet: QuizSet) => void;
  addQuestionToQuiz: (quizId: string, question: QuizQuestion) => void;
  deleteQuestionFromQuiz: (quizId: string, questionId: string) => void;
}
