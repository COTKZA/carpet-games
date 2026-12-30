import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { Prisma } from '../../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { CreateEmployeeDto } from './dto/create-employee.dto.js';
import type { UpdateEmployeeDto } from './dto/update-employee.dto.js';

interface FindEmployeesParams {
  search?: string;
  department?: string;
  seating?: 'all' | 'assigned' | 'unassigned';
  page?: number;
  limit?: number;
}

interface UserWithStats {
  id: number;
  employee_id: string | null;
  name: string | null;
  role: 'admin' | 'user' | null;
  departments: { id: number; name: string | null } | null;
  table_seat?: {
    seat_no: number;
    checked_in_at: Date | null;
    table: { code: string };
  } | null;
  room_participants?: {
    score: number;
    correct_count: number;
    answered_count: number;
    room: { status: string };
  }[];
}

const EMPLOYEE_STATS_INCLUDE = {
  departments: {
    select: { id: true, name: true },
  },
  table_seat: {
    select: {
      seat_no: true,
      checked_in_at: true,
      table: {
        select: { code: true },
      },
    },
  },
  room_participants: {
    select: {
      score: true,
      correct_count: true,
      answered_count: true,
      room: {
        select: { status: true },
      },
    },
  },
} as const;

@Injectable()
export class AdminEmployeesService {
  constructor(private readonly prisma: PrismaService) {}

  private formatEmployeeRecord(user: UserWithStats) {
    const participants = user.room_participants ?? [];
    const playedSessions = participants.filter(
      (p) =>
        p.answered_count > 0 ||
        p.room.status === 'playing' ||
        p.room.status === 'finished',
    );

    const gamesPlayed = playedSessions.length;
    const totalScore = playedSessions.reduce((sum, p) => sum + p.score, 0);
    const totalCorrect = playedSessions.reduce(
      (sum, p) => sum + p.correct_count,
      0,
    );
    const totalAnswered = playedSessions.reduce(
      (sum, p) => sum + p.answered_count,
      0,
    );
    const avgAccuracy =
      totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

    return {
      id: user.id,
      employeeId: user.employee_id ?? '-',
      fullName: user.name ?? '-',
      department: user.departments?.name ?? 'ไม่ระบุแผนก',
      tableCode: user.table_seat?.table.code ?? null,
      seatNo: user.table_seat?.seat_no ?? null,
      isCheckedIn: Boolean(user.table_seat?.checked_in_at),
      gamesPlayed,
      totalScore,
      avgAccuracy,
      role: (user.role ?? 'user') as 'admin' | 'user',
    };
  }

