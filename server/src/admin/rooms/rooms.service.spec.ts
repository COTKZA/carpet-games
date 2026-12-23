import { BadRequestException, NotFoundException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import type { PrismaService } from '../../prisma/prisma.service.js';
import type { GameGateway } from '../../users/game/game.gateway.js';
import { AdminRoomsService } from './rooms.service.js';

describe('AdminRoomsService', () => {
  it('throws NotFoundException when creating room with unknown quizSetId', async () => {
    const prisma = {
      quiz_sets: {
        findFirst: vi.fn().mockResolvedValue(null),
      },
    } as unknown as PrismaService;
    const gateway = {
      broadcastRoomsUpdated: vi.fn(),
    } as unknown as GameGateway;

    const service = new AdminRoomsService(prisma, gateway);

    await expect(
      service.create(
        {
          title: 'Test Room',
          quizSetId: 999,
          maxPlayers: 50,
          timePerQuestion: 20,
          status: 'open',
        },
        1,
      ),
    ).rejects.toThrow(NotFoundException);
  });

  it('prevents deleting a room that is currently playing', async () => {
    const prisma = {
      rooms: {
        findUnique: vi.fn().mockResolvedValue({
          id: 1,
          code: 'RM-101',
          status: 'playing',
        }),
      },
    } as unknown as PrismaService;
    const broadcastRoomsUpdated = vi.fn();
    const gateway = {
      broadcastRoomsUpdated,
    } as unknown as GameGateway;

    const service = new AdminRoomsService(prisma, gateway);

    await expect(service.remove(1)).rejects.toThrow(BadRequestException);
    expect(broadcastRoomsUpdated).not.toHaveBeenCalled();
  });

  it('creates room with generated code and broadcasts rooms:updated', async () => {
    const prisma = {
      quiz_sets: {
        findFirst: vi.fn().mockResolvedValue({
          id: 1,
          title: 'ชุดคำถามทดสอบ',
          _count: { questions: 5 },
        }),
      },
      rooms: {
        findFirst: vi.fn().mockResolvedValue(null),
        findUnique: vi.fn().mockResolvedValue(null),
        count: vi.fn().mockResolvedValue(0),
        create: vi.fn().mockResolvedValue({
          id: 1,
          code: 'RM-101',
          title: 'ห้องทดสอบ',
          description: 'รายละเอียด',
          quiz_set_id: 1,
          max_players: null,
          time_per_question: 20,
          status: 'open',
          is_locked: false,
          cover_theme: 'navy',
          icon: 'sparkles',
          created_at: new Date('2026-12-04T03:00:00.000Z'),
          quiz_set: {
            title: 'ชุดคำถามทดสอบ',
            default_time_sec: 20,
            _count: { questions: 5 },
          },
          _count: { participants: 0 },
        }),
      },
    } as unknown as PrismaService;

    const broadcastRoomsUpdated = vi.fn();
    const gateway = {
      broadcastRoomsUpdated,
    } as unknown as GameGateway;

    const service = new AdminRoomsService(prisma, gateway);
    const res = await service.create(
      {
        title: 'ห้องทดสอบ',
        quizSetId: 1,
        maxPlayers: null,
        timePerQuestion: 20,
        status: 'open',
      },
      1,
    );

    expect(res.data.code).toBe('RM-101');
    expect(res.data.maxPlayers).toBeNull();
    expect(broadcastRoomsUpdated).toHaveBeenCalledTimes(1);
  });

  it('generates a QR code that points to the room join link', async () => {
    const prisma = {
      rooms: {
        findUnique: vi
          .fn()
          .mockResolvedValue({ code: 'RM-101', title: 'ห้องทดสอบ' }),
      },
    } as unknown as PrismaService;
    const service = new AdminRoomsService(prisma, {} as GameGateway);

    const result = await service.generateJoinQr(1, 'http://192.168.1.50/');

    expect(result.data).toMatchObject({
      code: 'RM-101',
      title: 'ห้องทดสอบ',
      joinUrl: 'http://192.168.1.50/join/RM-101',
    });
    expect(result.data.qrDataUrl).toMatch(/^data:image\/svg\+xml;base64,/);
  });

  it('rejects join QR for an unknown room or an unsafe base URL', async () => {
    const prisma = {
      rooms: {
        findUnique: vi
          .fn()
          .mockResolvedValueOnce(null)
          .mockResolvedValue({ code: 'RM-101', title: 'ห้องทดสอบ' }),
      },
    } as unknown as PrismaService;
    const service = new AdminRoomsService(prisma, {} as GameGateway);

    await expect(
      service.generateJoinQr(404, 'http://192.168.1.50'),
    ).rejects.toThrow(NotFoundException);
    await expect(
      service.generateJoinQr(1, 'javascript:alert(1)'),
    ).rejects.toThrow(BadRequestException);
  });
});
