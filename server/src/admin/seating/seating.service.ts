import { randomBytes } from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import QRCode from 'qrcode';
import sharp from 'sharp';
import { PrismaService } from '../../prisma/prisma.service.js';
import {
  SEAT_INCLUDE,
  TABLE_WITH_SEATS_INCLUDE,
  formatPublicTableRow,
  formatSeatRow,
  type PublicSeatingTablePayload,
  type RawTableRow,
  type SeatItemPayload,
} from '../../users/seating/seating.service.js';
import type { CreateTableDto } from './dto/create-table.dto.js';

const PRIMARY_ZONE_ORDER = ['A', 'B', 'C', 'D', 'E', 'F'];
const RECENT_CHECKINS_LIMIT = 25;
const QR_SVG_CACHE_MAX_ENTRIES = 1000;

export interface AdminSeatingTablePayload extends PublicSeatingTablePayload {
  qrToken: string;
}

export interface RecentCheckInPayload {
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

export interface AdminSeatingOverviewPayload {
  summary: {
    totalTables: number;
    totalCapacity: number;
    assignedCount: number;
    vacantCount: number;
    checkedInCount: number;
    pendingCount: number;
    completedTablesCount: number;
    checkInRate: number;
  };
  tables: AdminSeatingTablePayload[];
  recentCheckIns: RecentCheckInPayload[];
  updatedAt: string;
}

export interface TableQrItemPayload {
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

export interface UnassignedUserPayload {
  id: number;
  employeeId: string;
  fullName: string;
  department: string;
  currentTableCode: string | null;
  currentSeatNo: number | null;
}

function generateQrToken(): string {
  return randomBytes(9).toString('base64url');
}

function isPrismaUniqueError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: unknown }).code === 'P2002'
  );
}

function compareTables(
  a: { zone: string; row_number: number; code: string },
  b: { zone: string; row_number: number; code: string },
): number {
  const idxA = PRIMARY_ZONE_ORDER.indexOf(a.zone.toUpperCase());
  const idxB = PRIMARY_ZONE_ORDER.indexOf(b.zone.toUpperCase());
  const rankA = idxA === -1 ? PRIMARY_ZONE_ORDER.length : idxA;
  const rankB = idxB === -1 ? PRIMARY_ZONE_ORDER.length : idxB;
  if (rankA !== rankB) return rankA - rankB;
  if (a.zone !== b.zone) return a.zone.localeCompare(b.zone);
  if (a.row_number !== b.row_number) return a.row_number - b.row_number;
  return a.code.localeCompare(b.code, undefined, { numeric: true });
}

