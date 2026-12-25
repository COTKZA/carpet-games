import { NotFoundException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import type { PrismaService } from '../../prisma/prisma.service.js';
import { UsersRoomsService } from './rooms.service.js';

describe('UsersRoomsService join QR', () => {
  it('returns a QR code for the join link of the room', async () => {
    const findUnique = vi
      .fn()
      .mockResolvedValue({ code: 'RM-101', title: 'ห้องทดสอบ' });
    const service = new UsersRoomsService({
      rooms: { findUnique },
    } as unknown as PrismaService);

    const { data } = await service.getJoinQr(' rm-101 ', 'http://192.168.1.50');

    expect(findUnique).toHaveBeenCalledWith(
      expect.objectContaining({ where: { code: 'RM-101' } }),
    );
    expect(data.joinUrl).toBe('http://192.168.1.50/join/RM-101');
    expect(data.qrDataUrl).toMatch(/^data:image\/svg\+xml;base64,/);
  });

  it('rejects an unknown room', async () => {
    const service = new UsersRoomsService({
      rooms: { findUnique: vi.fn().mockResolvedValue(null) },
    } as unknown as PrismaService);

    await expect(service.getJoinQr('RM-999')).rejects.toThrow(
      NotFoundException,
    );
  });
});

describe('UsersRoomsService player lists', () => {
  const participant = (id: number, score = 0) => ({
    id,
    score,
    correct_count: 1,
    answered_count: 1,
    current_streak: 0,
    previous_rank: null,
    joined_at: new Date('2026-12-25T10:00:00.000Z'),
    left_at: null,
    is_connected: true,
    user: {
      id: id + 1000,
      employee_id: `E${id}`,
      name: `P${id}`,
      role: 'user',
      departments: null,
    },
  });

  it('pages older players by id and reports when there are more', async () => {
    const findMany = vi
      .fn()
      .mockResolvedValueOnce(
        Array.from({ length: 51 }, (_, i) => participant(200 - i)),
      )
      .mockResolvedValueOnce([participant(3)]);
    const service = new UsersRoomsService({
      rooms: { findUnique: vi.fn().mockResolvedValue({ id: 1 }) },
      room_participants: { findMany },
    } as unknown as PrismaService);

    const first = await service.getPlayers('rm-101');
    expect(first.data.players).toHaveLength(50);
    expect(first.data.nextBeforeId).toBe(151);

    const last = await service.getPlayers('RM-101', 151);
    expect(findMany.mock.calls[1][0].where).toEqual({
      room_id: 1,
      left_at: null,
      id: { lt: 151 },
    });
    expect(last.data.nextBeforeId).toBeNull();
  });

  it('returns one leaderboard page plus the rank of the current user', async () => {
    const me = participant(9, 100);
    const count = vi.fn().mockResolvedValue(119);
    const findMany = vi.fn().mockResolvedValue([participant(5, 700)]);
    const service = new UsersRoomsService({
      rooms: {
        findUnique: vi.fn().mockResolvedValue({
          id: 1,
          code: 'RM-101',
          title: 'ห้องทดสอบ',
          status: 'playing',
          current_question_index: 0,
          quiz_set: { _count: { questions: 3 } },
          _count: { participants: 538 },
        }),
      },
      room_participants: {
        findMany,
        findUnique: vi.fn().mockResolvedValue(me),
        count,
      },
    } as unknown as PrismaService);

    const { data } = await service.getLeaderboard('RM-101', 1009, 50);

    expect(findMany.mock.calls[0][0]).toMatchObject({ skip: 50, take: 50 });
    expect(data.totalPlayers).toBe(538);
    expect(data.players[0]).toMatchObject({ rank: 51, isCurrentUser: false });
    expect(data.myEntry).toMatchObject({ rank: 120, isCurrentUser: true });
    expect(count.mock.calls[0][0].where.OR).toHaveLength(4);
  });
});
