import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class AdminReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboard() {
    const [
      totalEmployees,
      onlineParticipants,
      totalRooms,
      openRoomsCount,
      quizSetsCount,
      totalDepartments,
      answersSummary,
      recentRoomsRaw,
      usersWithScores,
    ] = await Promise.all([
      this.prisma.users.count(),
      this.prisma.room_participants.findMany({
        where: { is_connected: true, left_at: null },
        distinct: ['user_id'],
        select: { user_id: true },
      }),
      this.prisma.rooms.count(),
      this.prisma.rooms.count({
        where: { status: { in: ['open', 'playing'] } },
      }),
      this.prisma.quiz_sets.count({
        where: { deleted_at: null },
      }),
      this.prisma.departments.count(),
      this.prisma.player_answers.groupBy({
        by: ['is_correct'],
        _count: { _all: true },
      }),
      this.prisma.rooms.findMany({
        take: 4,
        orderBy: { created_at: 'desc' },
        include: {
          quiz_set: {
            select: {
              title: true,
              default_time_sec: true,
              _count: {
                select: {
                  questions: { where: { deleted_at: null } },
                },
              },
            },
          },
          _count: {
            select: {
              participants: { where: { left_at: null } },
            },
          },
        },
      }),
      this.prisma.users.findMany({
        include: {
          departments: { select: { id: true, name: true } },
          room_participants: {
            select: {
              score: true,
              correct_count: true,
              answered_count: true,
              room: { select: { status: true } },
            },
          },
        },
      }),
    ]);

    const correctAnswers =
      answersSummary.find((row) => row.is_correct)?._count._all ?? 0;
    const totalAnswers = answersSummary.reduce(
      (sum, row) => sum + row._count._all,
      0,
    );
    const avgAccuracy =
      totalAnswers > 0 ? Math.round((correctAnswers / totalAnswers) * 100) : 0;

    const activeDepartmentIds = new Set<number>();
    const employeeRankings = usersWithScores
      .map((user) => {
        const sessions = user.room_participants.filter(
          (p) =>
            p.answered_count > 0 ||
            p.room.status === 'playing' ||
            p.room.status === 'finished',
        );
        if (sessions.length > 0 && user.department_id) {
          activeDepartmentIds.add(user.department_id);
        }

        const totalScore = sessions.reduce((sum, p) => sum + p.score, 0);
        const totalCorrect = sessions.reduce(
          (sum, p) => sum + p.correct_count,
          0,
        );
        const totalAnswered = sessions.reduce(
          (sum, p) => sum + p.answered_count,
          0,
        );

        return {
          id: user.id,
          employeeId: user.employee_id ?? '-',
          fullName: user.name ?? '-',
          department: user.departments?.name ?? 'ไม่ระบุแผนก',
          gamesPlayed: sessions.length,
          totalScore,
          avgAccuracy:
            totalAnswered > 0
              ? Math.round((totalCorrect / totalAnswered) * 100)
              : 0,
          role: (user.role ?? 'user') as 'admin' | 'user',
        };
      })
      .sort((a, b) => b.totalScore - a.totalScore || a.id - b.id)
      .slice(0, 4);

    const recentRooms = recentRoomsRaw.map((room) => ({
      id: room.id,
      code: room.code,
      title: room.title,
      description: room.description ?? '',
      quizSetId: room.quiz_set_id,
      quizSet: room.quiz_set.title,
      players: room._count.participants,
      maxPlayers: room.max_players,
      rounds: room.quiz_set._count.questions,
      timePerQuestion: room.time_per_question ?? room.quiz_set.default_time_sec,
      status: room.status,
      isLocked: room.is_locked,
      coverTheme: room.cover_theme ?? 'navy',
      icon: room.icon ?? 'sparkles',
      createdAt: room.created_at.toISOString(),
    }));

    return {
      data: {
        totalEmployees,
        onlineNow: onlineParticipants.length,
        totalRooms,
        openRoomsCount,
        quizSetsCount,
        avgAccuracy,
        totalDepartments,
        participatingDepartmentsCount: activeDepartmentIds.size,
        recentRooms,
        topEmployees: employeeRankings,
      },
    };
  }

  async getDepartmentScores() {
    const departments = await this.prisma.departments.findMany({
      include: {
        users: {
          select: {
            id: true,
            room_participants: {
              select: {
                score: true,
                correct_count: true,
                answered_count: true,
                room: { select: { status: true } },
              },
            },
          },
        },
      },
      orderBy: { id: 'asc' },
    });

    const data = departments
      .map((dept) => {
        let totalScore = 0;
        let totalCorrect = 0;
        let totalAnswered = 0;
        let sessionCount = 0;
        let activeMembers = 0;

        for (const user of dept.users) {
          const sessions = user.room_participants.filter(
            (p) =>
              p.answered_count > 0 ||
              p.room.status === 'playing' ||
              p.room.status === 'finished',
          );
          if (sessions.length > 0) {
            activeMembers += 1;
          }
          for (const session of sessions) {
            sessionCount += 1;
            totalScore += session.score;
            totalCorrect += session.correct_count;
            totalAnswered += session.answered_count;
          }
        }

        const avgScore =
          sessionCount > 0 ? Math.round(totalScore / sessionCount) : 0;
        const rate =
          totalAnswered > 0
            ? Math.round((totalCorrect / totalAnswered) * 100)
            : 0;

        return {
          id: dept.id,
          name: dept.name ?? 'ไม่ระบุแผนก',
          members: dept.users.length,
          activeMembers,
          avgScore,
          rate,
        };
      })
      .sort((a, b) => b.avgScore - a.avgScore || b.rate - a.rate);

    return { data };
  }
}
