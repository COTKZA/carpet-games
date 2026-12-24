export interface SeatItem {
  id: number;
  tableId: number;
  seatNo: number;
  userId: number | null;
  employeeId: string | null;
  fullName: string | null;
  department: string | null;
  isCheckedIn: boolean;
  checkedInAt: string | null;
  checkedInByName: string | null;
  checkedInBySelf: boolean;
}

export interface PublicSeatingTable {
  id: number;
  code: string;
  zone: string;
  rowNumber: number;
  capacity: number;
  assignedCount: number;
  checkedInCount: number;
  seats: SeatItem[];
}

export interface AdminSeatingTable extends PublicSeatingTable {
  qrToken: string;
}

export interface RecentCheckInItem {
  seatId: number;
  tableCode: string;
  seatNo: number;
  userId: number;
  employeeId: string;
  fullName: string;
  department: string;
  checkedInAt: string;
  checkedInBySelf: boolean;
  checkedInByName: string | null;
}

export interface AdminSeatingSummary {
  totalTables: number;
  totalCapacity: number;
  assignedCount: number;
  vacantCount: number;
  checkedInCount: number;
  pendingCount: number;
  completedTablesCount: number;
  checkInRate: number;
}

export interface AdminSeatingOverview {
  summary: AdminSeatingSummary;
  tables: AdminSeatingTable[];
  recentCheckIns: RecentCheckInItem[];
  updatedAt: string;
}

export interface PublicTablePreview {
  exists: boolean;
  validToken: boolean;
  code: string;
  zone: string | null;
  rowNumber: number | null;
}

export interface MySeatingResponse {
  hasSeat: boolean;
  mySeatNo: number | null;
  isCheckedIn: boolean;
  checkedInAt: string | null;
  table: PublicSeatingTable | null;
}

export type CheckInStatus =
  | "checked_in"
  | "already_checked_in"
  | "wrong_table"
  | "no_seat"
  | "invalid_token"
  | "not_found";

export interface CheckInResult {
  status: CheckInStatus;
  message: string;
  scannedTableCode: string;
  mySeatNo?: number;
  checkedInAt?: string | null;
  isAlreadyCheckedIn?: boolean;
  assignedTable?: {
    code: string;
    zone: string;
    rowNumber: number;
  };
  assignedSeatNo?: number;
  table?: PublicSeatingTable;
}

export interface TableQrItem {
  id: number;
  code: string;
  zone: string;
  rowNumber: number;
  capacity: number;
  qrToken: string;
  checkinUrl: string;
  qrDataUrl: string;
  assignedCount: number;
  checkedInCount: number;
  seats: {
    seatNo: number;
    employeeId: string | null;
    fullName: string | null;
    department: string | null;
    isCheckedIn: boolean;
  }[];
}

export interface TableQrBatchResponse {
  baseUrl: string;
  items: TableQrItem[];
}

export interface AssignableUserOption {
  id: number;
  employeeId: string;
  fullName: string;
  department: string;
  currentTableCode: string | null;
  currentSeatNo: number | null;
}

export interface CreateTableInput {
  code: string;
  zone: string;
  rowNumber: number;
  capacity?: number;
}
