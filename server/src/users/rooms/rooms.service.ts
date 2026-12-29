import { Injectable, NotFoundException } from '@nestjs/common';
import { createRoomJoinQr } from '../../admin/shared/qr-code.util.js';
import type { Prisma } from '../../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import {
  formatLobbyPlayer,
  LOBBY_PLAYER_INCLUDE,
  PLAYER_LIST_LIMIT,
  RANK_ORDER,
  rankedAbove,
} from '../shared/participants.js';

const STATUS_PRIORITY: Record<string, number> = {
  open: 0,
  playing: 1,
  upcoming: 2,
  finished: 3,
};

const RANKED_PLAYER_INCLUDE = {
  user: {
    select: {
      id: true,
      name: true,
      departments: { select: { name: true } },
    },
  },
} satisfies Prisma.room_participantsInclude;

type RankedPlayer = Prisma.room_participantsGetPayload<{
  include: typeof RANKED_PLAYER_INCLUDE;
}>;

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
          orderBy: { id: 'desc' },
          take: PLAYER_LIST_LIMIT,
          include: LOBBY_PLAYER_INCLUDE,
        },
        _count: {
          select: { participants: { where: { left_at: null } } },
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
        playerCount: room._count.participants,
        players: room.participants
          .map((p) => ({
            ...formatLobbyPlayer(p),
            isCurrentUser: p.user.id === currentUserId,
          }))
          .reverse(),
      },
    };
  }

  /** ผู้เล่นที่เข้าห้องก่อน beforeId เรียงจากเข้าล่าสุด */
  async getPlayers(rawCode: string, beforeId?: number) {
    const room = await this.prisma.rooms.findUnique({
      where: { code: this.normalizeCode(rawCode) },
      select: { id: true },
    });

    if (!room) {
      throw new NotFoundException('ไม่พบห้องเล่นเกมนี้');
    }

    const rows = await this.prisma.room_participants.findMany({
      where: {
        room_id: room.id,
        left_at: null,
        ...(beforeId !== undefined && { id: { lt: beforeId } }),
      },
      orderBy: { id: 'desc' },
      take: PLAYER_LIST_LIMIT + 1,
      include: LOBBY_PLAYER_INCLUDE,
    });
    const players = rows.slice(0, PLAYER_LIST_LIMIT).map(formatLobbyPlayer);

    return {
      data: {
        players,
        nextBeforeId:
          rows.length > PLAYER_LIST_LIMIT ? players[players.length - 1].id : null,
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

  private async findRankedRoom(rawCode: string) {
    const room = await this.prisma.rooms.findUnique({
      where: { code: this.normalizeCode(rawCode) },
      include: {
        quiz_set: {
          select: {
            _count: { select: { questions: { where: { deleted_at: null } } } },
          },
        },
        _count: {
          select: { participants: { where: { left_at: null } } },
        },
      },
    });

    if (!room) {
      throw new NotFoundException('ไม่พบห้องเล่นเกมนี้');
    }

    return room;
  }

  private findRankedPlayers(roomId: number, skip: number, take: number) {
    return this.prisma.room_participants.findMany({
      where: { room_id: roomId, left_at: null },
      orderBy: RANK_ORDER,
      skip,
      take,
      include: RANKED_PLAYER_INCLUDE,
    });
  }

  private async findMyRank(roomId: number, userId: number) {
    const me = await this.prisma.room_participants.findUnique({
      where: { room_id_user_id: { room_id: roomId, user_id: userId } },
      include: RANKED_PLAYER_INCLUDE,
    });
    if (!me || me.left_at !== null) return null;

    const above = await this.prisma.room_participants.count({
      where: { room_id: roomId, left_at: null, ...rankedAbove(me) },
    });
    return { player: me, rank: above + 1 };
  }

  async getLeaderboard(rawCode: string, currentUserId: number, offset = 0) {
    const room = await this.findRankedRoom(rawCode);
    const [players, mine] = await Promise.all([
      this.findRankedPlayers(room.id, offset, PLAYER_LIST_LIMIT),
      this.findMyRank(room.id, currentUserId),
    ]);

    const totalQuestions = room.quiz_set._count.questions;
    const currentQuestionNumber = Math.min(
      room.current_question_index + 1,
      Math.max(1, totalQuestions),
    );
    const formatEntry = (p: RankedPlayer, rank: number) => ({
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
    });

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
        totalPlayers: room._count.participants,
        players: players.map((p, index) => formatEntry(p, offset + index + 1)),
        myEntry: mine ? formatEntry(mine.player, mine.rank) : null,
      },
    };
  }

  async getResult(rawCode: string, currentUserId: number) {
    const room = await this.findRankedRoom(rawCode);
    const [podium, mine] = await Promise.all([
      this.findRankedPlayers(room.id, 0, 3),
      this.findMyRank(room.id, currentUserId),
    ]);

    const totalQuestions = room.quiz_set._count.questions;
    const formatWinner = (p: RankedPlayer, rank: number) => ({
      id: p.id,
      userId: p.user.id,
      rank,
      name: p.user.name ?? 'ไม่ระบุชื่อ',
      department: p.user.departments?.name ?? 'ไม่ระบุแผนก',
      score: p.score,
      correctCount: p.correct_count,
      totalQuestions,
      isCurrentUser: p.user.id === currentUserId,
    });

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
        podium: podium.map((p, index) => formatWinner(p, index + 1)),
        totalPlayers: room._count.participants,
        myResult: mine ? formatWinner(mine.player, mine.rank) : null,
      },
    };
  }
}
