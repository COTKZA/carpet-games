import { Injectable } from '@nestjs/common';
import { Prisma } from '../../../generated/prisma/client.js';
import type { jwtUser } from '../../auth/interfaces/jwt-user.interface.js';
import { PrismaService } from '../../prisma/prisma.service.js';

export interface LobbyPlayerPayload {
  id: number;
  userId: number;
  employeeId: string;
  name: string;
  department: string;
  role: 'admin' | 'user';
  isConnected: boolean;
}

export interface LobbyPayload {
  room: {
    id: number;
    code: string;
    title: string;
    quizSet: string;
    rounds: number;
    timePerQuestion: number;
    estimatedMinutes: number;
    maxPlayers: number | null;
    status: 'upcoming' | 'open' | 'playing' | 'finished';
    isLocked: boolean;
    currentQuestionIndex: number;
  };
  playerCount: number;
  players: LobbyPlayerPayload[];
}

export interface LiveQuestionPayload {
  code: string;
  roomTitle: string;
  questionIndex: number;
  questionNumber: number;
  totalQuestions: number;
  question: {
    id: number;
    text: string;
    imageUrl: string | null;
    timeLimitSec: number;
    choices: {
      id: number;
      choiceIndex: number;
      text: string;
    }[];
  };
  questionStartedAt: string;
  serverNow: string;
  answersCount: number;
  totalPlayers: number;
}

export interface AnswerAckPayload {
  questionId: number;
  choiceId: number;
}

export interface QuestionCorrectPlayerPayload {
  userId: number;
  name: string;
  department: string;
  pointsEarned: number;
  responseTimeMs: number;
  streak: number;
}

export interface QuestionPlayerResultPayload {
  userId: number;
  choiceId: number | null;
  isCorrect: boolean;
  pointsEarned: number;
  responseTimeMs: number | null;
  streak: number;
}

export interface LeaderboardEntryPayload {
  id: number;
  userId: number;
  rank: number;
  name: string;
  department: string;
  score: number;
  correctCount: number;
  answeredCount: number;
  streak: number;
  climbed: boolean;
}

export interface QuestionEndedPayload {
  code: string;
  roomTitle: string;
  questionId: number;
  questionNumber: number;
  totalQuestions: number;
  correctChoiceId: number | null;
  choiceStats: { choiceId: number; count: number }[];
  correctCount: number;
  correctPlayers: QuestionCorrectPlayerPayload[];
  playerResults: QuestionPlayerResultPayload[];
  totalPlayers: number;
  leaderboard: LeaderboardEntryPayload[];
  hasNextQuestion: boolean;
}

export interface ScoreboardPayload {
  code: string;
  roomTitle: string;
  questionNumber: number;
  totalQuestions: number;
  leaderboard: LeaderboardEntryPayload[];
  hasNextQuestion: boolean;
  countdownSec?: number;
  autoAdvanceAt?: string;
  serverNow?: string;
}

export interface GameFinishedPodiumEntry {
  id: number;
  userId: number;
  rank: number;
  name: string;
  department: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  isCurrentUser: boolean;
}

export interface GameFinishedResultPayload {
  room: {
    id: number;
    code: string;
    title: string;
    status: 'finished';
    totalQuestions: number;
    finishedAt: string | null;
  };
  podium: GameFinishedPodiumEntry[];
  totalPlayers: number;
}

interface ActiveQuestionCache {
  roomId: number;
  code: string;
  questionId: number;
  basePoints: number;
  timeLimitSec: number;
  questionStartedAt: Date;
  choicesMap: Map<number, { id: number; isCorrect: boolean }>;
  answeredParticipantIds: Set<number>;
  expectedParticipantIds: Set<number>;
  totalPlayers: number;
}

const TOP_CORRECT_PLAYERS_LIMIT = 20;

function isPrismaUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: unknown }).code === 'P2002'
  );
}

@Injectable()
export class GameService {
  private readonly activeQuestions = new Map<string, ActiveQuestionCache>();

  constructor(private readonly prisma: PrismaService) {}

  clearActiveQuestionCache(rawCode: string): void {
    this.activeQuestions.delete(this.normalizeCode(rawCode));
  }