function escapeSvgText(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function composeLabeledQrPngBuffer(
  qrBuffer: Buffer,
  tableCode: string,
  zone: string,
): Promise<Buffer> {
  const width = 680;
  const height = 800;
  const qrSize = 540;
  const qrOffset = Math.round((width - qrSize) / 2);

  const safeCode = escapeSvgText(tableCode);
  const safeZone = escapeSvgText(zone);

  const labelSvg = Buffer.from(
    `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <rect x="16" y="16" width="${width - 32}" height="${height - 32}" rx="28" fill="#ffffff" stroke="#d6dce8" stroke-width="4"/>
      <line x1="64" y1="612" x2="${width - 64}" y2="612" stroke="#e3e7f1" stroke-width="2"/>
      <text x="${width / 2}" y="694" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="64" font-weight="700" fill="#1e2436">TABLE ${safeCode}</text>
      <text x="${width / 2}" y="746" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="600" fill="#525a6e">ZONE ${safeZone} • SCAN TO CHECK IN</text>
    </svg>`,
  );

  const resizedQr = await sharp(qrBuffer)
    .resize(qrSize, qrSize, { kernel: sharp.kernel.nearest })
    .png()
    .toBuffer();

  return sharp({
    create: {
      width,
      height,
      channels: 4,
      background: { r: 255, g: 255, b: 255, alpha: 1 },
    },
  })
    .composite([
      { input: labelSvg, top: 0, left: 0 },
      { input: resizedQr, top: 48, left: qrOffset },
    ])
    .png()
    .toBuffer();
}

@Injectable()
export class AdminSeatingService {
  private readonly qrSvgCache = new Map<string, string>();

  constructor(private readonly prisma: PrismaService) {}

  private async getOrCreateQrSvgDataUrl(
    baseUrl: string,
    tableCode: string,
    qrToken: string,
  ): Promise<{ checkinUrl: string; qrDataUrl: string }> {
    const checkinUrl = this.buildCheckInUrl(tableCode, qrToken, baseUrl);
    const cacheKey = `${baseUrl}|${tableCode}|${qrToken}`;
    const cached = this.qrSvgCache.get(cacheKey);
    if (cached) {
      return { checkinUrl, qrDataUrl: cached };
    }

    const svg = await QRCode.toString(checkinUrl, {
      type: 'svg',
      width: 540,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#1e2436',
        light: '#ffffff',
      },
    });
    const qrDataUrl = `data:image/svg+xml;base64,${Buffer.from(svg, 'utf8').toString('base64')}`;

    if (this.qrSvgCache.size >= QR_SVG_CACHE_MAX_ENTRIES) {
      const oldestKey = this.qrSvgCache.keys().next().value;
      if (oldestKey !== undefined) {
        this.qrSvgCache.delete(oldestKey);
      }
    }
    this.qrSvgCache.set(cacheKey, qrDataUrl);

    return { checkinUrl, qrDataUrl };
  }

  private formatAdminTable(table: RawTableRow): AdminSeatingTablePayload {
    return {
      ...formatPublicTableRow(table),
      qrToken: table.qr_token,
    };
  }

  resolveSafeBaseUrl(requestedBaseUrl?: string): string {
    const raw =
      requestedBaseUrl?.trim() ||
      process.env.FRONTEND_URL?.trim() ||
      'http://localhost:5173';

    let parsed: URL;
    try {
      parsed = new URL(raw);
    } catch {
      throw new BadRequestException(
        'รูปแบบ Base URL ไม่ถูกต้อง (ต้องขึ้นต้นด้วย http:// หรือ https://)',
      );
    }

    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      throw new BadRequestException(
        'Base URL ต้องใช้โปรโตคอล http:// หรือ https:// เท่านั้น',
      );
    }

    const cleanPath = parsed.pathname.replace(/\/+$/, '');
    return `${parsed.origin}${cleanPath}`;
  }

  buildCheckInUrl(tableCode: string, qrToken: string, baseUrl: string): string {
    return `${baseUrl}/checkin/${encodeURIComponent(tableCode)}?t=${encodeURIComponent(qrToken)}`;
  }

  async getAdminOverview(): Promise<AdminSeatingOverviewPayload> {
    const [rawTables, recentRows] = await Promise.all([
      this.prisma.event_tables.findMany({
        include: TABLE_WITH_SEATS_INCLUDE,
      }),
      this.prisma.table_seats.findMany({
        where: {
          checked_in_at: { not: null },
          user_id: { not: null },
        },
        orderBy: [{ checked_in_at: 'desc' }, { id: 'desc' }],
        take: RECENT_CHECKINS_LIMIT,
        include: {
          table: { select: { code: true } },
          ...SEAT_INCLUDE,
        },
      }),
    ]);

    rawTables.sort(compareTables);

    const tables = rawTables.map((t) => this.formatAdminTable(t));

    let totalCapacity = 0;
    let assignedCount = 0;
    let checkedInCount = 0;
    let completedTablesCount = 0;

    for (const table of tables) {
      totalCapacity += table.seats.length;
      assignedCount += table.assignedCount;
      checkedInCount += table.checkedInCount;
      if (
        table.assignedCount > 0 &&
        table.checkedInCount === table.assignedCount
      ) {
        completedTablesCount += 1;
      }
    }

    const vacantCount = totalCapacity - assignedCount;
    const pendingCount = assignedCount - checkedInCount;
    const checkInRate =
      assignedCount > 0
        ? Math.round((checkedInCount / assignedCount) * 1000) / 10
        : 0;

    const recentCheckIns: RecentCheckInPayload[] = recentRows
      .filter((row) => row.user && row.checked_in_at)
      .map((row) => ({
        seatId: row.id,
        tableCode: row.table.code,
        seatNo: row.seat_no,
        userId: row.user!.id,
        employeeId: row.user!.employee_id ?? '-',
        fullName: row.user!.name ?? 'ไม่ระบุชื่อ',
        department: row.user!.departments?.name ?? 'ไม่ระบุแผนก',
        checkedInAt: row.checked_in_at!.toISOString(),
        checkedInBySelf:
          row.user_id !== null &&
          row.checked_in_by !== null &&
          row.user_id === row.checked_in_by,
        checkedInByName: row.checker?.name ?? null,
      }));

    return {
      summary: {
        totalTables: tables.length,
        totalCapacity,
        assignedCount,
        vacantCount,
        checkedInCount,
        pendingCount,
        completedTablesCount,
        checkInRate,
      },
      tables,
      recentCheckIns,
      updatedAt: new Date().toISOString(),
    };
  }

  async generateAllTableQrs(rawBaseUrl?: string): Promise<{
    baseUrl: string;
    items: TableQrItemPayload[];
  }> {
    const baseUrl = this.resolveSafeBaseUrl(rawBaseUrl);
    const rawTables = await this.prisma.event_tables.findMany({
      select: {
        id: true,
        code: true,
        zone: true,
        row_number: true,
        capacity: true,
        qr_token: true,
        seats: {
          orderBy: { seat_no: 'asc' },
          select: {
            seat_no: true,
            user_id: true,
            checked_in_at: true,
            user: {
              select: {
                employee_id: true,
                name: true,
                departments: { select: { name: true } },
              },
            },
          },
        },
      },
    });
    rawTables.sort(compareTables);

    const items = await Promise.all(
      rawTables.map(async (table): Promise<TableQrItemPayload> => {
        const { checkinUrl, qrDataUrl } = await this.getOrCreateQrSvgDataUrl(
          baseUrl,
          table.code,
          table.qr_token,
        );

        let assignedCount = 0;
        let checkedInCount = 0;
        const seats = table.seats.map((seat) => {
          const isAssigned = seat.user_id !== null;
          const isCheckedIn = seat.checked_in_at !== null;
          if (isAssigned) {
            assignedCount += 1;
            if (isCheckedIn) {
              checkedInCount += 1;
            }
          }
          return {
            seatNo: seat.seat_no,
            employeeId: seat.user?.employee_id ?? null,
            fullName: seat.user?.name ?? null,
            department: seat.user?.departments?.name ?? null,
            isCheckedIn,
          };
        });

        return {
          id: table.id,
          code: table.code,
          zone: table.zone,
          rowNumber: table.row_number,
          capacity: table.capacity,
          qrToken: table.qr_token,
          checkinUrl,
          qrDataUrl,
          assignedCount,
          checkedInCount,
          seats,
        };
      }),
    );

    return { baseUrl, items };
  }

  async generateTableQrPng(
    rawTableCode: string,
    rawBaseUrl?: string,
  ): Promise<{
    buffer: Buffer;
    filename: string;
    code: string;
    checkinUrl: string;
  }> {
    const code = rawTableCode.trim().toUpperCase();
    const baseUrl = this.resolveSafeBaseUrl(rawBaseUrl);

    const table = await this.prisma.event_tables.findUnique({
      where: { code },
      select: { code: true, zone: true, qr_token: true },
    });

    if (!table) {
      throw new NotFoundException(`ไม่พบโต๊ะ ${code} ในระบบ`);
    }

    const checkinUrl = this.buildCheckInUrl(table.code, table.qr_token, baseUrl);
    const rawQrBuffer = await QRCode.toBuffer(checkinUrl, {
      type: 'png',
      width: 540,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#1e2436',
        light: '#ffffff',
      },
    });

    const buffer = await composeLabeledQrPngBuffer(
      rawQrBuffer,
      table.code,
      table.zone,
    );

    return {
      buffer,
      filename: `QR-Table-${table.code}.png`,
      code: table.code,
      checkinUrl,
    };
  }

  async listUsersForAssignment(
    search?: string,
    onlyUnassigned = true,
  ): Promise<{ data: UnassignedUserPayload[] }> {
    const trimmed = search?.trim();

    const users = await this.prisma.users.findMany({
      where: {
        ...(onlyUnassigned ? { table_seat: { is: null } } : {}),
        ...(trimmed
          ? {
              OR: [
                { employee_id: { contains: trimmed } },
                { name: { contains: trimmed } },
                { departments: { name: { contains: trimmed } } },
              ],
            }
          : {}),
      },
      include: {
        departments: { select: { name: true } },
        table_seat: {
          select: {
            seat_no: true,
            table: { select: { code: true } },
          },
        },
      },
      orderBy: [{ employee_id: 'asc' }, { id: 'asc' }],
      take: 60,
    });

    return {
      data: users.map((u) => ({
        id: u.id,
        employeeId: u.employee_id ?? '-',
        fullName: u.name ?? 'ไม่ระบุชื่อ',
        department: u.departments?.name ?? 'ไม่ระบุแผนก',
        currentTableCode: u.table_seat?.table.code ?? null,
        currentSeatNo: u.table_seat?.seat_no ?? null,
      })),
    };
  }

  async createTable(dto: CreateTableDto): Promise<AdminSeatingTablePayload> {
    const code = dto.code.trim().toUpperCase();
    const zone = dto.zone.trim().toUpperCase();
    const capacity = dto.capacity ?? 6;

    const existing = await this.prisma.event_tables.findUnique({
      where: { code },
      select: { id: true },
    });
    if (existing) {
      throw new ConflictException(`โต๊ะ "${code}" มีอยู่ในระบบแล้ว`);
    }

    try {
      const created = await this.prisma.event_tables.create({
        data: {
          code,
          zone,
          row_number: dto.rowNumber,
          capacity,
          qr_token: generateQrToken(),
          seats: {
            create: Array.from({ length: capacity }, (_, index) => ({
              seat_no: index + 1,
            })),
          },
        },
        include: TABLE_WITH_SEATS_INCLUDE,
      });

      return this.formatAdminTable(created);
    } catch (error: unknown) {
      if (isPrismaUniqueError(error)) {
        throw new ConflictException(`โต๊ะ "${code}" มีอยู่ในระบบแล้ว`);
      }
      throw error;
    }
  }

  async deleteTable(
    tableId: number,
  ): Promise<{ deleted: boolean; id: number; code: string }> {
    const existing = await this.prisma.event_tables.findUnique({
      where: { id: tableId },
      select: { id: true, code: true },
    });

    if (!existing) {
      throw new NotFoundException('ไม่พบโต๊ะที่ต้องการลบ');
    }

    await this.prisma.event_tables.delete({
      where: { id: tableId },
    });

    return { deleted: true, id: existing.id, code: existing.code };
  }

  async regenerateTableToken(
    tableId: number,
  ): Promise<{ id: number; code: string; qrToken: string }> {
    const existing = await this.prisma.event_tables.findUnique({
      where: { id: tableId },
      select: { id: true, code: true },
    });

    if (!existing) {
      throw new NotFoundException('ไม่พบโต๊ะที่ต้องการสร้าง QR ใหม่');
    }

    const updated = await this.prisma.event_tables.update({
      where: { id: tableId },
      data: { qr_token: generateQrToken() },
      select: { id: true, code: true, qr_token: true },
    });

    return {
      id: updated.id,
      code: updated.code,
      qrToken: updated.qr_token,
    };
  }

  async assignSeat(
    seatId: number,
    userId: number | null,
    forceMove = false,
  ): Promise<{ seat: SeatItemPayload; affectedTableCodes: string[] }> {
    const seat = await this.prisma.table_seats.findUnique({
      where: { id: seatId },
      include: {
        table: { select: { code: true } },
      },
    });

    if (!seat) {
      throw new NotFoundException('ไม่พบข้อมูลเก้าอี้ที่ต้องการแก้ไข');
    }

    if (userId === null) {
      const updated = await this.prisma.table_seats.update({
        where: { id: seatId },
        data: {
          user_id: null,
          checked_in_at: null,
          checked_in_by: null,
        },
        include: SEAT_INCLUDE,
      });

      return {
        seat: formatSeatRow(updated),
        affectedTableCodes: [seat.table.code],
      };
    }

    const targetUser = await this.prisma.users.findUnique({
      where: { id: userId },
      select: { id: true, name: true, employee_id: true },
    });

    if (!targetUser) {
      throw new NotFoundException('ไม่พบข้อมูลพนักงานที่เลือก');
    }

    if (seat.user_id === userId) {
      const reloaded = await this.prisma.table_seats.findUniqueOrThrow({
        where: { id: seatId },
        include: SEAT_INCLUDE,
      });
      return {
        seat: formatSeatRow(reloaded),
        affectedTableCodes: [seat.table.code],
      };
    }

    const occupiedSeat = await this.prisma.table_seats.findUnique({
      where: { user_id: userId },
      include: {
        table: { select: { code: true } },
      },
    });

    if (occupiedSeat && occupiedSeat.id !== seatId && !forceMove) {
      throw new ConflictException(
        `พนักงาน ${targetUser.name ?? targetUser.employee_id} มีที่นั่งอยู่ที่โต๊ะ ${occupiedSeat.table.code} (ที่นั่ง ${occupiedSeat.seat_no}) อยู่แล้ว`,
      );
    }

    const affectedTableCodes = [seat.table.code];
    if (occupiedSeat && occupiedSeat.table.code !== seat.table.code) {
      affectedTableCodes.push(occupiedSeat.table.code);
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      if (occupiedSeat && occupiedSeat.id !== seatId) {
        await tx.table_seats.update({
          where: { id: occupiedSeat.id },
          data: {
            user_id: null,
            checked_in_at: null,
            checked_in_by: null,
          },
        });
      }

      return tx.table_seats.update({
        where: { id: seatId },
        data: {
          user_id: userId,
          checked_in_at: null,
          checked_in_by: null,
        },
        include: SEAT_INCLUDE,
      });
    });

    return {
      seat: formatSeatRow(updated),
      affectedTableCodes,
    };
  }

  async adminToggleCheckIn(
    seatId: number,
    checkedIn: boolean,
    adminUserId: number,
  ): Promise<{ seat: SeatItemPayload; tableCode: string }> {
    const existing = await this.prisma.table_seats.findUnique({
      where: { id: seatId },
      include: {
        table: { select: { code: true } },
      },
    });

    if (!existing) {
      throw new NotFoundException('ไม่พบข้อมูลเก้าอี้');
    }

    if (checkedIn && existing.user_id === null) {
      throw new BadRequestException(
        'ไม่สามารถเช็คอินเก้าอี้ว่างได้ กรุณากำหนดพนักงานก่อน',
      );
    }

    const updated = await this.prisma.table_seats.update({
      where: { id: seatId },
      data: checkedIn
        ? {
            checked_in_at: existing.checked_in_at ?? new Date(),
            checked_in_by: existing.checked_in_by ?? adminUserId,
          }
        : {
            checked_in_at: null,
            checked_in_by: null,
          },
      include: SEAT_INCLUDE,
    });

    return {
      seat: formatSeatRow(updated),
      tableCode: existing.table.code,
    };
  }

  async resetAllCheckIns(): Promise<{ reset: boolean; resetCount: number }> {
    const result = await this.prisma.table_seats.updateMany({
      where: { checked_in_at: { not: null } },
      data: {
        checked_in_at: null,
        checked_in_by: null,
      },
    });

    return { reset: true, resetCount: result.count };
  }
}
