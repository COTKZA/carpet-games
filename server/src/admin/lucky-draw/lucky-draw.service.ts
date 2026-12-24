import { randomInt } from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { GameGateway } from '../../users/game/game.gateway.js';
import type { CreateParticipantDto } from './dto/create-participant.dto.js';
import type { CreatePrizeDto } from './dto/create-prize.dto.js';
import type { ExecuteDrawDto } from './dto/execute-draw.dto.js';
import type { UpdateParticipantDto } from './dto/update-participant.dto.js';
import type { UpdatePrizeDto } from './dto/update-prize.dto.js';

export type LuckyEligibilityMode =
  | 'checked_in'
  | 'both'
  | 'online'
  | 'participants';

export interface GetEligibleParams {
  mode?: LuckyEligibilityMode;
  includeAllUsers?: boolean;
  roomId?: number;
  excludeAdmins?: boolean;
  excludePreviousWinners?: boolean;
  department?: string;
  search?: string;
  excludedUserIds?: number[];
  includedUserIds?: number[];
}

export interface EligibleRoomTag {
  id: number;
  code: string;
  title: string;
  status: string;
}

export interface EligibleUserRecord {
  id: number;
  employeeId: string;
  fullName: string;
  department: string;
  role: 'admin' | 'user';
  isOnline: boolean;
  isCheckedIn: boolean;
  tableCode: string | null;
  seatNo: number | null;
  checkedInAt: string | null;
  playedRoomsCount: number;
  playedRooms: EligibleRoomTag[];
  alreadyWon: boolean;
  wonPrizes: string[];
}

export interface SelectableUserRecord {
  id: number;
  employeeId: string;
  fullName: string;
  department: string;
  role: 'admin' | 'user';
  isOnline: boolean;
  alreadyWon: boolean;
  wonPrizes: string[];
}

