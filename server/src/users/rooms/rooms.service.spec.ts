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