  private isPrismaUniqueConstraintError(error: unknown): boolean {
    return (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      (error as { code?: unknown }).code === 'P2002'
    );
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

  async findAll(params: FindEmployeesParams = {}) {
    const trimmedSearch = params.search?.trim();
    const trimmedDepartment = params.department?.trim();
    const seating = params.seating ?? 'all';
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(100, Math.max(1, params.limit ?? 10));

    const conditions: Prisma.usersWhereInput[] = [];

    if (trimmedSearch) {
      conditions.push({
        OR: [
          { name: { contains: trimmedSearch } },
          { employee_id: { contains: trimmedSearch } },
          { departments: { name: { contains: trimmedSearch } } },
          { table_seat: { is: { table: { code: { contains: trimmedSearch } } } } },
        ],
      });
    }

    if (trimmedDepartment && trimmedDepartment.toLowerCase() !== 'all') {
      if (trimmedDepartment === 'ไม่ระบุแผนก') {
        conditions.push({
          OR: [
            { department_id: null },
            { departments: { is: { name: null } } },
            { departments: { is: { name: '' } } },
          ],
        });
      } else {
        conditions.push({
          departments: { is: { name: trimmedDepartment } },
        });
      }
    }

    if (seating === 'assigned') {
      conditions.push({ table_seat: { isNot: null } });
    } else if (seating === 'unassigned') {
      conditions.push({ table_seat: { is: null } });
    }

    const where: Prisma.usersWhereInput | undefined =
      conditions.length > 0 ? { AND: conditions } : undefined;

    const users = await this.prisma.users.findMany({
      where,
      include: EMPLOYEE_STATS_INCLUDE,
      orderBy: { id: 'asc' },
    });

    const formatted = users
      .map((user) => this.formatEmployeeRecord(user))
      .sort((a, b) => b.totalScore - a.totalScore || a.id - b.id);

    const total = formatted.length;
    const total_page = Math.ceil(total / limit);
    const startIndex = (page - 1) * limit;
    const data = formatted.slice(startIndex, startIndex + limit);

    return {
      data,
      pagination: {
        total,
        page,
        limit,
        total_page,
      },
    };
  }

  async listDepartments() {
    const departments = await this.prisma.departments.findMany({
      where: {
        name: { not: null },
      },
      select: {
        id: true,
        name: true,
      },
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
    });

    const data = departments
      .map((dept) => ({
        id: dept.id,
        name: dept.name?.trim() ?? '',
      }))
      .filter((dept) => dept.name.length > 0);

    return { data };
  }

  async create(dto: CreateEmployeeDto) {
    const cleanEmployeeId = dto.employeeId.trim();
    if (!cleanEmployeeId) {
      throw new BadRequestException('กรุณากรอกรหัสพนักงาน');
    }
    if (cleanEmployeeId.length > 7) {
      throw new BadRequestException('รหัสพนักงานต้องเป็นตัวเลขไม่เกิน 7 ตัว');
    }

    const cleanName = dto.fullName.trim();
    if (!cleanName) {
      throw new BadRequestException('กรุณากรอกชื่อ-นามสกุล');
    }

    const duplicate = await this.prisma.users.findUnique({
      where: { employee_id: cleanEmployeeId },
      select: { id: true },
    });
    if (duplicate) {
      throw new ConflictException(
        `รหัสพนักงาน "${cleanEmployeeId}" มีอยู่ในระบบแล้ว`,
      );
    }

    const departmentId = await this.resolveDepartmentId(dto.department);
    const role = dto.role ?? 'user';

    try {
      const created = await this.prisma.users.create({
        data: {
          employee_id: cleanEmployeeId,
          name: cleanName,
          department_id: departmentId,
          role,
        },
        include: {
          departments: {
            select: { id: true, name: true },
          },
        },
      });

      return {
        data: this.formatEmployeeRecord(created),
        message: 'เพิ่มพนักงานสำเร็จ',
      };
    } catch (error) {
      if (this.isPrismaUniqueConstraintError(error)) {
        throw new ConflictException(
          `รหัสพนักงาน "${cleanEmployeeId}" มีอยู่ในระบบแล้ว`,
        );
      }
      throw error;
    }
  }

  async update(id: number, dto: UpdateEmployeeDto, currentUserId: number) {
    const existing = await this.prisma.users.findUnique({
      where: { id },
      select: {
        id: true,
        employee_id: true,
        role: true,
      },
    });

    if (!existing) {
      throw new NotFoundException('ไม่พบข้อมูลพนักงานที่ต้องการแก้ไข');
    }

    let nextEmployeeId: string | undefined;
    if (dto.employeeId !== undefined) {
      const trimmedId = dto.employeeId.trim();
      if (!trimmedId) {
        throw new BadRequestException('กรุณากรอกรหัสพนักงาน');
      }
      if (trimmedId.length > 7) {
        throw new BadRequestException('รหัสพนักงานต้องเป็นตัวเลขไม่เกิน 7 ตัว');
      }
      if (trimmedId !== existing.employee_id) {
        const duplicate = await this.prisma.users.findUnique({
          where: { employee_id: trimmedId },
          select: { id: true },
        });
        if (duplicate && duplicate.id !== id) {
          throw new ConflictException(
            `รหัสพนักงาน "${trimmedId}" มีอยู่ในระบบแล้ว`,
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

    if (dto.role !== undefined) {
      if (id === currentUserId && dto.role === 'user') {
        throw new BadRequestException('ไม่สามารถลดสิทธิ์บัญชีของตัวเองได้');
      }

      if ((existing.role ?? 'user') === 'admin' && dto.role === 'user') {
        const adminCount = await this.prisma.users.count({
          where: { role: 'admin' },
        });
        if (adminCount <= 1) {
          throw new BadRequestException(
            'ต้องมีผู้ดูแลระบบอย่างน้อย 1 คนในระบบ',
          );
        }
      }
    }

    const nextDepartmentId =
      dto.department !== undefined
        ? await this.resolveDepartmentId(dto.department)
        : undefined;

    try {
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
          ...(dto.role !== undefined ? { role: dto.role } : {}),
        },
        include: EMPLOYEE_STATS_INCLUDE,
      });

      return {
        data: this.formatEmployeeRecord(updated),
        message: 'อัปเดตข้อมูลพนักงานสำเร็จ',
      };
    } catch (error) {
      if (this.isPrismaUniqueConstraintError(error) && nextEmployeeId) {
        throw new ConflictException(
          `รหัสพนักงาน "${nextEmployeeId}" มีอยู่ในระบบแล้ว`,
        );
      }
      throw error;
    }
  }

  async remove(id: number, currentUserId: number) {
    const existing = await this.prisma.users.findUnique({
      where: { id },
      select: {
        id: true,
        role: true,
      },
    });

    if (!existing) {
      throw new NotFoundException('ไม่พบข้อมูลพนักงานที่ต้องการลบ');
    }

    if (id === currentUserId) {
      throw new BadRequestException(
        'ไม่สามารถลบบัญชีของตัวเองที่กำลังใช้งานอยู่ได้',
      );
    }

    if ((existing.role ?? 'user') === 'admin') {
      const adminCount = await this.prisma.users.count({
        where: { role: 'admin' },
      });
      if (adminCount <= 1) {
        throw new BadRequestException('ต้องมีผู้ดูแลระบบอย่างน้อย 1 คนในระบบ');
      }
    }

    await this.prisma.$transaction([
      this.prisma.quiz_sets.updateMany({
        where: { created_by: id },
        data: { created_by: null },
      }),
      this.prisma.rooms.updateMany({
        where: { host_user_id: id },
        data: { host_user_id: null },
      }),
      this.prisma.lucky_draws.updateMany({
        where: { drawn_by_user_id: id },
        data: { drawn_by_user_id: null },
      }),
      this.prisma.users.delete({
        where: { id },
      }),
    ]);

    return {
      data: { id },
      message: 'ลบพนักงานสำเร็จ',
    };
  }
}