  private buildExpectedParticipantIds(
    participants: {
      id: number;
      is_connected: boolean;
      user: { role: string | null };
    }[],
  ): Set<number> {
    const connected = participants.filter((p) => p.is_connected);
    const connectedNonAdmins = connected.filter(
      (p) => p.user.role !== 'admin',
    );
    const pool =
      connectedNonAdmins.length > 0 ? connectedNonAdmins : connected;
    return new Set(pool.map((p) => p.id));
  }

  private setActiveQuestionCache(params: {
    roomId: number;
    code: string;
    questionId: number;
    basePoints: number;
    timeLimitSec: number;
    questionStartedAt: Date;
    choices: { id: number; is_correct: boolean }[];
    participants: {
      id: number;
      is_connected: boolean;
      user: { role: string | null };
    }[];
    answeredParticipantIds?: Iterable<number>;
  }): ActiveQuestionCache {
    const cache: ActiveQuestionCache = {
      roomId: params.roomId,
      code: params.code,
      questionId: params.questionId,
      basePoints: params.basePoints,
      timeLimitSec: params.timeLimitSec,
      questionStartedAt: params.questionStartedAt,
      choicesMap: new Map(
        params.choices.map((c) => [
          c.id,
          { id: c.id, isCorrect: c.is_correct },
        ]),
      ),
      answeredParticipantIds: new Set(params.answeredParticipantIds ?? []),
      expectedParticipantIds: this.buildExpectedParticipantIds(
        params.participants,
      ),
      totalPlayers: params.participants.length,
    };
    this.activeQuestions.set(params.code, cache);
    return cache;
  }

  private async loadActiveQuestionCache(
    code: string,
  ): Promise<ActiveQuestionCache | null> {
    const room = await this.prisma.rooms.findUnique({
      where: { code },
      include: {
        quiz_set: {
          include: {
            questions: {
              where: { deleted_at: null },
              orderBy: [{ order_no: 'asc' }, { id: 'asc' }],
              include: {
                choices: true,
              },
            },
          },
        },
        participants: {
          where: { left_at: null },
          select: {
            id: true,
            is_connected: true,
            user: {
              select: { role: true },
            },
          },
        },
      },
    });

    if (!room || room.status !== 'playing') {
      return null;
    }

    const activeQuestion = room.quiz_set.questions[room.current_question_index];
    if (!activeQuestion) {
      return null;
    }

    const answeredRecords = await this.prisma.player_answers.findMany({
      where: {
        room_id: room.id,
        question_id: activeQuestion.id,
      },
      select: { participant_id: true },
    });

    return this.setActiveQuestionCache({
      roomId: room.id,
      code: room.code,
      questionId: activeQuestion.id,
      basePoints: activeQuestion.base_points,
      timeLimitSec: room.time_per_question ?? activeQuestion.time_limit_sec,
      questionStartedAt: room.question_started_at ?? new Date(),
      choices: activeQuestion.choices,
      participants: room.participants,
      answeredParticipantIds: answeredRecords.map((r) => r.participant_id),
    });
  }

  private buildBulkRankUpdateQueries(
    column: 'final_rank' | 'previous_rank',
    rankedParticipantIds: number[],
  ) {
    const queries: ReturnType<PrismaService['$executeRaw']>[] = [];
    const columnSql = Prisma.raw(column);
    const chunkSize = 500;

    for (
      let offset = 0;
      offset < rankedParticipantIds.length;
      offset += chunkSize
    ) {
      const chunk = rankedParticipantIds.slice(offset, offset + chunkSize);
      const caseClauses = chunk.map(
        (id, idx) => Prisma.sql`WHEN ${id} THEN ${offset + idx + 1}`,
      );
      const query = Prisma.sql`
        UPDATE room_participants
        SET ${columnSql} = CASE id ${Prisma.join(caseClauses, ' ')} END
        WHERE id IN (${Prisma.join(chunk)})
      `;
      queries.push(this.prisma.$executeRaw(query));
    }

    return queries;
  }

  normalizeCode(code: string): string {
    return code.trim().toUpperCase();
  }

