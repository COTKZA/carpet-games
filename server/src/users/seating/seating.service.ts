import { timingSafeEqual } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

export interface SeatItemPayload {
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

export interface PublicSeatingTablePayload {
  id: number;
  code: string;
  zone: string;
  rowNumber: number;
  capacity: number;
  assignedCount: number;
  checkedInCount: number;
  seats: SeatItemPayload[];
}

export interface PublicTablePreviewPayload {
  exists: boolean;
  validToken: boolean;
  code: string;
  zone: string | null;
  rowNumber: number | null;
}

export interface MySeatingPayload {
  hasSeat: boolean;
  mySeatNo: number | null;
  isCheckedIn: boolean;
  checkedInAt: string | null;
  table: PublicSeatingTablePayload | null;
}

export type CheckInStatus =
  | 'checked_in'
  | 'already_checked_in'
  | 'wrong_table'
  | 'no_seat'
  | 'invalid_token'
  | 'not_found';

export interface CheckInResultPayload {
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
  table?: PublicSeatingTablePayload;
}

export interface RawSeatRow {
  id: number;
  table_id: number;
  seat_no: number;
  user_id: number | null;
  checked_in_at: Date | null;
  checked_in_by: number | null;
  user: {
    id: number;
    employee_id: string | null;
    name: string | null;
    departments: { name: string | null } | null;
  } | null;
  checker: {
    id: number;
    name: string | null;
  } | null;
}

export interface RawTableRow {
  id: number;
  code: string;
  zone: string;
  row_number: number;
  capacity: number;
  qr_token: string;
  seats: RawSeatRow[];
}

export const SEAT_INCLUDE = {
  user: {
    select: {
      id: true,
      employee_id: true,
      name: true,
      departments: { select: { name: true } },
    },
  },
  checker: {
    select: {
      id: true,
      name: true,
    },
  },
} as const;

export const TABLE_WITH_SEATS_INCLUDE = {
  seats: {
    orderBy: { seat_no: 'asc' as const },
    include: SEAT_INCLUDE,
  },
} as const;

export function formatSeatRow(seat: RawSeatRow): SeatItemPayload {
  const isCheckedIn = seat.checked_in_at !== null;
  return {
    id: seat.id,
    tableId: seat.table_id,
    seatNo: seat.seat_no,
    userId: seat.user_id,
    employeeId: seat.user?.employee_id ?? null,
    fullName: seat.user?.name ?? null,
    department: seat.user?.departments?.name ?? null,
    isCheckedIn,
    checkedInAt: seat.checked_in_at ? seat.checked_in_at.toISOString() : null,
    checkedInByName: seat.checker?.name ?? null,
    checkedInBySelf:
      seat.user_id !== null &&
      seat.checked_in_by !== null &&
      seat.user_id === seat.checked_in_by,
  };
}

export function formatPublicTableRow(
  table: RawTableRow,
): PublicSeatingTablePayload {
  const seats = table.seats.map((seat) => formatSeatRow(seat));
  const assignedCount = seats.filter((s) => s.userId !== null).length;
  const checkedInCount = seats.filter(
    (s) => s.userId !== null && s.isCheckedIn,
  ).length;

  return {
    id: table.id,
    code: table.code,
    zone: table.zone,
    rowNumber: table.row_number,
    capacity: table.capacity,
    assignedCount,
    checkedInCount,
    seats,
  };
}

function safeTokenEquals(expected: string, actual: string): boolean {
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(actual, 'utf8');
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

@Injectable()
export class UsersSeatingService {
  constructor(private readonly prisma: PrismaService) {}

  async getPublicTablePreview(
    rawTableCode: string,
    rawToken?: string,
  ): Promise<PublicTablePreviewPayload> {
    const code = rawTableCode.trim().toUpperCase();
    if (!code) {
      return {
        exists: false,
        validToken: false,
        code: '',
        zone: null,
        rowNumber: null,
      };
    }

    const table = await this.prisma.event_tables.findUnique({
      where: { code },
      select: {
        code: true,
        zone: true,
        row_number: true,
        qr_token: true,
      },
    });

    if (!table) {
      return {
        exists: false,
        validToken: false,
        code,
        zone: null,
        rowNumber: null,
      };
    }

    const token = rawToken?.trim() ?? '';
    const validToken =
      token.length > 0 && safeTokenEquals(table.qr_token, token);

    return {
      exists: true,
      validToken,
      code: table.code,
      zone: table.zone,
      rowNumber: table.row_number,
    };
  }

  async getPublicTableByCode(
    rawTableCode: string,
  ): Promise<PublicSeatingTablePayload | null> {
    const code = rawTableCode.trim().toUpperCase();
    const table = await this.prisma.event_tables.findUnique({
      where: { code },
      include: TABLE_WITH_SEATS_INCLUDE,
    });
    if (!table) return null;
    return formatPublicTableRow(table);
  }

  async getMySeating(userId: number): Promise<MySeatingPayload> {
    const seat = await this.prisma.table_seats.findUnique({
      where: { user_id: userId },
      include: {
        table: {
          include: TABLE_WITH_SEATS_INCLUDE,
        },
      },
    });

    if (!seat) {
      return {
        hasSeat: false,
        mySeatNo: null,
        isCheckedIn: false,
        checkedInAt: null,
        table: null,
      };
    }

    return {
      hasSeat: true,
      mySeatNo: seat.seat_no,
      isCheckedIn: seat.checked_in_at !== null,
      checkedInAt: seat.checked_in_at ? seat.checked_in_at.toISOString() : null,
      table: formatPublicTableRow(seat.table),
    };
  }

  async checkInByQr(
    userId: number,
    rawTableCode: string,
    rawToken: string,
  ): Promise<{ result: CheckInResultPayload; changedTableCode: string | null }> {
    const code = rawTableCode.trim().toUpperCase();
    const token = rawToken.trim();

    const scannedTable = await this.prisma.event_tables.findUnique({
      where: { code },
      select: {
        id: true,
        code: true,
        zone: true,
        row_number: true,
        qr_token: true,
      },
    });

    if (!scannedTable) {
      return {
        result: {
          status: 'not_found',
          scannedTableCode: code,
          message: `ไม่พบข้อมูลโต๊ะ ${code} ในระบบ`,
        },
        changedTableCode: null,
      };
    }

    if (!token || !safeTokenEquals(scannedTable.qr_token, token)) {
      return {
        result: {
          status: 'invalid_token',
          scannedTableCode: scannedTable.code,
          message:
            'รหัส QR Code ไม่ถูกต้องหรือหมดอายุ กรุณาสแกนจากป้าย QR Code บนโต๊ะจริง',
        },
        changedTableCode: null,
      };
    }

    const mySeat = await this.prisma.table_seats.findUnique({
      where: { user_id: userId },
      include: {
        table: {
          select: {
            id: true,
            code: true,
            zone: true,
            row_number: true,
          },
        },
      },
    });

    if (!mySeat) {
      return {
        result: {
          status: 'no_seat',
          scannedTableCode: scannedTable.code,
          message:
            'ไม่พบรายชื่อของคุณในผังที่นั่งโต๊ะ กรุณาติดต่อฝ่ายบุคคลหรือจุดลงทะเบียน',
        },
        changedTableCode: null,
      };
    }

    if (mySeat.table_id !== scannedTable.id) {
      return {
        result: {
          status: 'wrong_table',
          scannedTableCode: scannedTable.code,
          assignedTable: {
            code: mySeat.table.code,
            zone: mySeat.table.zone,
            rowNumber: mySeat.table.row_number,
          },
          assignedSeatNo: mySeat.seat_no,
          isAlreadyCheckedIn: mySeat.checked_in_at !== null,
          checkedInAt: mySeat.checked_in_at
            ? mySeat.checked_in_at.toISOString()
            : null,
          message: `คุณสแกน QR Code โต๊ะ ${scannedTable.code} แต่ที่นั่งของคุณคือโต๊ะ ${mySeat.table.code} (ที่นั่ง ${mySeat.seat_no}) กรุณาเดินไปสแกน QR Code ที่โต๊ะ ${mySeat.table.code}`,
        },
        changedTableCode: null,
      };
    }

    if (mySeat.checked_in_at !== null) {
      const tablePayload = await this.getPublicTableByCode(scannedTable.code);
      return {
        result: {
          status: 'already_checked_in',
          scannedTableCode: scannedTable.code,
          mySeatNo: mySeat.seat_no,
          checkedInAt: mySeat.checked_in_at.toISOString(),
          table: tablePayload ?? undefined,
          message: `คุณเช็คอินเข้าโต๊ะ ${scannedTable.code} (ที่นั่ง ${mySeat.seat_no}) เรียบร้อยแล้ว`,
        },
        changedTableCode: null,
      };
    }

    const now = new Date();
    const updated = await this.prisma.table_seats.updateMany({
      where: {
        id: mySeat.id,
        checked_in_at: null,
      },
      data: {
        checked_in_at: now,
        checked_in_by: userId,
      },
    });

    const tablePayload = await this.getPublicTableByCode(scannedTable.code);

    if (updated.count === 0) {
      const reloaded = await this.prisma.table_seats.findUnique({
        where: { id: mySeat.id },
        select: { checked_in_at: true },
      });
      return {
        result: {
          status: 'already_checked_in',
          scannedTableCode: scannedTable.code,
          mySeatNo: mySeat.seat_no,
          checkedInAt: (reloaded?.checked_in_at ?? now).toISOString(),
          table: tablePayload ?? undefined,
          message: `คุณเช็คอินเข้าโต๊ะ ${scannedTable.code} (ที่นั่ง ${mySeat.seat_no}) เรียบร้อยแล้ว`,
        },
        changedTableCode: null,
      };
    }

    return {
      result: {
        status: 'checked_in',
        scannedTableCode: scannedTable.code,
        mySeatNo: mySeat.seat_no,
        checkedInAt: now.toISOString(),
        table: tablePayload ?? undefined,
        message: `เช็คอินเข้าโต๊ะ ${scannedTable.code} (ที่นั่ง ${mySeat.seat_no}) สำเร็จแล้ว`,
      },
      changedTableCode: scannedTable.code,
    };
  }
}
