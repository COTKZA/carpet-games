import { BadRequestException, NotFoundException } from '@nestjs/common';

vi.mock('../../prisma/prisma.service.js', () => ({
  PrismaService: class PrismaService {},
}));
vi.mock('../../users/game/game.gateway.js', () => ({
  GameGateway: class GameGateway {},
}));

import type { PrismaService } from '../../prisma/prisma.service.js';
import type { GameGateway } from '../../users/game/game.gateway.js';
import { AdminLuckyDrawService } from './lucky-draw.service.js';

describe('AdminLuckyDrawService', () => {
  it('includes only checked-in users while excluding unchecked-in users, admins, and prior winners', async () => {
    const prisma = {
      table_seats: {
        findMany: vi.fn().mockResolvedValue([
          {
            user_id: 1,
            seat_no: 1,
            checked_in_at: new Date('2026-12-21T08:00:00.000Z'),
            table: { code: 'A1' },
          },
          {
            user_id: 2,
            seat_no: 2,
            checked_in_at: new Date('2026-12-21T08:05:00.000Z'),
            table: { code: 'A1' },
          },
          {
            user_id: 3,
            seat_no: 1,
            checked_in_at: new Date('2026-12-21T08:10:00.000Z'),
            table: { code: 'B2' },
          },
          {
            user_id: 4,
            seat_no: 2,
            checked_in_at: new Date('2026-12-21T08:15:00.000Z'),
            table: { code: 'B2' },
          },
          {
            user_id: 5,
            seat_no: 3,
            checked_in_at: null,
            table: { code: 'B2' },
          },
        ]),
      },
      lucky_draws: {
        findMany: vi.fn().mockResolvedValue([
          { user_id: 4, lucky_prizes: { name: 'บัตรกำนัล 500 บาท' } },
        ]),
      },
      users: {
        findMany: vi.fn().mockResolvedValue([
          {
            id: 1,
            employee_id: 'ADM001',
            name: 'Admin User',
            role: 'admin',
            departments: { name: 'IT' },
          },
          {
            id: 2,
            employee_id: 'EMP002',
            name: 'Somchai',
            role: 'user',
            departments: { name: 'ทอ' },
          },
          {
            id: 3,
            employee_id: 'EMP003',
            name: 'Suda',
            role: 'user',
            departments: { name: 'ย้อม' },
          },
          {
            id: 4,
            employee_id: 'EMP004',
            name: 'Prior Winner',
            role: 'user',
            departments: { name: 'การเงิน' },
          },
        ]),
      },
    } as unknown as PrismaService;

    const gateway = {
      getOnlineUserIds: vi.fn().mockReturnValue([1, 3, 5]),
    } as unknown as GameGateway;

    const service = new AdminLuckyDrawService(prisma, gateway);
    const result = await service.getEligibleUsers({
      mode: 'checked_in',
      excludeAdmins: true,
      excludePreviousWinners: true,
    });

    expect(result.data.map((u) => u.id)).toEqual([2, 3]);
    expect(result.summary.totalCheckedIn).toBe(3);
    expect(result.summary.totalAssignedSeats).toBe(5);
    expect(result.summary.eligibleCount).toBe(2);
    expect(result.summary).toMatchObject({
      removedDisqualified: 0,
      removedPreviousWinners: 1,
      removedOtherDepartments: 0,
    });
    expect(result.data[0].isCheckedIn).toBe(true);
    expect(result.data[0].tableCode).toBe('A1');
    expect(result.data[0].seatNo).toBe(2);
    expect(result.data[1].isCheckedIn).toBe(true);
    expect(result.data[1].tableCode).toBe('B2');
    expect(result.data[1].seatNo).toBe(1);
  });

  it('rejects draw when prize stock is exhausted', async () => {
    const prisma = {
      lucky_prizes: {
        findFirst: vi.fn().mockResolvedValue({
          id: 7,
          name: 'ทองคำ 1 สลึง',
          quantity: 1,
          is_active: true,
          _count: { lucky_draws: 1 },
        }),
      },
    } as unknown as PrismaService;
    const gateway = {
      getOnlineUserIds: vi.fn().mockReturnValue([2]),
    } as unknown as GameGateway;

    const service = new AdminLuckyDrawService(prisma, gateway);

    await expect(service.executeDraw({ prizeId: 7 }, 1)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('draws a winner from checked-in pool and saves confirmed record with checked_in source', async () => {
    const createMock = vi.fn().mockResolvedValue({
      id: 99,
      eligibility_source: 'checked_in',
      status: 'confirmed',
      drawn_at: new Date('2026-12-04T09:00:00.000Z'),
      lucky_prizes: { id: 7, name: 'บัตรกำนัล 1,000 บาท' },
      users_lucky_draws_user_idTousers: {
        id: 5,
        employee_id: 'EMP005',
        name: 'Checked-In User',
        departments: { name: 'การตลาด' },
      },
      rooms: null,
      users_lucky_draws_drawn_by_user_idTousers: { id: 1, name: 'Admin' },
    });

    const prisma = {
      lucky_prizes: {
        findFirst: vi.fn().mockResolvedValue({
          id: 7,
          name: 'บัตรกำนัล 1,000 บาท',
          quantity: 2,
          is_active: true,
          _count: { lucky_draws: 0 },
        }),
      },
      table_seats: {
        findMany: vi.fn().mockResolvedValue([
          {
            user_id: 5,
            seat_no: 1,
            checked_in_at: new Date('2026-12-04T08:00:00.000Z'),
            table: { code: 'A1' },
          },
        ]),
      },
      lucky_draws: {
        findMany: vi.fn().mockResolvedValue([]),
        create: createMock,
      },
      users: {
        findMany: vi.fn().mockResolvedValue([
          {
            id: 5,
            employee_id: 'EMP005',
            name: 'Checked-In User',
            role: 'user',
            departments: { name: 'การตลาด' },
          },
        ]),
      },
      $transaction: vi.fn().mockImplementation(async (ops: Promise<unknown>[]) =>
        Promise.all(ops),
      ),
    } as unknown as PrismaService;

    const gateway = {
      getOnlineUserIds: vi.fn().mockReturnValue([]),
    } as unknown as GameGateway;

    const service = new AdminLuckyDrawService(prisma, gateway);
    const res = await service.executeDraw({ prizeId: 7, count: 1 }, 1);

    expect(createMock).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          eligibility_source: 'checked_in',
          room_id: null,
        }),
      }),
    );
    expect(res.data.winners).toHaveLength(1);
    expect(res.data.winners[0].userId).toBe(5);
    expect(res.data.prize.remainingCount).toBe(1);
  });

  it('throws NotFoundException when cancelling unknown draw id', async () => {
    const prisma = {
      lucky_draws: {
        findUnique: vi.fn().mockResolvedValue(null),
      },
    } as unknown as PrismaService;
    const gateway = {
      getOnlineUserIds: vi.fn().mockReturnValue([]),
    } as unknown as GameGateway;

    const service = new AdminLuckyDrawService(prisma, gateway);
    await expect(service.cancelWinner(1234)).rejects.toThrow(NotFoundException);
  });

  it('supports excludedUserIds filtering in checked-in pool', async () => {
    const findUsersMock = vi.fn().mockResolvedValue([
      {
        id: 2,
        employee_id: 'EMP002',
        name: 'Somchai',
        role: 'user',
        departments: { name: 'ทอ' },
      },
      {
        id: 3,
        employee_id: 'EMP003',
        name: 'Suda',
        role: 'user',
        departments: { name: 'ย้อม' },
      },
    ]);
    const prisma = {
      table_seats: {
        findMany: vi.fn().mockResolvedValue([
          {
            user_id: 2,
            seat_no: 1,
            checked_in_at: new Date('2026-12-21T08:00:00.000Z'),
            table: { code: 'A1' },
          },
          {
            user_id: 3,
            seat_no: 2,
            checked_in_at: new Date('2026-12-21T08:05:00.000Z'),
            table: { code: 'A1' },
          },
        ]),
      },
      lucky_draws: { findMany: vi.fn().mockResolvedValue([]) },
      users: { findMany: findUsersMock },
    } as unknown as PrismaService;
    const gateway = {
      getOnlineUserIds: vi.fn().mockReturnValue([]),
    } as unknown as GameGateway;

    const service = new AdminLuckyDrawService(prisma, gateway);
    const result = await service.getEligibleUsers({
      mode: 'checked_in',
      excludedUserIds: [2],
    });

    expect(findUsersMock).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: { in: [2, 3] } } }),
    );
    expect(result.data.map((u) => u.id)).toEqual([3]);
  });

  it('cancels multiple draws in a batch and restores prize quota', async () => {
    const updateManyMock = vi.fn().mockResolvedValue({ count: 2 });
    const prisma = {
      lucky_draws: {
        updateMany: updateManyMock,
      },
    } as unknown as PrismaService;
    const gateway = {
      getOnlineUserIds: vi.fn().mockReturnValue([]),
    } as unknown as GameGateway;

    const service = new AdminLuckyDrawService(prisma, gateway);
    const result = await service.cancelWinnersBatch([10, 11, 10]);

    expect(updateManyMock).toHaveBeenCalledWith({
      where: {
        id: { in: [10, 11] },
        status: { not: 'cancelled' },
      },
      data: { status: 'cancelled' },
    });
    expect(result.data.cancelledCount).toBe(2);
  });

  it('includes manually added users even when offline and creates/updates participants', async () => {
    const createUserMock = vi.fn().mockResolvedValue({
      id: 42,
      employee_id: 'EMP042',
      name: 'Niran',
      role: 'user',
      departments: { name: 'ฝ่ายไอที' },
    });
    const updateUserMock = vi.fn().mockResolvedValue({
      id: 42,
      employee_id: 'EMP042',
      name: 'Niran Updated',
      role: 'user',
      departments: { name: 'การตลาด' },
    });
    const prisma = {
      departments: {
        findFirst: vi
          .fn()
          .mockResolvedValueOnce({ id: 9 })
          .mockResolvedValueOnce(null),
        create: vi.fn().mockResolvedValue({ id: 12 }),
      },
      users: {
        findUnique: vi
          .fn()
          .mockResolvedValueOnce(null)
          .mockResolvedValueOnce({
            id: 42,
            employee_id: 'EMP042',
            name: 'Niran',
            role: 'user',
            departments: { name: 'ฝ่ายไอที' },
          }),
        create: createUserMock,
        update: updateUserMock,
        findMany: vi.fn().mockResolvedValue([
          {
            id: 42,
            employee_id: 'EMP042',
            name: 'Niran Updated',
            role: 'user',
            departments: { name: 'การตลาด' },
          },
        ]),
      },
      table_seats: { findMany: vi.fn().mockResolvedValue([]) },
      lucky_draws: { findMany: vi.fn().mockResolvedValue([]) },
    } as unknown as PrismaService;
    const gateway = {
      getOnlineUserIds: vi.fn().mockReturnValue([]),
    } as unknown as GameGateway;

    const service = new AdminLuckyDrawService(prisma, gateway);
    const created = await service.createParticipant({
      employeeId: 'EMP042',
      fullName: 'Niran',
      department: 'ฝ่ายไอที',
    });
    expect(created.data.id).toBe(42);
    expect(created.data.department).toBe('ฝ่ายไอที');

    const updated = await service.updateParticipant(42, {
      fullName: 'Niran Updated',
      department: 'การตลาด',
    });
    expect(updated.data.fullName).toBe('Niran Updated');
    expect(updated.data.department).toBe('การตลาด');

    const pool = await service.getEligibleUsers({
      mode: 'checked_in',
      includedUserIds: [42],
    });
    expect(pool.data.map((u) => u.id)).toEqual([42]);
  });

  it('lists selectable users from users table with departments, online/winner flags, and search/department filters', async () => {
    const prisma = {
      users: {
        findMany: vi.fn().mockResolvedValue([
          {
            id: 1,
            employee_id: 'ADM001',
            name: 'Admin One',
            role: 'admin',
            departments: { name: 'ฝ่ายไอที' },
          },
          {
            id: 2,
            employee_id: 'EMP002',
            name: 'Somchai',
            role: 'user',
            departments: { name: 'การตลาด' },
          },
          {
            id: 3,
            employee_id: null,
            name: null,
            role: null,
            departments: null,
          },
        ]),
      },
      lucky_draws: {
        findMany: vi.fn().mockResolvedValue([
          { user_id: 2, lucky_prizes: { name: 'ทองคำ 1 สลึง' } },
        ]),
      },
    } as unknown as PrismaService;
    const gateway = {
      getOnlineUserIds: vi.fn().mockReturnValue([2]),
    } as unknown as GameGateway;

    const service = new AdminLuckyDrawService(prisma, gateway);

    const all = await service.listSelectableUsers();
    expect(all.departments).toEqual(['การตลาด', 'ฝ่ายไอที', 'ไม่ระบุแผนก']);
    expect(all.data).toEqual([
      {
        id: 1,
        employeeId: 'ADM001',
        fullName: 'Admin One',
        department: 'ฝ่ายไอที',
        role: 'admin',
        isOnline: false,
        alreadyWon: false,
        wonPrizes: [],
      },
      {
        id: 2,
        employeeId: 'EMP002',
        fullName: 'Somchai',
        department: 'การตลาด',
        role: 'user',
        isOnline: true,
        alreadyWon: true,
        wonPrizes: ['ทองคำ 1 สลึง'],
      },
      {
        id: 3,
        employeeId: '-',
        fullName: 'ไม่ระบุชื่อ',
        department: 'ไม่ระบุแผนก',
        role: 'user',
        isOnline: false,
        alreadyWon: false,
        wonPrizes: [],
      },
    ]);

    const byDept = await service.listSelectableUsers({ department: 'ฝ่ายไอที' });
    expect(byDept.data.map((u) => u.id)).toEqual([1]);
    expect(byDept.departments).toEqual(['การตลาด', 'ฝ่ายไอที', 'ไม่ระบุแผนก']);

    const bySearch = await service.listSelectableUsers({
      search: 'emp002',
      department: 'all',
    });
    expect(bySearch.data.map((u) => u.id)).toEqual([2]);
    expect(bySearch.departments).toEqual(['การตลาด', 'ฝ่ายไอที', 'ไม่ระบุแผนก']);
  });

  it('keeps manually included admin users in eligible pool even when excludeAdmins is true', async () => {
    const prisma = {
      table_seats: {
        findMany: vi.fn().mockResolvedValue([
          {
            user_id: 2,
            seat_no: 1,
            checked_in_at: new Date('2026-12-21T08:00:00.000Z'),
            table: { code: 'A1' },
          },
          {
            user_id: 3,
            seat_no: 2,
            checked_in_at: new Date('2026-12-21T08:05:00.000Z'),
            table: { code: 'A1' },
          },
        ]),
      },
      lucky_draws: { findMany: vi.fn().mockResolvedValue([]) },
      users: {
        findMany: vi.fn().mockResolvedValue([
          {
            id: 1,
            employee_id: 'ADM001',
            name: 'Included Admin',
            role: 'admin',
            departments: { name: 'ฝ่ายไอที' },
          },
          {
            id: 2,
            employee_id: 'ADM002',
            name: 'Excluded Admin',
            role: 'admin',
            departments: { name: 'ฝ่ายไอที' },
          },
          {
            id: 3,
            employee_id: 'EMP003',
            name: 'Regular User',
            role: 'user',
            departments: { name: 'การตลาด' },
          },
        ]),
      },
    } as unknown as PrismaService;
    const gateway = {
      getOnlineUserIds: vi.fn().mockReturnValue([]),
    } as unknown as GameGateway;

    const service = new AdminLuckyDrawService(prisma, gateway);
    const result = await service.getEligibleUsers({
      mode: 'checked_in',
      excludeAdmins: true,
      includedUserIds: [1],
    });

    expect(result.data.map((u) => u.id)).toEqual([3, 1]);
  });
});
