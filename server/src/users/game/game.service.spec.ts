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

  it('submits answer and updates score inside transaction', async () => {
    const txAnswerCreate = vi.fn().mockResolvedValue({ id: 1 });
    const txParticipantUpdate = vi.fn().mockResolvedValue({ id: 10 });
    const transactionMock = vi.fn().mockResolvedValue([]);
    const prisma = {
      rooms: {
        findUnique: vi.fn().mockResolvedValue({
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
              user_id: 42,
              score: 500,
              current_streak: 1,
              max_streak: 1,
              is_connected: true,
              user: { id: 42, role: 'user' },
            },
          ],
        }),
      },
      player_answers: {
        findUnique: vi.fn().mockResolvedValue(null),
        create: txAnswerCreate,
        findMany: vi.fn().mockResolvedValue([{ participant_id: 10 }]),
      },
      room_participants: {
        update: txParticipantUpdate,
      },
      $transaction: transactionMock,
    } as unknown as PrismaService;

    const svc = new GameService(prisma);
    const res = await svc.submitAnswer({
      code: 'rm-101',
      userId: 42,
      questionId: 99,
      choiceId: 1001,
    });

    expect(res.ack).toEqual({
      questionId: 99,
      choiceId: 1001,
    });
    expect(res.answersCount).toBe(1);
    expect(res.allAnswered).toBe(true);
    expect(transactionMock).toHaveBeenCalledTimes(1);
  });

  it('reveals correctPlayers sorted fastest-first when finishing a question', async () => {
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
          participants: [
            {
              id: 10,
              user_id: 1,
              score: 1200,
              correct_count: 1,
              answered_count: 1,
              current_streak: 1,
              previous_rank: null,
              user: {
                id: 1,
                name: 'สมชาย',
                departments: { name: 'ออกแบบ' },
              },
            },
            {
              id: 11,
              user_id: 2,
              score: 950,
              correct_count: 1,
              answered_count: 1,
              current_streak: 1,
              previous_rank: null,
              user: {
                id: 2,
                name: 'สมหญิง',
                departments: { name: 'QC' },
              },
            },
            {
              id: 12,
              user_id: 3,
              score: 0,
              correct_count: 0,
              answered_count: 1,
              current_streak: 0,
              previous_rank: null,
              user: {
                id: 3,
                name: 'สมปอง',
                departments: { name: 'HR' },
              },
            },
          ],
        }),
      },
      player_answers: {
        findMany: vi.fn().mockResolvedValue([
          {
            participant_id: 11,
            choice_id: 1001,
            is_correct: true,
            points_earned: 950,
            response_time_ms: 4200,
          },
          {
            participant_id: 10,
            choice_id: 1001,
            is_correct: true,
            points_earned: 1200,
            response_time_ms: 1800,
          },
          {
            participant_id: 12,
            choice_id: 1002,
            is_correct: false,
            points_earned: 0,
            response_time_ms: 3000,
          },
        ]),
      },
      room_participants: {
        updateMany: vi.fn(),
      },
    } as unknown as PrismaService;

    const svc = new GameService(prisma);
    const ended = await svc.finishQuestion('RM-101', 99);

    expect(ended).not.toBeNull();
    expect(ended!.correctChoiceId).toBe(1001);
    expect(ended!.correctPlayers).toHaveLength(2);
    expect(ended!.correctPlayers[0].name).toBe('สมชาย');
    expect(ended!.correctPlayers[1].name).toBe('สมหญิง');
    expect(ended!.totalPlayers).toBe(3);
  });
});
