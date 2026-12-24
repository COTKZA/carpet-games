import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

vi.mock('../../prisma/prisma.service.js', () => ({
  PrismaService: class PrismaService {},
}));

import type { PrismaService } from '../../prisma/prisma.service.js';
import { AdminSeatingService } from './seating.service.js';

function createMockPrisma() {
  return {
    event_tables: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    table_seats: {
      findUnique: vi.fn(),
      findUniqueOrThrow: vi.fn(),
      findMany: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
    },
    users: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
    },
    $transaction: vi.fn(),
  };
}

function makeRawTable(code = 'A1', qrToken = 'tokenA1secret') {
  return {
    id: 1,
    code,
    zone: code.slice(0, 1),
    row_number: 1,
    capacity: 6,
    qr_token: qrToken,
    seats: [
      {
        id: 11,
        table_id: 1,
        seat_no: 1,
        user_id: 38,
        checked_in_at: new Date('2026-12-21T11:15:00.000Z'),
        checked_in_by: 38,
        user: {
          id: 38,
          employee_id: '6420035',
          name: 'อภิชัย ทองไทย',
          departments: { name: 'การตลาด' },
        },
        checker: { id: 38, name: 'อภิชัย ทองไทย' },
      },
    ],
  };
}

describe('AdminSeatingService', () => {
  it('generates PNG buffer and batch data URLs using qrcode package', async () => {
    const prisma = createMockPrisma();
    const service = new AdminSeatingService(prisma as unknown as PrismaService);

    prisma.event_tables.findUnique.mockResolvedValue({
      code: 'A1',
      zone: 'A',
      qr_token: 'abc123token',
    });

    const png = await service.generateTableQrPng(
      'a1',
      'https://event.carpetmaker.local/',
    );
    expect(png.filename).toBe('QR-Table-A1.png');
    expect(png.checkinUrl).toBe(
      'https://event.carpetmaker.local/checkin/A1?t=abc123token',
    );
    expect(png.buffer.subarray(0, 4)).toEqual(
      Buffer.from([0x89, 0x50, 0x4e, 0x47]),
    );

    prisma.event_tables.findMany.mockResolvedValue([
      makeRawTable('A1', 'abc123token'),
    ]);
    const batch = await service.generateAllTableQrs(
      'http://192.168.1.50:5173',
    );
    expect(batch.baseUrl).toBe('http://192.168.1.50:5173');
    expect(batch.items).toHaveLength(1);
    expect(
      batch.items[0].qrDataUrl.startsWith('data:image/svg+xml;base64,'),
    ).toBe(true);
    const decodedSvg = Buffer.from(
      batch.items[0].qrDataUrl.slice('data:image/svg+xml;base64,'.length),
      'base64',
    ).toString('utf8');
    expect(decodedSvg).toContain('<svg');
    expect(decodedSvg).toContain('width="540"');
    expect(batch.items[0].checkinUrl).toBe(
      'http://192.168.1.50:5173/checkin/A1?t=abc123token',
    );

    // Calling again with the same token returns identical cached SVG data URL
    const batchCached = await service.generateAllTableQrs(
      'http://192.168.1.50:5173',
    );
    expect(batchCached.items[0].qrDataUrl).toBe(batch.items[0].qrDataUrl);

    // Regenerating token produces a new QR SVG
    prisma.event_tables.findMany.mockResolvedValue([
      makeRawTable('A1', 'newToken999'),
    ]);
    const batchNewToken = await service.generateAllTableQrs(
      'http://192.168.1.50:5173',
    );
    expect(batchNewToken.items[0].qrDataUrl).not.toBe(batch.items[0].qrDataUrl);
  });

  it('rejects invalid baseUrl protocol when generating QR codes', () => {
    const prisma = createMockPrisma();
    const service = new AdminSeatingService(prisma as unknown as PrismaService);

    expect(() => service.resolveSafeBaseUrl('javascript:alert(1)')).toThrow(
      BadRequestException,
    );
  });

  it('prevents assigning an already-seated employee unless forceMove is true', async () => {
    const prisma = createMockPrisma();
    const service = new AdminSeatingService(prisma as unknown as PrismaService);

    prisma.table_seats.findUnique
      .mockResolvedValueOnce({
        id: 200,
        table_id: 2,
        seat_no: 6,
        user_id: null,
        table: { code: 'F8' },
      })
      .mockResolvedValueOnce({
        id: 50,
        table_id: 1,
        seat_no: 5,
        user_id: 443,
        table: { code: 'C4' },
      });

    prisma.users.findUnique.mockResolvedValue({
      id: 443,
      employee_id: '6730062',
      name: 'วราภรณ์ บุตรดี',
    });

    await expect(service.assignSeat(200, 443, false)).rejects.toThrow(
      ConflictException,
    );
  });

  it('throws BadRequestException when admin tries to check in a vacant seat', async () => {
    const prisma = createMockPrisma();
    const service = new AdminSeatingService(prisma as unknown as PrismaService);

    prisma.table_seats.findUnique.mockResolvedValue({
      id: 200,
      user_id: null,
      checked_in_at: null,
      checked_in_by: null,
      table: { code: 'F8' },
    });

    await expect(service.adminToggleCheckIn(200, true, 2)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('throws NotFoundException when deleting a non-existent table', async () => {
    const prisma = createMockPrisma();
    const service = new AdminSeatingService(prisma as unknown as PrismaService);

    prisma.event_tables.findUnique.mockResolvedValue(null);
    await expect(service.deleteTable(999)).rejects.toThrow(NotFoundException);
  });
});
