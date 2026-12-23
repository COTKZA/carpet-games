import { Injectable, NotFoundException } from '@nestjs/common';
import { createRoomJoinQr } from '../../admin/shared/qr-code.util.js';
import { PrismaService } from '../../prisma/prisma.service.js';

const STATUS_PRIORITY: Record<string, number> = {
  open: 0,
  playing: 1,
  upcoming: 2,
  finished: 3,
};

@Injectable()
export class UsersRoomsService {
  constructor(private readonly prisma: PrismaService) {}

  private normalizeCode(code: string) {
    return code.trim().toUpperCase();
  }

  async findAvailableRooms() {
    const rooms = await this.prisma.rooms.findMany({
      where: {
        status: { in: ['open', 'upcoming', 'playing'] },
      },
      include: {
        quiz_set: {
          select: {
            title: true,
            default_time_sec: true,
            questions: {
              where: { deleted_at: null },
              select: { id: true, time_limit_sec: true },
            },
          },
        },
        _count: {
          select: {
            participants: { where: { left_at: null } },
          },
        },
      },
      orderBy: { created_at: 'desc' },
    });

    const formatted = rooms
      .map((room) => {
        const rounds = room.quiz_set.questions.length;
        const timePerQuestion =
          room.time_per_question ?? room.quiz_set.default_time_sec;
        const totalSeconds =
          rounds > 0
            ? room.quiz_set.questions.reduce(
                (sum, q) => sum + (room.time_per_question ?? q.time_limit_sec),
                0,
              )
            : 0;
        const estimatedMinutes = Math.max(1, Math.ceil(totalSeconds / 60));

        return {
          id: room.id,
          code: room.code,
          title: room.title,
          description: room.description ?? '',
          quizSet: room.quiz_set.title,
          players: room._count.participants,
          maxPlayers: room.max_players,
          rounds,
          timePerQuestion,
          estimatedMinutes,
          status: room.status,
          isLocked: room.is_locked,
          coverTheme: room.cover_theme ?? 'navy',
          icon: (room.icon ?? 'sparkles') as
            | 'sparkles'
            | 'shield'
            | 'zap'
            | 'palette',
          createdAt: room.created_at.toISOString(),
        };
      })
      .sort(
        (a, b) =>
          (STATUS_PRIORITY[a.status] ?? 9) - (STATUS_PRIORITY[b.status] ?? 9),
      );

    return { data: formatted };
  }

  async findRoomByCode(rawCode: string, currentUserId: number) {
    const code = this.normalizeCode(rawCode);

    const room = await this.prisma.rooms.findUnique({
      where: { code },
      include: {
        quiz_set: {
          select: {
            id: true,
            title: true,
            default_time_sec: true,
            questions: {
              where: { deleted_at: null },
              orderBy: [{ order_no: 'asc' }, { id: 'asc' }],
              select: { id: true, time_limit_sec: true },
            },
          },
        },
        participants: {
          where: { left_at: null },
          orderBy: { joined_at: 'asc' },
          include: {
            user: {
              select: {
                id: true,
                employee_id: true,
                name: true,
                role: true,
                departments: { select: { name: true } },
              },
            },
          },
        },
      },
    });

    if (!room) {
      throw new NotFoundException('ไม่พบห้องเล่นเกมนี้');
    }

    const rounds = room.quiz_set.questions.length;
    const totalSeconds = room.quiz_set.questions.reduce(
      (sum, q) => sum + (room.time_per_question ?? q.time_limit_sec),
      0,
    );
    const estimatedMinutes = Math.max(1, Math.ceil(totalSeconds / 60));

    return {
      data: {
        id: room.id,
        code: room.code,
        title: room.title,
        description: room.description ?? '',
        quizSet: room.quiz_set.title,
        rounds,
        timePerQuestion:
          room.time_per_question ?? room.quiz_set.default_time_sec,
        estimatedMinutes,
        maxPlayers: room.max_players,
        status: room.status,
        isLocked: room.is_locked,
        currentQuestionIndex: room.current_question_index,
        playerCount: room.participants.length,
        players: room.participants.map((p) => ({
          id: p.id,
          userId: p.user.id,
          employeeId: p.user.employee_id ?? '-',
          name: p.user.name ?? 'ไม่ระบุชื่อ',
          department: p.user.departments?.name ?? 'ไม่ระบุแผนก',
          role: (p.user.role ?? 'user') as 'admin' | 'user',
          isConnected: p.is_connected,
          isCurrentUser: p.user.id === currentUserId,
        })),
      },
    };
  }

