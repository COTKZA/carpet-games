import { describe, expect, it, vi } from 'vitest';
import type { PrismaService } from '../../prisma/prisma.service.js';
import { GameService } from './game.service.js';

describe('GameService', () => {
  const mockPrisma = {} as unknown as PrismaService;
  const service = new GameService(mockPrisma);

  it('normalizes room codes by trimming and uppercasing', () => {
    expect(service.normalizeCode('  rm-101 ')).toBe('RM-101');
  });

  it('returns zero points and resets streak on wrong answer', () => {
    const result = service.calculateScore({
      isCorrect: false,
      basePoints: 1000,
      responseTimeMs: 2000,
      timeLimitSec: 20,
      currentStreak: 3,
    });

    expect(result).toEqual({
      pointsEarned: 0,
      nextStreak: 0,
      multiplier: 1,
    });
  });

  it('awards full base points for instant first correct answer (x1)', () => {
    const result = service.calculateScore({
      isCorrect: true,
      basePoints: 1000,
      responseTimeMs: 0,
      timeLimitSec: 20,
      currentStreak: 0,
    });

    expect(result).toEqual({
      pointsEarned: 1000,
      nextStreak: 1,
      multiplier: 1,
    });
  });

  it('awards 50% speed score at exact timeout boundary', () => {
    const result = service.calculateScore({
      isCorrect: true,
      basePoints: 1000,
      responseTimeMs: 20000,
      timeLimitSec: 20,
      currentStreak: 0,
    });

    expect(result).toEqual({
      pointsEarned: 500,
      nextStreak: 1,
      multiplier: 1,
    });
  });

  it('applies streak multipliers up to x3 for 4+ consecutive correct answers', () => {
    const streak2 = service.calculateScore({
      isCorrect: true,
      basePoints: 1000,
      responseTimeMs: 0,
      timeLimitSec: 20,
      currentStreak: 1,
    });
    expect(streak2).toEqual({
      pointsEarned: 1500,
      nextStreak: 2,
      multiplier: 1.5,
    });

    const streak3 = service.calculateScore({
      isCorrect: true,
      basePoints: 1000,
      responseTimeMs: 0,
      timeLimitSec: 20,
      currentStreak: 2,
    });
    expect(streak3).toEqual({
      pointsEarned: 2000,
      nextStreak: 3,
      multiplier: 2,
    });

    const streak4 = service.calculateScore({
      isCorrect: true,
      basePoints: 1000,
      responseTimeMs: 0,
      timeLimitSec: 20,
      currentStreak: 3,
    });
    expect(streak4).toEqual({
      pointsEarned: 3000,
      nextStreak: 4,
      multiplier: 3,
    });
  });

  it('submits answer and updates score inside transaction (and reuses active question cache)', async () => {
    const txAnswerCreate = vi.fn().mockResolvedValue({ id: 1 });
    const txParticipantUpdate = vi.fn().mockResolvedValue({ id: 10 });
    const transactionMock = vi.fn().mockResolvedValue([]);
    const roomsFindUnique = vi.fn().mockResolvedValue({
      id: 5,
      code: 'RM-101',
      status: 'playing',
      current_question_index: 0,
      question_started_at: new Date(Date.now() - 5000),
      time_per_question: 20,
      quiz_set: {
        questions: [
          {
            id: 99,
            base_points: 1000,
            time_limit_sec: 20,
            choices: [
              { id: 1001, is_correct: true },
              { id: 1002, is_correct: false },
            ],
          },
        ],
      },
      participants: [
        {
          id: 10,
          is_connected: true,
          user: { role: 'user' },
        },
        {
          id: 11,
          is_connected: true,
          user: { role: 'user' },
        },
      ],
    });
    const participantFindUnique = vi
      .fn()
      .mockResolvedValueOnce({
        id: 10,
        left_at: null,
        score: 500,
        current_streak: 1,
        max_streak: 1,
      })
      .mockResolvedValueOnce({
        id: 11,
        left_at: null,
        score: 0,
        current_streak: 0,
        max_streak: 0,
      });
    const answersFindMany = vi.fn().mockResolvedValue([]);

    const prisma = {
      rooms: {
        findUnique: roomsFindUnique,
      },
      player_answers: {
        create: txAnswerCreate,
        findMany: answersFindMany,
      },
      room_participants: {
        findUnique: participantFindUnique,
        update: txParticipantUpdate,
      },
      $transaction: transactionMock,
    } as unknown as PrismaService;

    const svc = new GameService(prisma);
    const res1 = await svc.submitAnswer({
      code: 'rm-101',
      userId: 42,
      questionId: 99,
      choiceId: 1001,
    });

    expect(res1.ack).toEqual({
      questionId: 99,
      choiceId: 1001,
    });
    expect(res1.answersCount).toBe(1);
    expect(res1.totalPlayers).toBe(2);
    expect(res1.allAnswered).toBe(false);
    expect(transactionMock).toHaveBeenCalledTimes(1);

    // Second answer in the same question should hit active question cache (no extra rooms.findUnique or player_answers.findMany)
    const res2 = await svc.submitAnswer({
      code: 'RM-101',
      userId: 43,
      questionId: 99,
      choiceId: 1002,
    });

    expect(res2.answersCount).toBe(2);
    expect(res2.allAnswered).toBe(true);
    expect(roomsFindUnique).toHaveBeenCalledTimes(1);
    expect(answersFindMany).toHaveBeenCalledTimes(1);
    expect(participantFindUnique).toHaveBeenCalledTimes(2);
  });

  it('maps Prisma P2002 unique constraint error to duplicate answer message', async () => {
    const prisma = {
      rooms: {
        findUnique: vi.fn().mockResolvedValue({
          id: 5,
          code: 'RM-101',
          status: 'playing',
          current_question_index: 0,
          question_started_at: new Date(),
          time_per_question: 20,
          quiz_set: {
            questions: [
              {
                id: 99,
                base_points: 1000,
                time_limit_sec: 20,
                choices: [{ id: 1001, is_correct: true }],
              },
            ],
          },
          participants: [
            { id: 10, is_connected: true, user: { role: 'user' } },
          ],
        }),
      },
      player_answers: {
        create: vi.fn(),
        findMany: vi.fn().mockResolvedValue([]),
      },
      room_participants: {
        findUnique: vi.fn().mockResolvedValue({
          id: 10,
          left_at: null,
          score: 0,
          current_streak: 0,
          max_streak: 0,
        }),
        update: vi.fn(),
      },
      $transaction: vi.fn().mockRejectedValue({ code: 'P2002' }),
    } as unknown as PrismaService;

    const svc = new GameService(prisma);
    await expect(
      svc.submitAnswer({
        code: 'RM-101',
        userId: 42,
        questionId: 99,
        choiceId: 1001,
      }),
    ).rejects.toThrow('คุณได้ส่งคำตอบสำหรับข้อนี้ไปแล้ว');
  });

  it('joins once when the same player enters the room twice at the same time', async () => {
    const update = vi.fn().mockResolvedValue({ id: 10 });
    const prisma = {
      rooms: {
        findUnique: vi.fn().mockResolvedValue({
          id: 5,
          status: 'open',
          is_locked: false,
          max_players: null,
          _count: { participants: 0 },
        }),
      },
      room_participants: {
        findUnique: vi.fn().mockResolvedValue(null),
        upsert: vi.fn().mockRejectedValue({ code: 'P2002' }),
        update,
      },
    } as unknown as PrismaService;
    const svc = new GameService(prisma);
    const lobby = { playerCount: 1 } as Awaited<
      ReturnType<GameService['getLobbyState']>
    >;
    vi.spyOn(svc, 'getLobbyState').mockResolvedValue(lobby);

    await expect(
      svc.joinRoom('RM-101', {
        id: 42,
        role: 'user',
      } as Parameters<GameService['joinRoom']>[1]),
    ).resolves.toBe(lobby);
    expect(update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { room_id_user_id: { room_id: 5, user_id: 42 } },
        data: { is_connected: true, left_at: null },
      }),
    );
  });

  it('reveals correctCount and caps correctPlayers to top 20 sorted fastest-first', async () => {
    const participants = Array.from({ length: 25 }, (_, i) => ({
      id: i + 1,
      user_id: i + 100,
      score: 1000 - i * 10,
      correct_count: 1,
      answered_count: 1,
      current_streak: 1,
      previous_rank: null,
      user: {
        id: i + 100,
        name: `ผู้เล่น ${i + 1}`,
        departments: { name: 'IT' },
      },
    }));

    const answers = participants.map((p, i) => ({
      participant_id: p.id,
      choice_id: 1001,
      is_correct: true,
      points_earned: 1000 - i * 10,
      response_time_ms: (25 - i) * 100,
    }));

    const prisma = {
      rooms: {
        findUnique: vi.fn().mockResolvedValue({
          id: 5,
          code: 'RM-101',
          title: 'ทายลายพรม',
          status: 'playing',
          current_question_index: 0,
          quiz_set: {
            questions: [
              {
                id: 99,
                choices: [
                  { id: 1001, is_correct: true },
                  { id: 1002, is_correct: false },
                ],
              },
            ],
          },
          participants,
        }),
      },
      player_answers: {
        findMany: vi.fn().mockResolvedValue(answers),
      },
      room_participants: {
        updateMany: vi.fn(),
      },
    } as unknown as PrismaService;

    const svc = new GameService(prisma);
    const ended = await svc.finishQuestion('RM-101', 99);

    expect(ended).not.toBeNull();
    expect(ended!.correctChoiceId).toBe(1001);
    expect(ended!.correctCount).toBe(25);
    expect(ended!.correctPlayers).toHaveLength(20);
    expect(ended!.correctPlayers[0].name).toBe('ผู้เล่น 25');
    expect(ended!.correctPlayers[0].responseTimeMs).toBe(100);
    expect(ended!.totalPlayers).toBe(25);
  });

  it('uses bulk rank update and returns podium result when finishing the last question', async () => {
    const executeRawMock = vi.fn().mockResolvedValue(4);
    const roomUpdateMock = vi.fn().mockResolvedValue({});
    const transactionMock = vi.fn().mockResolvedValue([]);

    const prisma = {
      rooms: {
        findUnique: vi.fn().mockResolvedValue({
          id: 5,
          code: 'RM-101',
          title: 'ทายลายพรม',
          status: 'playing',
          current_question_index: 0,
          time_per_question: 20,
          quiz_set: {
            questions: [
              {
                id: 99,
                question_text: 'Q1',
                image_url: null,
                base_points: 1000,
                time_limit_sec: 20,
                choices: [{ id: 1001, choice_index: 0, choice_text: 'A', is_correct: true }],
              },
            ],
          },
          participants: [
            {
              id: 10,
              score: 3000,
              correct_count: 3,
              is_connected: true,
              user: { id: 1, name: 'หนึ่ง', role: 'user', departments: { name: 'ออกแบบ' } },
            },
            {
              id: 11,
              score: 2500,
              correct_count: 2,
              is_connected: true,
              user: { id: 2, name: 'สอง', role: 'user', departments: { name: 'QC' } },
            },
            {
              id: 12,
              score: 2000,
              correct_count: 2,
              is_connected: true,
              user: { id: 3, name: 'สาม', role: 'user', departments: { name: 'HR' } },
            },
            {
              id: 13,
              score: 1000,
              correct_count: 1,
              is_connected: true,
              user: { id: 4, name: 'สี่', role: 'user', departments: { name: 'IT' } },
            },
          ],
        }),
        update: roomUpdateMock,
      },
      $executeRaw: executeRawMock,
      $transaction: transactionMock,
    } as unknown as PrismaService;

    const svc = new GameService(prisma);
    const next = await svc.advanceToNextQuestion('RM-101');

    expect(next.finished).toBe(true);
    if (next.finished) {
      expect(next.code).toBe('RM-101');
      expect(next.result.room.status).toBe('finished');
      expect(next.result.totalPlayers).toBe(4);
      expect(next.result.podium).toHaveLength(3);
      expect(next.result.podium[0]).toMatchObject({
        rank: 1,
        name: 'หนึ่ง',
        score: 3000,
        isCurrentUser: false,
      });
    }
    expect(executeRawMock).toHaveBeenCalledTimes(1);
    expect(transactionMock).toHaveBeenCalledTimes(1);
  });

  const buildEndGameRoom = (status: string) => ({
    id: 1,
    code: 'RM-101',
    title: 'ห้องทดสอบ',
    status,
    current_question_index: 1,
    quiz_set: { questions: [{ id: 1 }, { id: 2 }, { id: 3 }] },
    participants: [4000, 3000, 2000, 1000].map((score, index) => ({
      id: 10 + index,
      score,
      correct_count: 2,
      answered_count: 2,
      current_streak: 1,
      previous_rank: index === 0 ? 2 : index + 1,
      user: {
        id: index + 1,
        name: `ผู้เล่น ${index + 1}`,
        departments: { name: 'IT' },
      },
    })),
  });

  it('ends the game early and ranks everyone from their current scores', async () => {
    const update = vi.fn();
    const executeRaw = vi.fn();
    const prisma = {
      rooms: {
        findUnique: vi.fn().mockResolvedValue(buildEndGameRoom('playing')),
        update,
      },
      $executeRaw: executeRaw,
      $transaction: vi.fn().mockResolvedValue([]),
    } as unknown as PrismaService;

    const ended = await new GameService(prisma).endGame(' rm-101 ');

    expect(update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { status: 'finished', finished_at: expect.any(Date) },
    });
    expect(executeRaw).toHaveBeenCalledTimes(1);
    expect(ended.result.podium.map((p) => p.userId)).toEqual([1, 2, 3]);
    expect(ended.result.totalPlayers).toBe(4);
    expect(ended.scoreboard).toMatchObject({
      questionNumber: 2,
      totalQuestions: 3,
      hasNextQuestion: false,
    });
    expect(ended.scoreboard.leaderboard[3]).toMatchObject({
      userId: 4,
      rank: 4,
      score: 1000,
    });
  });

  it('refuses to end a game that is not being played', async () => {
    const transaction = vi.fn();
    const prisma = {
      rooms: {
        findUnique: vi.fn().mockResolvedValue(buildEndGameRoom('open')),
      },
      $transaction: transaction,
    } as unknown as PrismaService;

    await expect(new GameService(prisma).endGame('RM-101')).rejects.toThrow(
      'ห้องนี้ไม่ได้อยู่ในสถานะกำลังแข่งขัน',
    );
    expect(transaction).not.toHaveBeenCalled();
  });
});
