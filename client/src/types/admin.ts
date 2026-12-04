export type RoomStatus = "open" | "playing" | "upcoming" | "finished";
export type RoomIcon = "sparkles" | "shield" | "zap" | "palette";
export type RoomCoverTheme = "navy" | "teal" | "amber" | "rose";

export interface AdminRoom {
  id: number;
  code: string;
  title: string;
  description: string;
  quizSetId: number;
  quizSet: string;
  players: number;
  maxPlayers: number | null;
  rounds: number;
  timePerQuestion: number;
  status: RoomStatus;
  isLocked: boolean;
  coverTheme: string;
  icon: RoomIcon;
  createdAt: string;
}

export interface CreateAdminRoomPayload {
  title: string;
  description?: string;
  quizSetId: number;
  maxPlayers: number | null;
  timePerQuestion: number;
  status: "open" | "upcoming";
  coverTheme?: RoomCoverTheme;
  icon?: RoomIcon;
}

export interface QuizQuestion {
  id: number;
  text: string;
  imageUrl?: string | null;
  choices: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  timeLimitSec: number;
  basePoints?: number;
  orderNo?: number;
}

export interface QuizSet {
  id: number;
  title: string;
  category: string;
  description?: string | null;
  defaultTimeSec: number;
  avgTimeSec: number;
  timesPlayed: number;
  updatedAt: string;
  questions: QuizQuestion[];
}

export interface CreateQuizSetPayload {
  title: string;
  category: string;
  description?: string;
  defaultTimeSec: number;
}

export interface CreateQuestionPayload {
  text: string;
  imageUrl?: string;
  choices: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  timeLimitSec: number;
  basePoints?: number;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  total_page: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationMeta;
}

export interface EmployeeRecord {
  id: number;
  employeeId: string;
  fullName: string;
  department: string;
  gamesPlayed: number;
  totalScore: number;
  avgAccuracy: number;
  role: "admin" | "user";
}

export interface DepartmentScore {
  id: number;
  name: string;
  members: number;
  activeMembers: number;
  avgScore: number;
  rate: number;
}

export interface AdminDashboardSummary {
  totalEmployees: number;
  onlineNow: number;
  totalRooms: number;
  openRoomsCount: number;
  quizSetsCount: number;
  avgAccuracy: number;
  totalDepartments: number;
  participatingDepartmentsCount: number;
  recentRooms: AdminRoom[];
  topEmployees: EmployeeRecord[];
}

export interface AdminOutletContext {
  rooms: AdminRoom[];
  quizSets: QuizSet[];
  isRoomsLoading: boolean;
  isQuizzesLoading: boolean;
  searchQuery: string;
  openRoomsCount: number;
  openCreateModal: (presetQuizSetId?: number) => void;
  toggleRoomOpenStatus: (room: AdminRoom) => void;
  deleteRoom: (roomId: number) => void;
  isTogglingRoom: boolean;
  isDeletingRoom: boolean;
}