  async getJoinQr(rawCode: string, rawBaseUrl?: string) {
    const room = await this.prisma.rooms.findUnique({
      where: { code: this.normalizeCode(rawCode) },
      select: { code: true, title: true },
    });

    if (!room) {
      throw new NotFoundException('ไม่พบห้องเล่นเกมนี้');
    }

    return { data: await createRoomJoinQr(room, rawBaseUrl) };
  }

  async getLeaderboard(rawCode: string, currentUserId: number) {
    const code = this.normalizeCode(rawCode);

    const room = await this.prisma.rooms.findUnique({
      where: { code },
      include: {
        quiz_set: {
          select: {
            questions: {
              where: { deleted_at: null },
              select: { id: true },
            },
          },
        },
        participants: {
          where: { left_at: null },
          orderBy: [
            { score: 'desc' },
            { correct_count: 'desc' },
            { joined_at: 'asc' },
          ],
          include: {
            user: {
              select: {
                id: true,
                name: true,
                departments: { select: { name: true } },
              },
            },
          },
        },
      },
    });

    if (!room) {
      throw new NotFoundException('ไม่พบห้องเล่นเกมนี้');
    }

    const totalQuestions = room.quiz_set.questions.length;
    const currentQuestionNumber = Math.min(
      room.current_question_index + 1,
      Math.max(1, totalQuestions),
    );

    return {
      data: {
        room: {
          id: room.id,
          code: room.code,
          title: room.title,
          status: room.status,
          currentQuestionNumber,
          totalQuestions,
          hasNextQuestion:
            room.status === 'playing' &&
            room.current_question_index + 1 < totalQuestions,
        },
        players: room.participants.map((p, index) => {
          const rank = index + 1;
          return {
            id: p.id,
            userId: p.user.id,
            rank,
            name: p.user.name ?? 'ไม่ระบุชื่อ',
            department: p.user.departments?.name ?? 'ไม่ระบุแผนก',
            score: p.score,
            correctCount: p.correct_count,
            answeredCount: p.answered_count,
            streak: p.current_streak,
            climbed: p.previous_rank !== null && rank < p.previous_rank,
            isCurrentUser: p.user.id === currentUserId,
          };
        }),
      },
    };
  }

  async getResult(rawCode: string, currentUserId: number) {
    const code = this.normalizeCode(rawCode);

    const room = await this.prisma.rooms.findUnique({
      where: { code },
      include: {
        quiz_set: {
          select: {
            questions: {
              where: { deleted_at: null },
              select: { id: true },
            },
          },
        },
        participants: {
          where: { left_at: null },
          orderBy: [
            { score: 'desc' },
            { correct_count: 'desc' },
            { joined_at: 'asc' },
          ],
          include: {
            user: {
              select: {
                id: true,
                name: true,
                departments: { select: { name: true } },
              },
            },
          },
        },
      },
    });

    if (!room) {
      throw new NotFoundException('ไม่พบห้องเล่นเกมนี้');
    }

    const totalQuestions = room.quiz_set.questions.length;
    const ranked = room.participants.map((p, index) => ({
      id: p.id,
      userId: p.user.id,
      rank: index + 1,
      name: p.user.name ?? 'ไม่ระบุชื่อ',
      department: p.user.departments?.name ?? 'ไม่ระบุแผนก',
      score: p.score,
      correctCount: p.correct_count,
      totalQuestions,
      isCurrentUser: p.user.id === currentUserId,
    }));

    return {
      data: {
        room: {
          id: room.id,
          code: room.code,
          title: room.title,
          status: room.status,
          totalQuestions,
          finishedAt: room.finished_at?.toISOString() ?? null,
        },
        podium: ranked.slice(0, 3),
        totalPlayers: ranked.length,
        myResult: ranked.find((r) => r.isCurrentUser) ?? null,
      },
    };
  }
}