  calculateScore(params: {
    isCorrect: boolean;
    basePoints: number;
    responseTimeMs: number;
    timeLimitSec: number;
    currentStreak: number;
  }): { pointsEarned: number; nextStreak: number; multiplier: number } {
    if (!params.isCorrect) {
      return { pointsEarned: 0, nextStreak: 0, multiplier: 1 };
    }

    const totalMs = Math.max(1000, params.timeLimitSec * 1000);
    const clampedResponseMs = Math.min(
      Math.max(0, params.responseTimeMs),
      totalMs,
    );
    const remainingRatio = (totalMs - clampedResponseMs) / totalMs;
    const speedScore = Math.round(
      params.basePoints * (0.5 + 0.5 * remainingRatio),
    );
    const nextStreak = params.currentStreak + 1;
    const multiplier =
      nextStreak >= 4 ? 3 : nextStreak === 3 ? 2 : nextStreak === 2 ? 1.5 : 1;
    const pointsEarned = Math.round(speedScore * multiplier);

    return { pointsEarned, nextStreak, multiplier };
  }

  async getLobbyState(rawCode: string): Promise<LobbyPayload> {
    const code = this.normalizeCode(rawCode);

    const room = await this.prisma.rooms.findUnique({
      where: { code },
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
      throw new Error('ไม่พบห้องเล่นเกมนี้');
    }

    const rounds = room.quiz_set.questions.length;
    const timePerQuestion =
      room.time_per_question ?? room.quiz_set.default_time_sec;
    const totalSeconds = room.quiz_set.questions.reduce(
      (sum, q) => sum + (room.time_per_question ?? q.time_limit_sec),
      0,
    );
    const estimatedMinutes = Math.max(1, Math.ceil(totalSeconds / 60));

    return {
      room: {
        id: room.id,
        code: room.code,
        title: room.title,
        quizSet: room.quiz_set.title,
        rounds,
        timePerQuestion,
        estimatedMinutes,
        maxPlayers: room.max_players,
        status: room.status,
        isLocked: room.is_locked,
        currentQuestionIndex: room.current_question_index,
      },
      playerCount: room.participants.length,
      players: room.participants.map((p) => ({
        id: p.id,
        userId: p.user.id,
        employeeId: p.user.employee_id ?? '-',
        name: p.user.name ?? 'ไม่ระบุชื่อ',
        department: p.user.departments?.name ?? 'ไม่ระบุแผนก',
        role: (p.user.role ?? 'user') as 'admin' | 'user',
        isConnected: p.is_connected,
      })),
    };
  }

  private async upsertParticipant(
    roomId: number,
    userId: number,
  ): Promise<{ id: number }> {
    const where = { room_id_user_id: { room_id: roomId, user_id: userId } };
    const update = { is_connected: true, left_at: null };
    const select = { id: true };

    try {
      return await this.prisma.room_participants.upsert({
        where,
        update,
        create: { room_id: roomId, user_id: userId, is_connected: true },
        select,
      });
    } catch (error) {
      // คนเดียวกันเข้าห้องพร้อมกัน (หลายแท็บหรือต่อเน็ตใหม่) อีกคำขอเพิ่มแถวไปก่อนแล้ว
      if (!isPrismaUniqueConstraintError(error)) throw error;
      return this.prisma.room_participants.update({ where, data: update, select });
    }
  }

  async joinRoom(rawCode: string, user: jwtUser): Promise<LobbyPayload> {
    const code = this.normalizeCode(rawCode);

    const room = await this.prisma.rooms.findUnique({
      where: { code },
      include: {
        _count: {
          select: {
            participants: { where: { left_at: null } },
          },
        },
      },
    });

    if (!room) {
      throw new Error('ไม่พบห้องเล่นเกมนี้');
    }

    const existingParticipant = await this.prisma.room_participants.findUnique({
      where: {
        room_id_user_id: {
          room_id: room.id,
          user_id: user.id,
        },
      },
    });

    const isReturningActive =
      existingParticipant !== null && existingParticipant.left_at === null;

    if (room.status === 'finished') {
      return this.getLobbyState(code);
    }

    if (user.role !== 'admin' && !isReturningActive) {
      if (room.status === 'upcoming') {
        throw new Error('ห้องนี้ยังไม่เปิดให้เข้าร่วม');
      }
      if (room.status === 'playing') {
        throw new Error('เกมเริ่มไปแล้ว ไม่สามารถเข้าร่วมกลางคันได้');
      }
      if (room.is_locked) {
        throw new Error('ห้องนี้ถูกล็อกไม่ให้เข้าร่วมเพิ่มเติม');
      }
      if (
        room.max_players !== null &&
        room._count.participants >= room.max_players
      ) {
        throw new Error('ห้องนี้มีผู้เล่นเต็มแล้ว');
      }
    }

    const upserted = await this.upsertParticipant(room.id, user.id);

    const activeCache = this.activeQuestions.get(code);
    if (activeCache && user.role !== 'admin') {
      activeCache.expectedParticipantIds.add(upserted.id);
    }

    return this.getLobbyState(code);
  }

  async leaveRoom(rawCode: string, userId: number): Promise<LobbyPayload | null> {
    const code = this.normalizeCode(rawCode);

    const room = await this.prisma.rooms.findUnique({
      where: { code },
      select: { id: true, status: true },
    });

    if (!room) {
      return null;
    }

    const existing = await this.prisma.room_participants.findUnique({
      where: {
        room_id_user_id: {
          room_id: room.id,
          user_id: userId,
        },
      },
    });

    if (existing) {
      await this.prisma.room_participants.update({
        where: { id: existing.id },
        data: {
          is_connected: false,
          ...(room.status === 'open' || room.status === 'upcoming'
            ? { left_at: new Date() }
            : {}),
        },
      });
      this.activeQuestions.get(code)?.expectedParticipantIds.delete(existing.id);
    }

    return this.getLobbyState(code);
  }

  async markDisconnected(
    rawCode: string,
    userId: number,
  ): Promise<LobbyPayload | null> {
    const code = this.normalizeCode(rawCode);

    const room = await this.prisma.rooms.findUnique({
      where: { code },
      select: { id: true },
    });

    if (!room) {
      return null;
    }

    await this.prisma.room_participants.updateMany({
      where: {
        room_id: room.id,
        user_id: userId,
      },
      data: {
        is_connected: false,
      },
    });

    return this.getLobbyState(code);
  }

  async toggleLock(rawCode: string): Promise<LobbyPayload> {
    const code = this.normalizeCode(rawCode);

    const room = await this.prisma.rooms.findUnique({
      where: { code },
      select: { id: true, is_locked: true, status: true },
    });

    if (!room) {
      throw new Error('ไม่พบห้องเล่นเกมนี้');
    }

    if (room.status === 'finished') {
      throw new Error('ห้องนี้จบการแข่งขันแล้ว');
    }

    await this.prisma.rooms.update({
      where: { id: room.id },
      data: { is_locked: !room.is_locked },
    });

    return this.getLobbyState(code);
  }

  async startGame(rawCode: string): Promise<LiveQuestionPayload> {
    const code = this.normalizeCode(rawCode);

    const room = await this.prisma.rooms.findUnique({
      where: { code },
      include: {
        quiz_set: {
          include: {
            questions: {
              where: { deleted_at: null },
              orderBy: [{ order_no: 'asc' }, { id: 'asc' }],
              include: {
                choices: {
                  orderBy: { choice_index: 'asc' },
                },
              },
            },
          },
        },
        participants: {
          where: { left_at: null },
          select: {
            id: true,
            is_connected: true,
            user: { select: { role: true } },
          },
        },
      },
    });

    if (!room) {
      throw new Error('ไม่พบห้องเล่นเกมนี้');
    }

    if (room.status === 'finished') {
      throw new Error('ห้องนี้จบการแข่งขันไปแล้ว');
    }

    const questions = room.quiz_set.questions;
    if (questions.length === 0) {
      throw new Error('ชุดคำถามในห้องนี้ยังไม่มีข้อคำถาม กรุณาเพิ่มคำถามก่อนเริ่มเกม');
    }

    const now = new Date();
    const firstQuestion = questions[0];
    const timeLimitSec = room.time_per_question ?? firstQuestion.time_limit_sec;

    await this.prisma.$transaction([
      this.prisma.rooms.update({
        where: { id: room.id },
        data: {
          status: 'playing',
          is_locked: true,
          current_question_index: 0,
          question_started_at: now,
          started_at: now,
        },
      }),
      this.prisma.room_participants.updateMany({
        where: { room_id: room.id, left_at: null },
        data: {
          score: 0,
          correct_count: 0,
          answered_count: 0,
          current_streak: 0,
          max_streak: 0,
          previous_rank: null,
          final_rank: null,
        },
      }),
      this.prisma.player_answers.deleteMany({
        where: { room_id: room.id },
      }),
    ]);

    this.setActiveQuestionCache({
      roomId: room.id,
      code: room.code,
      questionId: firstQuestion.id,
      basePoints: firstQuestion.base_points,
      timeLimitSec,
      questionStartedAt: now,
      choices: firstQuestion.choices,
      participants: room.participants,
    });

    const nowIso = now.toISOString();
    return {
      code: room.code,
      roomTitle: room.title,
      questionIndex: 0,
      questionNumber: 1,
      totalQuestions: questions.length,
      question: {
        id: firstQuestion.id,
        text: firstQuestion.question_text,
        imageUrl: firstQuestion.image_url,
        timeLimitSec,
        choices: firstQuestion.choices.map((c) => ({
          id: c.id,
          choiceIndex: c.choice_index,
          text: c.choice_text,
        })),
      },
      questionStartedAt: nowIso,
      serverNow: nowIso,
      answersCount: 0,
      totalPlayers: room.participants.length,
    };
  }

  async getCurrentQuestionState(
    rawCode: string,
    userId: number,
  ): Promise<{
    questionPayload: LiveQuestionPayload;
    myAnswer: AnswerAckPayload | null;
  } | null> {
    const code = this.normalizeCode(rawCode);

    const room = await this.prisma.rooms.findUnique({
      where: { code },
      include: {
        quiz_set: {
          include: {
            questions: {
              where: { deleted_at: null },
              orderBy: [{ order_no: 'asc' }, { id: 'asc' }],
              include: {
                choices: {
                  orderBy: { choice_index: 'asc' },
                },
              },
            },
          },
        },
        participants: {
          where: { left_at: null },
          select: {
            id: true,
            user_id: true,
            score: true,
            current_streak: true,
          },
        },
      },
    });

    if (!room || room.status !== 'playing') {
      return null;
    }

    const questions = room.quiz_set.questions;
    const activeQuestion = questions[room.current_question_index];
    if (!activeQuestion) {
      return null;
    }

    const answersCount = await this.prisma.player_answers.count({
      where: {
        room_id: room.id,
        question_id: activeQuestion.id,
      },
    });

    const participant = room.participants.find((p) => p.user_id === userId);
    let myAnswer: AnswerAckPayload | null = null;

    if (participant) {
      const existingAnswer = await this.prisma.player_answers.findUnique({
        where: {
          participant_id_question_id: {
            participant_id: participant.id,
            question_id: activeQuestion.id,
          },
        },
      });

      if (existingAnswer && existingAnswer.choice_id !== null) {
        myAnswer = {
          questionId: activeQuestion.id,
          choiceId: existingAnswer.choice_id,
        };
      }
    }

    return {
      questionPayload: {
        code: room.code,
        roomTitle: room.title,
        questionIndex: room.current_question_index,
        questionNumber: room.current_question_index + 1,
        totalQuestions: questions.length,
        question: {
          id: activeQuestion.id,
          text: activeQuestion.question_text,
          imageUrl: activeQuestion.image_url,
          timeLimitSec: room.time_per_question ?? activeQuestion.time_limit_sec,
          choices: activeQuestion.choices.map((c) => ({
            id: c.id,
            choiceIndex: c.choice_index,
            text: c.choice_text,
          })),
        },
        questionStartedAt: (
          room.question_started_at ?? new Date()
        ).toISOString(),
        serverNow: new Date().toISOString(),
        answersCount,
        totalPlayers: room.participants.length,
      },
      myAnswer,
    };
  }

  async submitAnswer(params: {
    code: string;
    userId: number;
    questionId: number;
    choiceId: number;
  }): Promise<{
    ack: AnswerAckPayload;
    answersCount: number;
    totalPlayers: number;
    allAnswered: boolean;
  }> {
    const code = this.normalizeCode(params.code);

    let cache = this.activeQuestions.get(code) ?? null;
    if (!cache || cache.questionId !== params.questionId) {
      cache = await this.loadActiveQuestionCache(code);
    }

    if (!cache) {
      throw new Error('ห้องนี้ไม่ได้อยู่ในสถานะกำลังแข่งขัน');
    }

    if (cache.questionId !== params.questionId) {
      throw new Error('หมดเวลาสำหรับคำถามข้อนี้แล้ว');
    }

    const selectedChoice = cache.choicesMap.get(params.choiceId);
    if (!selectedChoice) {
      throw new Error('ตัวเลือกคำตอบไม่ถูกต้อง');
    }

    const participant = await this.prisma.room_participants.findUnique({
      where: {
        room_id_user_id: {
          room_id: cache.roomId,
          user_id: params.userId,
        },
      },
      select: {
        id: true,
        left_at: true,
        score: true,
        current_streak: true,
        max_streak: true,
      },
    });

    if (!participant || participant.left_at !== null) {
      throw new Error('คุณยังไม่ได้เข้าร่วมห้องนี้');
    }

    if (cache.answeredParticipantIds.has(participant.id)) {
      throw new Error('คุณได้ส่งคำตอบสำหรับข้อนี้ไปแล้ว');
    }

    const responseTimeMs = Math.max(
      0,
      Date.now() - cache.questionStartedAt.getTime(),
    );

    const { pointsEarned, nextStreak } = this.calculateScore({
      isCorrect: selectedChoice.isCorrect,
      basePoints: cache.basePoints,
      responseTimeMs,
      timeLimitSec: cache.timeLimitSec,
      currentStreak: participant.current_streak,
    });

    const nextTotalScore = participant.score + pointsEarned;
    const nextMaxStreak = Math.max(participant.max_streak, nextStreak);

    try {
      await this.prisma.$transaction([
        this.prisma.player_answers.create({
          data: {
            room_id: cache.roomId,
            participant_id: participant.id,
            question_id: cache.questionId,
            choice_id: selectedChoice.id,
            is_correct: selectedChoice.isCorrect,
            response_time_ms: responseTimeMs,
            points_earned: pointsEarned,
          },
        }),
        this.prisma.room_participants.update({
          where: { id: participant.id },
          data: {
            score: nextTotalScore,
            correct_count: selectedChoice.isCorrect
              ? { increment: 1 }
              : undefined,
            answered_count: { increment: 1 },
            current_streak: nextStreak,
            max_streak: nextMaxStreak,
          },
        }),
      ]);
    } catch (error) {
      if (isPrismaUniqueConstraintError(error)) {
        cache.answeredParticipantIds.add(participant.id);
        throw new Error('คุณได้ส่งคำตอบสำหรับข้อนี้ไปแล้ว');
      }
      throw error;
    }

    cache.answeredParticipantIds.add(participant.id);

    let allAnswered = false;
    if (cache.expectedParticipantIds.size > 0) {
      allAnswered = true;
      for (const expectedId of cache.expectedParticipantIds) {
        if (!cache.answeredParticipantIds.has(expectedId)) {
          allAnswered = false;
          break;
        }
      }
    }

    return {
      ack: {
        questionId: cache.questionId,
        choiceId: selectedChoice.id,
      },
      answersCount: cache.answeredParticipantIds.size,
      totalPlayers: cache.totalPlayers,
      allAnswered,
    };
  }

  async finishQuestion(
    rawCode: string,
    expectedQuestionId?: number,
  ): Promise<QuestionEndedPayload | null> {
    const code = this.normalizeCode(rawCode);

    const room = await this.prisma.rooms.findUnique({
      where: { code },
      include: {
        quiz_set: {
          include: {
            questions: {
              where: { deleted_at: null },
              orderBy: [{ order_no: 'asc' }, { id: 'asc' }],
              include: {
                choices: {
                  orderBy: { choice_index: 'asc' },
                },
              },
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

    if (!room || room.status !== 'playing') {
      return null;
    }

    const questions = room.quiz_set.questions;
    const activeQuestion = questions[room.current_question_index];
    if (!activeQuestion) {
      return null;
    }

    if (
      expectedQuestionId !== undefined &&
      activeQuestion.id !== expectedQuestionId
    ) {
      return null;
    }

    const answersForQuestion = await this.prisma.player_answers.findMany({
      where: {
        room_id: room.id,
        question_id: activeQuestion.id,
      },
      select: {
        participant_id: true,
        choice_id: true,
        is_correct: true,
        points_earned: true,
        response_time_ms: true,
      },
    });

    this.activeQuestions.delete(code);

    const answerByParticipantId = new Map(
      answersForQuestion.map((a) => [a.participant_id, a]),
    );
    const unansweredParticipantIds = room.participants
      .filter((p) => !answerByParticipantId.has(p.id))
      .map((p) => p.id);
    const unansweredSet = new Set(unansweredParticipantIds);

    if (unansweredParticipantIds.length > 0) {
      await this.prisma.room_participants.updateMany({
        where: { id: { in: unansweredParticipantIds } },
        data: { current_streak: 0 },
      });
    }

    const choiceCounts = new Map<number, number>();
    for (const c of activeQuestion.choices) {
      choiceCounts.set(c.id, 0);
    }
    for (const a of answersForQuestion) {
      if (a.choice_id !== null) {
        choiceCounts.set(a.choice_id, (choiceCounts.get(a.choice_id) ?? 0) + 1);
      }
    }

    const correctChoice = activeQuestion.choices.find((c) => c.is_correct);

    const playerResults: QuestionPlayerResultPayload[] = room.participants.map(
      (p) => {
        const ans = answerByParticipantId.get(p.id);
        return {
          userId: p.user.id,
          choiceId: ans?.choice_id ?? null,
          isCorrect: ans?.is_correct ?? false,
          pointsEarned: ans?.points_earned ?? 0,
          responseTimeMs: ans?.response_time_ms ?? null,
          streak: unansweredSet.has(p.id) ? 0 : p.current_streak,
        };
      },
    );

    const allCorrectPlayers: QuestionCorrectPlayerPayload[] = room.participants
      .map((p) => {
        const ans = answerByParticipantId.get(p.id);
        if (!ans || !ans.is_correct) return null;
        return {
          userId: p.user.id,
          name: p.user.name ?? 'ไม่ระบุชื่อ',
          department: p.user.departments?.name ?? 'ไม่ระบุแผนก',
          pointsEarned: ans.points_earned,
          responseTimeMs: ans.response_time_ms,
          streak: p.current_streak,
        };
      })
      .filter((item): item is QuestionCorrectPlayerPayload => item !== null)
      .sort(
        (a, b) =>
          a.responseTimeMs - b.responseTimeMs ||
          b.pointsEarned - a.pointsEarned,
      );

    const correctCount = allCorrectPlayers.length;
    const correctPlayers = allCorrectPlayers.slice(
      0,
      TOP_CORRECT_PLAYERS_LIMIT,
    );

    const leaderboard: LeaderboardEntryPayload[] = room.participants.map(
      (p, index) => {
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
          streak: unansweredSet.has(p.id) ? 0 : p.current_streak,
          climbed: p.previous_rank !== null && rank < p.previous_rank,
        };
      },
    );

    return {
      code: room.code,
      roomTitle: room.title,
      questionId: activeQuestion.id,
      questionNumber: room.current_question_index + 1,
      totalQuestions: questions.length,
      correctChoiceId: correctChoice?.id ?? null,
      choiceStats: activeQuestion.choices.map((c) => ({
        choiceId: c.id,
        count: choiceCounts.get(c.id) ?? 0,
      })),
      correctCount,
      correctPlayers,
      playerResults,
      totalPlayers: room.participants.length,
      leaderboard,
      hasNextQuestion: room.current_question_index + 1 < questions.length,
    };
  }

  private async finalizeRoom(
    room: {
      id: number;
      code: string;
      title: string;
      participants: {
        id: number;
        score: number;
        correct_count: number;
        user: {
          id: number;
          name: string | null;
          departments: { name: string | null } | null;
        };
      }[];
    },
    totalQuestions: number,
  ): Promise<GameFinishedResultPayload> {
    const now = new Date();
    this.activeQuestions.delete(room.code);

    await this.prisma.$transaction([
      this.prisma.rooms.update({
        where: { id: room.id },
        data: {
          status: 'finished',
          finished_at: now,
        },
      }),
      ...this.buildBulkRankUpdateQueries(
        'final_rank',
        room.participants.map((p) => p.id),
      ),
    ]);

    return {
      room: {
        id: room.id,
        code: room.code,
        title: room.title,
        status: 'finished',
        totalQuestions,
        finishedAt: now.toISOString(),
      },
      podium: room.participants.slice(0, 3).map((p, idx) => ({
        id: p.id,
        userId: p.user.id,
        rank: idx + 1,
        name: p.user.name ?? 'ไม่ระบุชื่อ',
        department: p.user.departments?.name ?? 'ไม่ระบุแผนก',
        score: p.score,
        correctCount: p.correct_count,
        totalQuestions,
        isCurrentUser: false,
      })),
      totalPlayers: room.participants.length,
    };
  }

  /** จบเกมก่อนครบทุกข้อ โดยสรุปอันดับจากคะแนนที่บันทึกไว้ ณ ตอนนั้น */
  async endGame(rawCode: string): Promise<{
    code: string;
    result: GameFinishedResultPayload;
    scoreboard: ScoreboardPayload;
  }> {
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
      throw new Error('ไม่พบห้องเล่นเกมนี้');
    }

    if (room.status !== 'playing') {
      throw new Error('ห้องนี้ไม่ได้อยู่ในสถานะกำลังแข่งขัน');
    }

    const totalQuestions = room.quiz_set.questions.length;
    const result = await this.finalizeRoom(room, totalQuestions);

    return {
      code: room.code,
      result,
      scoreboard: {
        code: room.code,
        roomTitle: room.title,
        questionNumber: room.current_question_index + 1,
        totalQuestions,
        leaderboard: room.participants.map((p, index) => ({
          id: p.id,
          userId: p.user.id,
          rank: index + 1,
          name: p.user.name ?? 'ไม่ระบุชื่อ',
          department: p.user.departments?.name ?? 'ไม่ระบุแผนก',
          score: p.score,
          correctCount: p.correct_count,
          answeredCount: p.answered_count,
          streak: p.current_streak,
          climbed: p.previous_rank !== null && index + 1 < p.previous_rank,
        })),
        hasNextQuestion: false,
      },
    };
  }

  async advanceToNextQuestion(rawCode: string): Promise<
    | { finished: true; code: string; result: GameFinishedResultPayload }
    | { finished: false; questionPayload: LiveQuestionPayload }
  > {
    const code = this.normalizeCode(rawCode);

    const room = await this.prisma.rooms.findUnique({
      where: { code },
      include: {
        quiz_set: {
          include: {
            questions: {
              where: { deleted_at: null },
              orderBy: [{ order_no: 'asc' }, { id: 'asc' }],
              include: {
                choices: {
                  orderBy: { choice_index: 'asc' },
                },
              },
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
          select: {
            id: true,
            score: true,
            correct_count: true,
            is_connected: true,
            user: {
              select: {
                id: true,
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
      throw new Error('ไม่พบห้องเล่นเกมนี้');
    }

    const questions = room.quiz_set.questions;
    const nextIndex = room.current_question_index + 1;
    const rankedParticipantIds = room.participants.map((p) => p.id);

    if (nextIndex >= questions.length) {
      const result = await this.finalizeRoom(room, questions.length);
      return { finished: true, code: room.code, result };
    }

    const nextQuestion = questions[nextIndex];
    const now = new Date();
    const timeLimitSec = room.time_per_question ?? nextQuestion.time_limit_sec;

    await this.prisma.$transaction([
      ...this.buildBulkRankUpdateQueries('previous_rank', rankedParticipantIds),
      this.prisma.rooms.update({
        where: { id: room.id },
        data: {
          current_question_index: nextIndex,
          question_started_at: now,
        },
      }),
    ]);

    this.setActiveQuestionCache({
      roomId: room.id,
      code: room.code,
      questionId: nextQuestion.id,
      basePoints: nextQuestion.base_points,
      timeLimitSec,
      questionStartedAt: now,
      choices: nextQuestion.choices,
      participants: room.participants,
    });

    const nowIso = now.toISOString();
    return {
      finished: false,
      questionPayload: {
        code: room.code,
        roomTitle: room.title,
        questionIndex: nextIndex,
        questionNumber: nextIndex + 1,
        totalQuestions: questions.length,
        question: {
          id: nextQuestion.id,
          text: nextQuestion.question_text,
          imageUrl: nextQuestion.image_url,
          timeLimitSec,
          choices: nextQuestion.choices.map((c) => ({
            id: c.id,
            choiceIndex: c.choice_index,
            text: c.choice_text,
          })),
        },
        questionStartedAt: nowIso,
        serverNow: nowIso,
        answersCount: 0,
        totalPlayers: room.participants.length,
      },
    };
  }
}