@Injectable()
export class AdminLuckyDrawService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly gameGateway: GameGateway,
  ) {}

  private async buildCandidatePool(params: {
    excludeAdmins: boolean;
    excludePreviousWinners: boolean;
    department?: string;
    search?: string;
    excludedUserIds?: number[];
    includedUserIds?: number[];
  }) {
    const onlineIds = new Set(this.gameGateway.getOnlineUserIds());
    const excludedIdSet = new Set(params.excludedUserIds ?? []);
    const includedIdSet = new Set(params.includedUserIds ?? []);

    const [seatRows, confirmedDraws] = await Promise.all([
      this.prisma.table_seats.findMany({
        where: {
          user_id: { not: null },
        },
        select: {
          user_id: true,
          seat_no: true,
          checked_in_at: true,
          table: {
            select: {
              code: true,
            },
          },
        },
      }),
      this.prisma.lucky_draws.findMany({
        where: { status: 'confirmed' },
        select: {
          user_id: true,
          lucky_prizes: {
            select: { name: true },
          },
        },
      }),
    ]);

    const seatByUserId = new Map<
      number,
      { tableCode: string; seatNo: number; checkedInAt: Date | null }
    >();
    const checkedInIds = new Set<number>();

    for (const row of seatRows) {
      if (row.user_id === null) continue;
      seatByUserId.set(row.user_id, {
        tableCode: row.table.code,
        seatNo: row.seat_no,
        checkedInAt: row.checked_in_at,
      });
      if (row.checked_in_at !== null) {
        checkedInIds.add(row.user_id);
      }
    }

    const wonPrizesByUserId = new Map<number, string[]>();
    for (const draw of confirmedDraws) {
      const list = wonPrizesByUserId.get(draw.user_id) ?? [];
      list.push(draw.lucky_prizes.name);
      wonPrizesByUserId.set(draw.user_id, list);
    }

    const candidateIds = new Set<number>([...checkedInIds, ...includedIdSet]);
    const totalAssignedSeats = seatByUserId.size;

    if (candidateIds.size === 0) {
      return {
        users: [] as EligibleUserRecord[],
        summary: {
          totalOnline: 0,
          totalParticipants: 0,
          totalCheckedIn: 0,
          totalAssignedSeats,
          totalCombined: 0,
          eligibleCount: 0,
          confirmedWinnersCount: confirmedDraws.length,
          removedDisqualified: 0,
          removedPreviousWinners: 0,
          removedOtherDepartments: 0,
          departments: [] as string[],
        },
      };
    }

    const dbUsers = await this.prisma.users.findMany({
      where: {
        id: { in: Array.from(candidateIds) },
      },
      include: {
        departments: { select: { name: true } },
      },
      orderBy: [{ id: 'asc' }],
    });

    const roleFilteredUsers = params.excludeAdmins
      ? dbUsers.filter(
          (u) => (u.role ?? 'user') !== 'admin' || includedIdSet.has(u.id),
        )
      : dbUsers;

    const totalOnline = roleFilteredUsers.filter((u) =>
      onlineIds.has(u.id),
    ).length;
    const totalCheckedIn = roleFilteredUsers.filter((u) =>
      checkedInIds.has(u.id),
    ).length;
    const totalCombined = roleFilteredUsers.length;

    const departmentSet = new Set<string>();
    const records: EligibleUserRecord[] = roleFilteredUsers.map((u) => {
      const deptName = u.departments?.name ?? 'ไม่ระบุแผนก';
      departmentSet.add(deptName);
      const seatInfo = seatByUserId.get(u.id);
      const wonPrizes = wonPrizesByUserId.get(u.id) ?? [];
      return {
        id: u.id,
        employeeId: u.employee_id ?? '-',
        fullName: u.name ?? 'ไม่ระบุชื่อ',
        department: deptName,
        role: (u.role ?? 'user') as 'admin' | 'user',
        isOnline: onlineIds.has(u.id),
        isCheckedIn: checkedInIds.has(u.id),
        tableCode: seatInfo?.tableCode ?? null,
        seatNo: seatInfo?.seatNo ?? null,
        checkedInAt: seatInfo?.checkedInAt
          ? seatInfo.checkedInAt.toISOString()
          : null,
        playedRoomsCount: 0,
        playedRooms: [],
        alreadyWon: wonPrizes.length > 0,
        wonPrizes,
      };
    });

    const trimmedDept = params.department?.trim();
    const trimmedSearch = params.search?.trim().toLowerCase();

    let removedDisqualified = 0;
    let removedPreviousWinners = 0;
    let removedOtherDepartments = 0;

    const filtered = records.filter((item) => {
      if (excludedIdSet.has(item.id)) {
        removedDisqualified += 1;
        return false;
      }
      if (params.excludePreviousWinners && item.alreadyWon) {
        removedPreviousWinners += 1;
        return false;
      }
      if (
        trimmedDept &&
        trimmedDept !== 'all' &&
        item.department !== trimmedDept
      ) {
        removedOtherDepartments += 1;
        return false;
      }
      if (trimmedSearch) {
        const haystack =
          `${item.employeeId} ${item.fullName} ${item.department} ${item.tableCode ?? ''}`.toLowerCase();
        if (!haystack.includes(trimmedSearch)) {
          return false;
        }
      }
      return true;
    });

    filtered.sort((a, b) => {
      if (a.isCheckedIn !== b.isCheckedIn) return a.isCheckedIn ? -1 : 1;
      if (a.tableCode && b.tableCode && a.tableCode !== b.tableCode) {
        return a.tableCode.localeCompare(b.tableCode, undefined, {
          numeric: true,
        });
      }
      if (a.tableCode && !b.tableCode) return -1;
      if (!a.tableCode && b.tableCode) return 1;
      if (a.seatNo !== null && b.seatNo !== null && a.seatNo !== b.seatNo) {
        return a.seatNo - b.seatNo;
      }
      return a.id - b.id;
    });

    return {
      users: filtered,
      summary: {
        totalOnline,
        totalParticipants: totalCheckedIn,
        totalCheckedIn,
        totalAssignedSeats,
        totalCombined,
        eligibleCount: filtered.length,
        confirmedWinnersCount: confirmedDraws.length,
        removedDisqualified,
        removedPreviousWinners,
        removedOtherDepartments,
        departments: Array.from(departmentSet).sort((a, b) =>
          a.localeCompare(b, 'th'),
        ),
      },
    };
  }

  async getEligibleUsers(params: GetEligibleParams = {}) {
    const excludeAdmins = params.excludeAdmins ?? true;
    const excludePreviousWinners = params.excludePreviousWinners ?? true;

    const result = await this.buildCandidatePool({
      excludeAdmins,
      excludePreviousWinners,
      department: params.department,
      search: params.search,
      excludedUserIds: params.excludedUserIds,
      includedUserIds: params.includedUserIds,
    });

    return {
      data: result.users,
      summary: result.summary,
    };
  }

  async listSelectableUsers(params: {
    search?: string;
    department?: string;
  } = {}) {
    const onlineIds = new Set(this.gameGateway.getOnlineUserIds());

    const [dbUsers, confirmedDraws] = await Promise.all([
      this.prisma.users.findMany({
        include: {
          departments: { select: { name: true } },
        },
        orderBy: [{ id: 'asc' }],
      }),
      this.prisma.lucky_draws.findMany({
        where: { status: 'confirmed' },
        select: {
          user_id: true,
          lucky_prizes: {
            select: { name: true },
          },
        },
      }),
    ]);

    const wonPrizesByUserId = new Map<number, string[]>();
    for (const draw of confirmedDraws) {
      const list = wonPrizesByUserId.get(draw.user_id) ?? [];
      list.push(draw.lucky_prizes.name);
      wonPrizesByUserId.set(draw.user_id, list);
    }

    const departmentSet = new Set<string>();
    const records: SelectableUserRecord[] = dbUsers.map((u) => {
      const deptName = u.departments?.name ?? 'ไม่ระบุแผนก';
      departmentSet.add(deptName);
      const wonPrizes = wonPrizesByUserId.get(u.id) ?? [];
      return {
        id: u.id,
        employeeId: u.employee_id ?? '-',
        fullName: u.name ?? 'ไม่ระบุชื่อ',
        department: deptName,
        role: (u.role ?? 'user') as 'admin' | 'user',
        isOnline: onlineIds.has(u.id),
        alreadyWon: wonPrizes.length > 0,
        wonPrizes,
      };
    });

    const departments = Array.from(departmentSet).sort((a, b) =>
      a.localeCompare(b, 'th'),
    );

    const trimmedDept = params.department?.trim();
    const trimmedSearch = params.search?.trim().toLowerCase();

    const filteredRecords = records.filter((item) => {
      if (
        trimmedDept &&
        trimmedDept !== 'all' &&
        item.department !== trimmedDept
      ) {
        return false;
      }
      if (trimmedSearch) {
        const haystack =
          `${item.employeeId} ${item.fullName} ${item.department}`.toLowerCase();
        if (!haystack.includes(trimmedSearch)) {
          return false;
        }
      }
      return true;
    });

    return {
      data: filteredRecords,
      departments,
    };
  }

  async listPrizes() {
    const prizes = await this.prisma.lucky_prizes.findMany({
      where: { deleted_at: null },
      orderBy: [{ sort_order: 'asc' }, { id: 'asc' }],
      include: {
        _count: {
          select: {
            lucky_draws: {
              where: { status: 'confirmed' },
            },
          },
        },
      },
    });

    return {
      data: prizes.map((prize) => {
        const awardedCount = prize._count.lucky_draws;
        return {
          id: prize.id,
          name: prize.name,
          description: prize.description ?? '',
          quantity: prize.quantity,
          awardedCount,
          remainingCount: Math.max(0, prize.quantity - awardedCount),
          sortOrder: prize.sort_order,
          isActive: prize.is_active,
          createdAt: prize.created_at.toISOString(),
          updatedAt: prize.updated_at.toISOString(),
        };
      }),
    };
  }

  async createPrize(dto: CreatePrizeDto) {
    const created = await this.prisma.lucky_prizes.create({
      data: {
        name: dto.name.trim(),
        description: dto.description?.trim() || null,
        quantity: dto.quantity,
        sort_order: dto.sortOrder ?? 0,
        is_active: dto.isActive ?? true,
      },
    });

    return {
      data: {
        id: created.id,
        name: created.name,
        description: created.description ?? '',
        quantity: created.quantity,
        awardedCount: 0,
        remainingCount: created.quantity,
        sortOrder: created.sort_order,
        isActive: created.is_active,
        createdAt: created.created_at.toISOString(),
        updatedAt: created.updated_at.toISOString(),
      },
      message: 'เพิ่มของรางวัลสำเร็จ',
    };
  }

  async updatePrize(id: number, dto: UpdatePrizeDto) {
    const existing = await this.prisma.lucky_prizes.findFirst({
      where: { id, deleted_at: null },
      include: {
        _count: {
          select: {
            lucky_draws: { where: { status: 'confirmed' } },
          },
        },
      },
    });

    if (!existing) {
      throw new NotFoundException('ไม่พบของรางวัลที่ต้องการแก้ไข');
    }

    if (
      dto.quantity !== undefined &&
      dto.quantity < existing._count.lucky_draws
    ) {
      throw new BadRequestException(
        `ไม่สามารถตั้งจำนวนรางวัลน้อยกว่าที่แจกไปแล้ว (${existing._count.lucky_draws} ชิ้น) ได้`,
      );
    }

    const updated = await this.prisma.lucky_prizes.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
        ...(dto.description !== undefined
          ? { description: dto.description.trim() || null }
          : {}),
        ...(dto.quantity !== undefined ? { quantity: dto.quantity } : {}),
        ...(dto.sortOrder !== undefined ? { sort_order: dto.sortOrder } : {}),
        ...(dto.isActive !== undefined ? { is_active: dto.isActive } : {}),
      },
    });

    const awardedCount = existing._count.lucky_draws;

    return {
      data: {
        id: updated.id,
        name: updated.name,
        description: updated.description ?? '',
        quantity: updated.quantity,
        awardedCount,
        remainingCount: Math.max(0, updated.quantity - awardedCount),
        sortOrder: updated.sort_order,
        isActive: updated.is_active,
        createdAt: updated.created_at.toISOString(),
        updatedAt: updated.updated_at.toISOString(),
      },
      message: 'อัปเดตของรางวัลสำเร็จ',
    };
  }

  async deletePrize(id: number) {
    const existing = await this.prisma.lucky_prizes.findFirst({
      where: { id, deleted_at: null },
    });

    if (!existing) {
      throw new NotFoundException('ไม่พบของรางวัลที่ต้องการลบ');
    }

    await this.prisma.lucky_prizes.update({
      where: { id },
      data: {
        deleted_at: new Date(),
        is_active: false,
      },
    });

    return {
      data: { id },
      message: 'ลบของรางวัลสำเร็จ',
    };
  }

  async executeDraw(dto: ExecuteDrawDto, adminUserId: number) {
    const mode: LuckyEligibilityMode = 'checked_in';
    const count = dto.count ?? 1;
    const excludeAdmins = dto.excludeAdmins ?? true;
    const excludePreviousWinners = dto.excludePreviousWinners ?? true;

    const prize = await this.prisma.lucky_prizes.findFirst({
      where: { id: dto.prizeId, deleted_at: null },
      include: {
        _count: {
          select: {
            lucky_draws: { where: { status: 'confirmed' } },
          },
        },
      },
    });

    if (!prize) {
      throw new NotFoundException('ไม่พบของรางวัลที่เลือก');
    }

    if (!prize.is_active) {
      throw new BadRequestException('ของรางวัลนี้ถูกปิดใช้งานอยู่');
    }

    const remainingStock = Math.max(
      0,
      prize.quantity - prize._count.lucky_draws,
    );
    if (remainingStock <= 0) {
      throw new BadRequestException('ของรางวัลนี้ถูกแจกครบตามจำนวนแล้ว');
    }

    if (count > remainingStock) {
      throw new BadRequestException(
        `ของรางวัลนี้เหลือเพียง ${remainingStock} ชิ้น ไม่สามารถสุ่ม ${count} คนได้`,
      );
    }

    const poolResult = await this.buildCandidatePool({
      excludeAdmins,
      excludePreviousWinners,
      department: dto.department,
      excludedUserIds: dto.excludedUserIds,
      includedUserIds: dto.includedUserIds,
    });

    if (poolResult.users.length === 0) {
      throw new BadRequestException('ไม่พบรายชื่อผู้มีสิทธิ์จับรางวัลตามเงื่อนไขที่เลือก');
    }

    if (poolResult.users.length < count) {
      throw new BadRequestException(
        `ผู้มีสิทธิ์เหลือเพียง ${poolResult.users.length} คน ไม่พอสำหรับสุ่ม ${count} คน`,
      );
    }

    const available = [...poolResult.users];
    const picked: EligibleUserRecord[] = [];
    for (let i = 0; i < count; i++) {
      const idx = randomInt(0, available.length);
      picked.push(available[idx]);
      available.splice(idx, 1);
    }

    const createdDraws = await this.prisma.$transaction(
      picked.map((winner) =>
        this.prisma.lucky_draws.create({
          data: {
            prize_id: prize.id,
            user_id: winner.id,
            room_id: null,
            eligibility_source: mode,
            status: 'confirmed',
            drawn_by_user_id: adminUserId,
          },
          include: {
            lucky_prizes: { select: { id: true, name: true } },
            users_lucky_draws_user_idTousers: {
              select: {
                id: true,
                employee_id: true,
                name: true,
                departments: { select: { name: true } },
              },
            },
            rooms: { select: { id: true, code: true, title: true } },
            users_lucky_draws_drawn_by_user_idTousers: {
              select: { id: true, name: true },
            },
          },
        }),
      ),
    );

    const winners = createdDraws.map((draw, index) => ({
      drawId: draw.id,
      userId: draw.users_lucky_draws_user_idTousers.id,
      employeeId: draw.users_lucky_draws_user_idTousers.employee_id ?? '-',
      fullName: draw.users_lucky_draws_user_idTousers.name ?? 'ไม่ระบุชื่อ',
      department:
        draw.users_lucky_draws_user_idTousers.departments?.name ?? 'ไม่ระบุแผนก',
      prizeId: draw.lucky_prizes.id,
      prizeName: draw.lucky_prizes.name,
      roomCode: draw.rooms?.code ?? null,
      roomTitle: draw.rooms?.title ?? null,
      eligibilitySource: draw.eligibility_source,
      status: draw.status,
      isOnline: picked[index].isOnline,
      playedRoomsCount: picked[index].playedRoomsCount,
      drawnByName:
        draw.users_lucky_draws_drawn_by_user_idTousers?.name ?? 'ผู้ดูแลระบบ',
      drawnAt: draw.drawn_at.toISOString(),
    }));

    return {
      data: {
        prize: {
          id: prize.id,
          name: prize.name,
          quantity: prize.quantity,
          awardedCount: prize._count.lucky_draws + winners.length,
          remainingCount: Math.max(
            0,
            prize.quantity - (prize._count.lucky_draws + winners.length),
          ),
        },
        winners,
      },
      message: `สุ่มผู้โชคดีสำเร็จ ${winners.length} คน`,
    };
  }

  async listWinners(prizeId?: number) {
    const draws = await this.prisma.lucky_draws.findMany({
      where: prizeId ? { prize_id: prizeId } : undefined,
      orderBy: [{ drawn_at: 'desc' }, { id: 'desc' }],
      include: {
        lucky_prizes: { select: { id: true, name: true } },
        users_lucky_draws_user_idTousers: {
          select: {
            id: true,
            employee_id: true,
            name: true,
            departments: { select: { name: true } },
          },
        },
        rooms: { select: { id: true, code: true, title: true } },
        users_lucky_draws_drawn_by_user_idTousers: {
          select: { id: true, name: true },
        },
      },
    });

    const onlineIds = new Set(this.gameGateway.getOnlineUserIds());

    return {
      data: draws.map((draw) => ({
        drawId: draw.id,
        userId: draw.users_lucky_draws_user_idTousers.id,
        employeeId: draw.users_lucky_draws_user_idTousers.employee_id ?? '-',
        fullName: draw.users_lucky_draws_user_idTousers.name ?? 'ไม่ระบุชื่อ',
        department:
          draw.users_lucky_draws_user_idTousers.departments?.name ??
          'ไม่ระบุแผนก',
        prizeId: draw.lucky_prizes.id,
        prizeName: draw.lucky_prizes.name,
        roomCode: draw.rooms?.code ?? null,
        roomTitle: draw.rooms?.title ?? null,
        eligibilitySource: draw.eligibility_source,
        status: draw.status,
        isOnline: onlineIds.has(draw.users_lucky_draws_user_idTousers.id),
        drawnByName:
          draw.users_lucky_draws_drawn_by_user_idTousers?.name ?? 'ผู้ดูแลระบบ',
        drawnAt: draw.drawn_at.toISOString(),
      })),
    };
  }

  async cancelWinner(drawId: number) {
    const existing = await this.prisma.lucky_draws.findUnique({
      where: { id: drawId },
    });

    if (!existing) {
      throw new NotFoundException('ไม่พบรายการผู้โชคดีที่ต้องการยกเลิก');
    }

    if (existing.status === 'cancelled') {
      return {
        data: { drawId, status: 'cancelled' as const },
        message: 'รายการนี้ถูกยกเลิกไปแล้ว',
      };
    }

    await this.prisma.lucky_draws.update({
      where: { id: drawId },
      data: { status: 'cancelled' },
    });

    return {
      data: { drawId, status: 'cancelled' as const },
      message: 'ยกเลิกผลรางวัลและคืนสิทธิ์เรียบร้อยแล้ว',
    };
  }

  async cancelWinnersBatch(drawIds: number[]) {
    const uniqueIds = Array.from(new Set(drawIds));
    if (uniqueIds.length === 0) {
      return {
        data: { cancelledCount: 0, drawIds: [] as number[] },
        message: 'ไม่มีรายการที่ต้องยกเลิก',
      };
    }

    const result = await this.prisma.lucky_draws.updateMany({
      where: {
        id: { in: uniqueIds },
        status: { not: 'cancelled' },
      },
      data: { status: 'cancelled' },
    });

    return {
      data: { cancelledCount: result.count, drawIds: uniqueIds },
      message: `ยกเลิกและคืนสิทธิ์รางวัลเรียบร้อยแล้ว ${result.count} รายการ`,
    };
  }

  async resetDraws(prizeId?: number) {
    const result = await this.prisma.lucky_draws.deleteMany({
      where: prizeId ? { prize_id: prizeId } : undefined,
    });

    return {
      data: { deletedCount: result.count },
      message: prizeId
        ? 'รีเซ็ตประวัติการสุ่มของรางวัลนี้เรียบร้อยแล้ว'
        : 'รีเซ็ตประวัติการสุ่มทั้งหมดเรียบร้อยแล้ว',
    };
  }

  private async resolveDepartmentId(
    departmentName?: string,
  ): Promise<number | null> {
    const clean = departmentName?.trim();
    if (!clean || clean === 'ไม่ระบุแผนก') {
      return null;
    }

    const existing = await this.prisma.departments.findFirst({
      where: { name: clean },
      select: { id: true },
    });
    if (existing) {
      return existing.id;
    }

    const created = await this.prisma.departments.create({
      data: { name: clean },
      select: { id: true },
    });
    return created.id;
  }

  private async generateUniqueEmployeeId(): Promise<string> {
    for (let attempt = 0; attempt < 20; attempt++) {
      const candidate = `LD${String(randomInt(100000, 999999))}`;
      const exists = await this.prisma.users.findUnique({
        where: { employee_id: candidate },
        select: { id: true },
      });
      if (!exists) {
        return candidate;
      }
    }
    return `LD${String(Date.now()).slice(-8)}`;
  }

  async createParticipant(dto: CreateParticipantDto) {
    const cleanName = dto.fullName.trim();
    if (!cleanName) {
      throw new BadRequestException('กรุณากรอกชื่อ-นามสกุล');
    }

    const rawEmpId = dto.employeeId?.trim();
    if (rawEmpId) {
      const duplicate = await this.prisma.users.findUnique({
        where: { employee_id: rawEmpId },
        select: { id: true },
      });
      if (duplicate) {
        throw new ConflictException(`รหัสพนักงาน "${rawEmpId}" มีอยู่ในระบบแล้ว`);
      }
    }

    const employeeId = rawEmpId || (await this.generateUniqueEmployeeId());
    const departmentId = await this.resolveDepartmentId(dto.department);

    const created = await this.prisma.users.create({
      data: {
        employee_id: employeeId,
        name: cleanName,
        department_id: departmentId,
        role: 'user',
      },
      include: {
        departments: { select: { name: true } },
      },
    });

    return {
      data: {
        id: created.id,
        employeeId: created.employee_id ?? '-',
        fullName: created.name ?? cleanName,
        department: created.departments?.name ?? 'ไม่ระบุแผนก',
        role: (created.role ?? 'user') as 'admin' | 'user',
      },
      message: 'เพิ่มรายชื่อผู้มีสิทธิ์สำเร็จ',
    };
  }

  async updateParticipant(id: number, dto: UpdateParticipantDto) {
    const existing = await this.prisma.users.findUnique({
      where: { id },
      include: {
        departments: { select: { name: true } },
      },
    });

    if (!existing) {
      throw new NotFoundException('ไม่พบรายชื่อผู้มีสิทธิ์ที่ต้องการแก้ไข');
    }

    let nextEmployeeId: string | undefined;
    if (dto.employeeId !== undefined) {
      const trimmedId = dto.employeeId.trim();
      if (!trimmedId) {
        throw new BadRequestException('กรุณากรอกรหัสพนักงาน');
      }
      if (trimmedId !== existing.employee_id) {
        const duplicate = await this.prisma.users.findUnique({
          where: { employee_id: trimmedId },
          select: { id: true },
        });
        if (duplicate && duplicate.id !== id) {
          throw new ConflictException(
            `รหัสพนักงาน "${trimmedId}" ถูกใช้งานโดยพนักงานคนอื่นแล้ว`,
          );
        }
      }
      nextEmployeeId = trimmedId;
    }

    let nextName: string | undefined;
    if (dto.fullName !== undefined) {
      const trimmedName = dto.fullName.trim();
      if (!trimmedName) {
        throw new BadRequestException('กรุณากรอกชื่อ-นามสกุล');
      }
      nextName = trimmedName;
    }

    const nextDepartmentId =
      dto.department !== undefined
        ? await this.resolveDepartmentId(dto.department)
        : undefined;

    const updated = await this.prisma.users.update({
      where: { id },
      data: {
        ...(nextEmployeeId !== undefined
          ? { employee_id: nextEmployeeId }
          : {}),
        ...(nextName !== undefined ? { name: nextName } : {}),
        ...(nextDepartmentId !== undefined
          ? { department_id: nextDepartmentId }
          : {}),
      },
      include: {
        departments: { select: { name: true } },
      },
    });

    return {
      data: {
        id: updated.id,
        employeeId: updated.employee_id ?? '-',
        fullName: updated.name ?? '-',
        department: updated.departments?.name ?? 'ไม่ระบุแผนก',
        role: (updated.role ?? 'user') as 'admin' | 'user',
      },
      message: 'อัปเดตข้อมูลรายชื่อสำเร็จ',
    };
  }

  async deleteParticipant(id: number) {
    const existing = await this.prisma.users.findUnique({
      where: { id },
      select: { id: true, role: true },
    });

    if (!existing) {
      throw new NotFoundException('ไม่พบรายชื่อที่ต้องการลบ');
    }

    if (existing.role === 'admin') {
      throw new BadRequestException('ไม่สามารถลบบัญชีผู้ดูแลระบบได้');
    }

    await this.prisma.users.delete({
      where: { id },
    });

    return {
      data: { id },
      message: 'ลบรายชื่อสำเร็จ',
    };
  }
}
