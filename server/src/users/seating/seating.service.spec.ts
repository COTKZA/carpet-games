vi.mock('../../prisma/prisma.service.js', () => ({
  PrismaService: class PrismaService {},
}));

import type { PrismaService } from '../../prisma/prisma.service.js';
import { UsersSeatingService } from './seating.service.js';

function createMockPrisma() {
  return {
    event_tables: {
      findUnique: vi.fn(),
    },
    table_seats: {
      findUnique: vi.fn(),
      updateMany: vi.fn(),
    },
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
      {
        id: 12,
        table_id: 1,
        seat_no: 2,
        user_id: 304,
        checked_in_at: null,
        checked_in_by: null,
        user: {
          id: 304,
          employee_id: '6730083',
          name: 'อัจฉริยา คุ้มทรัพย์',
          departments: { name: 'บัญชี/การเงิน' },
        },
        checker: null,
      },
    ],
  };
}

describe('UsersSeatingService', () => {
  it('checks in employee when scanning their assigned table with valid QR token', async () => {
    const prisma = createMockPrisma();
    const service = new UsersSeatingService(prisma as unknown as PrismaService);

    prisma.event_tables.findUnique
      .mockResolvedValueOnce({
        id: 1,
        code: 'A1',
        zone: 'A',
        row_number: 1,
        qr_token: 'validToken12',
      })
      .mockResolvedValueOnce(makeRawTable('A1', 'validToken12'));

    prisma.table_seats.findUnique.mockResolvedValue({
      id: 11,
      table_id: 1,
      seat_no: 1,
      user_id: 38,
      checked_in_at: null,
      table: { id: 1, code: 'A1', zone: 'A', row_number: 1 },
    });

    prisma.table_seats.updateMany.mockResolvedValue({ count: 1 });

    const { result, changedTableCode } = await service.checkInByQr(
      38,
      'a1',
      'validToken12',
    );

    expect(result.status).toBe('checked_in');
    expect(result.mySeatNo).toBe(1);
    expect(result.checkedInAt).toBeTruthy();
    expect(result.table?.code).toBe('A1');
    expect('qrToken' in (result.table ?? {})).toBe(false);
    expect(changedTableCode).toBe('A1');
    expect(prisma.table_seats.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 11, checked_in_at: null },
      }),
    );
  });

  it('returns already_checked_in without overwriting original check-in timestamp', async () => {
    const prisma = createMockPrisma();
    const service = new UsersSeatingService(prisma as unknown as PrismaService);
    const originalTime = new Date('2026-12-21T10:00:00.000Z');

    prisma.event_tables.findUnique
      .mockResolvedValueOnce({
        id: 1,
        code: 'A1',
        zone: 'A',
        row_number: 1,
        qr_token: 'validToken12',
      })
      .mockResolvedValueOnce(makeRawTable('A1', 'validToken12'));

    prisma.table_seats.findUnique.mockResolvedValue({
      id: 11,
      table_id: 1,
      seat_no: 1,
      user_id: 38,
      checked_in_at: originalTime,
      table: { id: 1, code: 'A1', zone: 'A', row_number: 1 },
    });

    const { result, changedTableCode } = await service.checkInByQr(
      38,
      'A1',
      'validToken12',
    );

    expect(result.status).toBe('already_checked_in');
    expect(result.checkedInAt).toBe(originalTime.toISOString());
    expect(changedTableCode).toBeNull();
    expect(prisma.table_seats.updateMany).not.toHaveBeenCalled();
  });

  it('rejects check-in when employee scans a different table and guides to assigned table', async () => {
    const prisma = createMockPrisma();
    const service = new UsersSeatingService(prisma as unknown as PrismaService);

    prisma.event_tables.findUnique.mockResolvedValue({
      id: 20,
      code: 'B5',
      zone: 'B',
      row_number: 5,
      qr_token: 'tokenB5',
    });

    prisma.table_seats.findUnique.mockResolvedValue({
      id: 11,
      table_id: 1,
      seat_no: 3,
      user_id: 38,
      checked_in_at: null,
      table: { id: 1, code: 'A1', zone: 'A', row_number: 1 },
    });

    const { result, changedTableCode } = await service.checkInByQr(
      38,
      'B5',
      'tokenB5',
    );

    expect(result.status).toBe('wrong_table');
    expect(result.scannedTableCode).toBe('B5');
    expect(result.assignedTable).toEqual({
      code: 'A1',
      zone: 'A',
      rowNumber: 1,
    });
    expect(result.assignedSeatNo).toBe(3);
    expect(changedTableCode).toBeNull();
    expect(prisma.table_seats.updateMany).not.toHaveBeenCalled();
  });

  it('returns invalid_token when QR token does not match', async () => {
    const prisma = createMockPrisma();
    const service = new UsersSeatingService(prisma as unknown as PrismaService);

    prisma.event_tables.findUnique.mockResolvedValue({
      id: 1,
      code: 'A1',
      zone: 'A',
      row_number: 1,
      qr_token: 'correctToken',
    });

    const { result, changedTableCode } = await service.checkInByQr(
      38,
      'A1',
      'wrongToken!!',
    );

    expect(result.status).toBe('invalid_token');
    expect(changedTableCode).toBeNull();
  });

  it('returns no_seat when employee is not assigned to any table', async () => {
    const prisma = createMockPrisma();
    const service = new UsersSeatingService(prisma as unknown as PrismaService);

    prisma.event_tables.findUnique.mockResolvedValue({
      id: 1,
      code: 'A1',
      zone: 'A',
      row_number: 1,
      qr_token: 'tokenA1',
    });
    prisma.table_seats.findUnique.mockResolvedValue(null);

    const { result, changedTableCode } = await service.checkInByQr(
      999,
      'A1',
      'tokenA1',
    );

    expect(result.status).toBe('no_seat');
    expect(changedTableCode).toBeNull();
  });
});
