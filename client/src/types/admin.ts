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

export interface RoomJoinQr {
  code: string;
  title: string;
  joinUrl: string;
  qrDataUrl: string;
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

export type UpdateAdminRoomPayload = Omit<CreateAdminRoomPayload, "status">;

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
  imageFile?: File | null;
  removeImage?: boolean;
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

export type EmployeeSeatingFilter = "all" | "assigned" | "unassigned";

export interface EmployeeRecord {
  id: number;
  employeeId: string;
  fullName: string;
  department: string;
  tableCode: string | null;
  seatNo: number | null;
  isCheckedIn: boolean;
  gamesPlayed: number;
  totalScore: number;
  avgAccuracy: number;
  role: "admin" | "user";
}

export interface DepartmentOption {
  id: number;
  name: string;
}

export interface CreateEmployeePayload {
  employeeId: string;
  fullName: string;
  department?: string;
  role: "user" | "admin";
}

export interface UpdateEmployeePayload {
  employeeId?: string;
  fullName?: string;
  department?: string;
  role?: "user" | "admin";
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
  openRoomsCount: number;
  openCreateModal: (presetQuizSetId?: number) => void;
  toggleRoomOpenStatus: (room: AdminRoom) => void;
  isTogglingRoom: boolean;
}

export type LuckyEligibilityMode =
  | "checked_in"
  | "both"
  | "online"
  | "participants";

export interface LuckyEligibleRoomTag {
  id: number;
  code: string;
  title: string;
  status: string;
}

export interface LuckyEligibleUser {
  id: number;
  employeeId: string;
  fullName: string;
  department: string;
  role: "admin" | "user";
  isOnline: boolean;
  isCheckedIn: boolean;
  tableCode: string | null;
  seatNo: number | null;
  checkedInAt: string | null;
  playedRoomsCount: number;
  playedRooms: LuckyEligibleRoomTag[];
  alreadyWon: boolean;
  wonPrizes: string[];
}

export interface LuckyEligibleSummary {
  totalOnline: number;
  totalParticipants: number;
  totalCheckedIn: number;
  totalAssignedSeats: number;
  totalCombined: number;
  eligibleCount: number;
  confirmedWinnersCount: number;
  departments: string[];
  /** จำนวนคนเช็คอินที่ถูกตัดออกจากตู้ แยกตามสาเหตุ (นับคนละหนึ่งสาเหตุ) */
  removedDisqualified: number;
  removedPreviousWinners: number;
  removedOtherDepartments: number;
}

export interface LuckyEligibleResponse {
  data: LuckyEligibleUser[];
  summary: LuckyEligibleSummary;
}

export interface LuckySelectableUser {
  id: number;
  employeeId: string;
  fullName: string;
  department: string;
  role: "admin" | "user";
  isOnline: boolean;
  alreadyWon: boolean;
  wonPrizes: string[];
}

export interface LuckySelectableUsersResponse {
  data: LuckySelectableUser[];
  departments: string[];
}

export interface LuckyPrize {
  id: number;
  name: string;
  description: string;
  quantity: number;
  awardedCount: number;
  remainingCount: number;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateLuckyPrizePayload {
  name: string;
  description?: string;
  quantity: number;
  sortOrder?: number;
  isActive?: boolean;
}

export interface UpdateLuckyPrizePayload {
  name?: string;
  description?: string;
  quantity?: number;
  sortOrder?: number;
  isActive?: boolean;
}

export interface LuckyWinner {
  drawId: number;
  userId: number;
  employeeId: string;
  fullName: string;
  department: string;
  prizeId: number;
  prizeName: string;
  roomCode: string | null;
  roomTitle: string | null;
  eligibilitySource: LuckyEligibilityMode;
  status: "confirmed" | "cancelled";
  isOnline: boolean;
  playedRoomsCount?: number;
  drawnByName: string;
  drawnAt: string;
}

export interface LuckyParticipantRecord {
  id: number;
  employeeId: string;
  fullName: string;
  department: string;
  role: "admin" | "user";
}

export interface CreateLuckyParticipantPayload {
  employeeId?: string;
  fullName: string;
  department?: string;
}

export interface UpdateLuckyParticipantPayload {
  employeeId?: string;
  fullName?: string;
  department?: string;
}

export interface ExecuteLuckyDrawPayload {
  prizeId: number;
  count?: number;
  mode?: LuckyEligibilityMode;
  includeAllUsers?: boolean;
  roomId?: number | null;
  excludeAdmins?: boolean;
  excludePreviousWinners?: boolean;
  department?: string;
  excludedUserIds?: number[];
  includedUserIds?: number[];
}

export interface ExecuteLuckyDrawResponse {
  data: {
    prize: {
      id: number;
      name: string;
      quantity: number;
      awardedCount: number;
      remainingCount: number;
    };
    winners: LuckyWinner[];
  };
  message: string;
}
