import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

interface FindEmployeesParams {
  search?: string;
  page?: number;
  limit?: number;
}

@Injectable()
export class AdminEmployeesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(params: FindEmployeesParams = {}) {
    const trimmedSearch = params.search?.trim();
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(100, Math.max(1, params.limit ?? 10));

    const users = await this.prisma.users.findMany({
      where: trimmedSearch
        ? {
            OR: [
              { name: { contains: trimmedSearch } },
              { employee_id: { contains: trimmedSearch } },
              { departments: { name: { contains: trimmedSearch } } },
            ],
          }
        : undefined,
      include: {
        departments: {
          select: { id: true, name: true },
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
      },
      orderBy: { id: 'asc' },
    });

    const formatted = users
      .map((user) => {
        const playedSessions = user.room_participants.filter(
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
          totalAnswered > 0
            ? Math.round((totalCorrect / totalAnswered) * 100)
            : 0;

        return {
          id: user.id,
          employeeId: user.employee_id ?? '-',
          fullName: user.name ?? '-',
          department: user.departments?.name ?? 'ไม่ระบุแผนก',
          gamesPlayed,
          totalScore,
          avgAccuracy,
          role: (user.role ?? 'user') as 'admin' | 'user',
        };
      })
      .sort((a, b) => b.totalScore - a.totalScore || a.id - b.id);

    const total = formatted.length;
    const total_page = Math.ceil(total / limit);
    const startIndex = (page - 1) * limit;
    const data = formatted.slice(startIndex, startIndex + limit);

    return {
      data,
      pagination: {
        total: total,
        page: page,
        limit: limit,
        total_page: total_page,
      },
    };
  }
}
