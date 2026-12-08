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
  it('combines online users and game participants without duplicates while excluding admins and prior winners', async () => {
    const prisma = {
      room_participants: {
        findMany: vi.fn().mockResolvedValue([
          {
            user_id: 2,
            is_connected: false,
            room: { id: 10, code: 'RM-101', title: 'Quiz A', status: 'finished' },
          },
          {
            user_id: 3,
            is_connected: true,
            room: { id: 10, code: 'RM-101', title: 'Quiz A', status: 'playing' },
          },
          {
            user_id: 4,
            is_connected: false,
            room: { id: 10, code: 'RM-101', title: 'Quiz A', status: 'finished' },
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
          {
            id: 5,
            employee_id: 'EMP005',
            name: 'Online Only',
            role: 'user',
            departments: { name: 'การตลาด' },
          },
        ]),
      },
    } as unknown as PrismaService;

    const gateway = {
      getOnlineUserIds: vi.fn().mockReturnValue([1, 3, 5]),
    } as unknown as GameGateway;

    const service = new AdminLuckyDrawService(prisma, gateway);
    const result = await service.getEligibleUsers({
      mode: 'both',
      excludeAdmins: true,
      excludePreviousWinners: true,
    });

    expect(result.data.map((u) => u.id)).toEqual([3, 5, 2]);
    expect(result.summary.totalOnline).toBe(2);
    expect(result.summary.totalParticipants).toBe(3);
    expect(result.summary.eligibleCount).toBe(3);
    expect(result.data[0].isOnline).toBe(true);
    expect(result.data[0].playedRoomsCount).toBe(1);
    expect(result.data[1].isOnline).toBe(true);
    expect(result.data[1].playedRoomsCount).toBe(0);
    expect(result.data[2].isOnline).toBe(false);
    expect(result.data[2].playedRoomsCount).toBe(1);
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

  it('draws a winner from eligible pool and saves confirmed record', async () => {
    const createMock = vi.fn().mockResolvedValue({
      id: 99,
      eligibility_source: 'both',
      status: 'confirmed',
      drawn_at: new Date('2026-12-04T09:00:00.000Z'),
      lucky_prizes: { id: 7, name: 'บัตรกำนัล 1,000 บาท' },
      users_lucky_draws_user_idTousers: {
        id: 5,
        employee_id: 'EMP005',
        name: 'Online Only',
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
      room_participants: {
        findMany: vi.fn().mockResolvedValue([]),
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
            name: 'Online Only',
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
      getOnlineUserIds: vi.fn().mockReturnValue([5]),
    } as unknown as GameGateway;

    const service = new AdminLuckyDrawService(prisma, gateway);
    const res = await service.executeDraw({ prizeId: 7, count: 1 }, 1);

    expect(createMock).toHaveBeenCalledTimes(1);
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

  it('supports includeAllUsers and excludedUserIds filtering in eligible pool', async () => {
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
      room_participants: { findMany: vi.fn().mockResolvedValue([]) },
      lucky_draws: { findMany: vi.fn().mockResolvedValue([]) },
      users: { findMany: findUsersMock },
    } as unknown as PrismaService;
    const gateway = {
      getOnlineUserIds: vi.fn().mockReturnValue([]),
    } as unknown as GameGateway;

    const service = new AdminLuckyDrawService(prisma, gateway);
    const result = await service.getEligibleUsers({
      mode: 'both',
      includeAllUsers: true,
      excludedUserIds: [2],
    });

    expect(findUsersMock).toHaveBeenCalledWith(
      expect.objectContaining({ where: undefined }),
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
      room_participants: { findMany: vi.fn().mockResolvedValue([]) },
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
      mode: 'both',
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
      room_participants: { findMany: vi.fn().mockResolvedValue([]) },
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
      getOnlineUserIds: vi.fn().mockReturnValue([2, 3]),
    } as unknown as GameGateway;

    const service = new AdminLuckyDrawService(prisma, gateway);
    const result = await service.getEligibleUsers({
      mode: 'both',
      excludeAdmins: true,
      includedUserIds: [1],
    });

    expect(result.data.map((u) => u.id)).toEqual([3, 1]);
  });
});
