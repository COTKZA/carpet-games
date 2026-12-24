import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

vi.mock('../../prisma/prisma.service.js', () => ({
  PrismaService: class PrismaService {},
}));

import type { PrismaService } from '../../prisma/prisma.service.js';
import { AdminEmployeesService } from './employees.service.js';

describe('AdminEmployeesService', () => {
  describe('findAll', () => {
    it('filters by exact department name after trimming', async () => {
      const findManyMock = vi.fn().mockResolvedValue([
        {
          id: 1,
          employee_id: 'EMP001',
          name: 'สมชาย',
          role: 'user',
          departments: { id: 2, name: 'ฝ่ายผลิต' },
          room_participants: [],
        },
      ]);
      const prisma = {
        users: { findMany: findManyMock },
      } as unknown as PrismaService;

      const service = new AdminEmployeesService(prisma);
      const result = await service.findAll({ department: '  ฝ่ายผลิต  ' });

      expect(findManyMock).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            AND: [{ departments: { is: { name: 'ฝ่ายผลิต' } } }],
          },
        }),
      );
      expect(result.data).toHaveLength(1);
      expect(result.data[0].department).toBe('ฝ่ายผลิต');
      expect(result.pagination).toEqual({
        total: 1,
        page: 1,
        limit: 10,
        total_page: 1,
      });
    });

    it('filters employees with unassigned department when department is "ไม่ระบุแผนก"', async () => {
      const findManyMock = vi.fn().mockResolvedValue([
        {
          id: 2,
          employee_id: 'EMP002',
          name: 'สมหญิง',
          role: 'user',
          departments: null,
          room_participants: [],
        },
      ]);
      const prisma = {
        users: { findMany: findManyMock },
      } as unknown as PrismaService;

      const service = new AdminEmployeesService(prisma);
      const result = await service.findAll({ department: 'ไม่ระบุแผนก' });

      expect(findManyMock).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            AND: [
              {
                OR: [
                  { department_id: null },
                  { departments: { is: { name: null } } },
                  { departments: { is: { name: '' } } },
                ],
              },
            ],
          },
        }),
      );
      expect(result.data).toHaveLength(1);
      expect(result.data[0].department).toBe('ไม่ระบุแผนก');
    });

    it('does not apply department filter when department is "all" (case-insensitive)', async () => {
      const findManyMock = vi.fn().mockResolvedValue([]);
      const prisma = {
        users: { findMany: findManyMock },
      } as unknown as PrismaService;

      const service = new AdminEmployeesService(prisma);
      await service.findAll({ department: ' ALL ' });

      expect(findManyMock).toHaveBeenCalledWith(
        expect.objectContaining({
          where: undefined,
        }),
      );
    });

    it('combines search and department with AND and computes pagination from filtered results', async () => {
      const findManyMock = vi.fn().mockResolvedValue([
        {
          id: 10,
          employee_id: 'EMP010',
          name: 'สมศักดิ์ 1',
          role: 'user',
          departments: { id: 5, name: 'ฝ่ายไอที' },
          room_participants: [
            {
              score: 500,
              correct_count: 2,
              answered_count: 2,
              room: { status: 'finished' },
            },
          ],
        },
        {
          id: 11,
          employee_id: 'EMP011',
          name: 'สมศักดิ์ 2',
          role: 'user',
          departments: { id: 5, name: 'ฝ่ายไอที' },
          room_participants: [],
        },
      ]);
      const prisma = {
        users: { findMany: findManyMock },
      } as unknown as PrismaService;

      const service = new AdminEmployeesService(prisma);
      const result = await service.findAll({
        search: ' สมศักดิ์ ',
        department: 'ฝ่ายไอที',
        page: 2,
        limit: 1,
      });

      expect(findManyMock).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            AND: [
              {
                OR: [
                  { name: { contains: 'สมศักดิ์' } },
                  { employee_id: { contains: 'สมศักดิ์' } },
                  { departments: { name: { contains: 'สมศักดิ์' } } },
                  {
                    table_seat: {
                      is: { table: { code: { contains: 'สมศักดิ์' } } },
                    },
                  },
                ],
              },
              { departments: { is: { name: 'ฝ่ายไอที' } } },
            ],
          },
        }),
      );
      expect(result.data.map((item) => item.id)).toEqual([11]);
      expect(result.pagination).toEqual({
        total: 2,
        page: 2,
        limit: 1,
        total_page: 2,
      });
    });

    it('returns tableCode, seatNo, and isCheckedIn for assigned and unassigned employees', async () => {
      const findManyMock = vi.fn().mockResolvedValue([
        {
          id: 1,
          employee_id: '6420035',
          name: 'อภิชัย ทองไทย',
          role: 'user',
          departments: { id: 8, name: 'การตลาด' },
          table_seat: {
            seat_no: 1,
            checked_in_at: new Date('2026-12-21T11:00:00.000Z'),
            table: { code: 'A1' },
          },
          room_participants: [],
        },
        {
          id: 2,
          employee_id: '6750127',
          name: 'จิระศักดิ์ สุขตะกั่ว',
          role: 'admin',
          departments: { id: 2, name: 'เทคโนโลยีสารสนเทศ/จัดซื้อ' },
          table_seat: null,
          room_participants: [],
        },
      ]);
      const prisma = {
        users: { findMany: findManyMock },
      } as unknown as PrismaService;

      const service = new AdminEmployeesService(prisma);
      const result = await service.findAll();

      expect(result.data[0]).toMatchObject({
        id: 1,
        tableCode: 'A1',
        seatNo: 1,
        isCheckedIn: true,
      });
      expect(result.data[1]).toMatchObject({
        id: 2,
        tableCode: null,
        seatNo: null,
        isCheckedIn: false,
      });
    });

    it('filters by seating status assigned and unassigned', async () => {
      const findManyMock = vi.fn().mockResolvedValue([]);
      const prisma = {
        users: { findMany: findManyMock },
      } as unknown as PrismaService;

      const service = new AdminEmployeesService(prisma);

      await service.findAll({ seating: 'assigned' });
      expect(findManyMock).toHaveBeenLastCalledWith(
        expect.objectContaining({
          where: { AND: [{ table_seat: { isNot: null } }] },
        }),
      );

      await service.findAll({ seating: 'unassigned' });
      expect(findManyMock).toHaveBeenLastCalledWith(
        expect.objectContaining({
          where: { AND: [{ table_seat: { is: null } }] },
        }),
      );
    });
  });

  describe('listDepartments', () => {
    it('returns non-empty trimmed departments ordered by name', async () => {
      const prisma = {
        departments: {
          findMany: vi.fn().mockResolvedValue([
            { id: 1, name: '  การตลาด  ' },
            { id: 2, name: '   ' },
            { id: 3, name: null },
            { id: 4, name: 'ฝ่ายไอที' },
          ]),
        },
      } as unknown as PrismaService;

      const service = new AdminEmployeesService(prisma);
      const result = await service.listDepartments();

      expect(result).toEqual({
        data: [
          { id: 1, name: 'การตลาด' },
          { id: 4, name: 'ฝ่ายไอที' },
        ],
      });
    });
  });

  describe('create', () => {
    it('creates an employee, creates missing department, and returns zeroed stats', async () => {
      const createDeptMock = vi.fn().mockResolvedValue({ id: 12 });
      const createUserMock = vi.fn().mockResolvedValue({
        id: 55,
        employee_id: 'EMP055',
        name: 'สมชาย ใจดี',
        role: 'user',
        departments: { id: 12, name: 'ฝ่ายผลิต' },
      });

      const prisma = {
        users: {
          findUnique: vi.fn().mockResolvedValue(null),
          create: createUserMock,
        },
        departments: {
          findFirst: vi.fn().mockResolvedValue(null),
          create: createDeptMock,
        },
      } as unknown as PrismaService;

      const service = new AdminEmployeesService(prisma);
      const result = await service.create({
        employeeId: ' EMP055 ',
        fullName: ' สมชาย ใจดี ',
        department: ' ฝ่ายผลิต ',
      });

      expect(createDeptMock).toHaveBeenCalledWith({
        data: { name: 'ฝ่ายผลิต' },
        select: { id: true },
      });
      expect(createUserMock).toHaveBeenCalledWith({
        data: {
          employee_id: 'EMP055',
          name: 'สมชาย ใจดี',
          department_id: 12,
          role: 'user',
        },
        include: {
          departments: { select: { id: true, name: true } },
        },
      });
      expect(result).toEqual({
        data: {
          id: 55,
          employeeId: 'EMP055',
          fullName: 'สมชาย ใจดี',
          department: 'ฝ่ายผลิต',
          tableCode: null,
          seatNo: null,
          isCheckedIn: false,
          gamesPlayed: 0,
          totalScore: 0,
          avgAccuracy: 0,
          role: 'user',
        },
        message: 'เพิ่มพนักงานสำเร็จ',
      });
    });

    it('throws ConflictException when employeeId already exists', async () => {
      const prisma = {
        users: {
          findUnique: vi.fn().mockResolvedValue({ id: 9 }),
        },
      } as unknown as PrismaService;

      const service = new AdminEmployeesService(prisma);

      await expect(
        service.create({
          employeeId: 'EMP009',
          fullName: 'ซ้ำกัน',
        }),
      ).rejects.toThrow(ConflictException);
    });

    it('throws ConflictException when Prisma throws P2002 race condition', async () => {
      const prisma = {
        users: {
          findUnique: vi.fn().mockResolvedValue(null),
          create: vi.fn().mockRejectedValue({ code: 'P2002' }),
        },
        departments: {
          findFirst: vi.fn(),
          create: vi.fn(),
        },
      } as unknown as PrismaService;

      const service = new AdminEmployeesService(prisma);

      await expect(
        service.create({
          employeeId: 'EMP099',
          fullName: 'Race Condition',
          department: 'ไม่ระบุแผนก',
        }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('update', () => {
    it('updates employee fields and recalculates game stats', async () => {
      const updateUserMock = vi.fn().mockResolvedValue({
        id: 20,
        employee_id: 'EMP020',
        name: 'สุดา ใหม่',
        role: 'admin',
        departments: { id: 3, name: 'บุคคล' },
        room_participants: [
          {
            score: 1200,
            correct_count: 4,
            answered_count: 5,
            room: { status: 'finished' },
          },
          {
            score: 0,
            correct_count: 0,
            answered_count: 0,
            room: { status: 'open' },
          },
        ],
      });

      const prisma = {
        users: {
          findUnique: vi
            .fn()
            .mockResolvedValueOnce({
              id: 20,
              employee_id: 'EMP020',
              role: 'user',
            }),
          update: updateUserMock,
        },
        departments: {
          findFirst: vi.fn().mockResolvedValue({ id: 3 }),
        },
      } as unknown as PrismaService;

      const service = new AdminEmployeesService(prisma);
      const result = await service.update(
        20,
        { fullName: 'สุดา ใหม่', department: 'บุคคล', role: 'admin' },
        1,
      );

      expect(result).toEqual({
        data: {
          id: 20,
          employeeId: 'EMP020',
          fullName: 'สุดา ใหม่',
          department: 'บุคคล',
          tableCode: null,
          seatNo: null,
          isCheckedIn: false,
          gamesPlayed: 1,
          totalScore: 1200,
          avgAccuracy: 80,
          role: 'admin',
        },
        message: 'อัปเดตข้อมูลพนักงานสำเร็จ',
      });
    });

    it('throws NotFoundException when employee does not exist', async () => {
      const prisma = {
        users: {
          findUnique: vi.fn().mockResolvedValue(null),
        },
      } as unknown as PrismaService;

      const service = new AdminEmployeesService(prisma);

      await expect(service.update(999, { fullName: 'ไม่มี' }, 1)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('throws ConflictException when new employeeId belongs to another user', async () => {
      const prisma = {
        users: {
          findUnique: vi
            .fn()
            .mockResolvedValueOnce({
              id: 20,
              employee_id: 'EMP020',
              role: 'user',
            })
            .mockResolvedValueOnce({ id: 21 }),
        },
      } as unknown as PrismaService;

      const service = new AdminEmployeesService(prisma);

      await expect(
        service.update(20, { employeeId: 'EMP021' }, 1),
      ).rejects.toThrow(ConflictException);
    });

    it('blocks self-demotion from admin to user', async () => {
      const prisma = {
        users: {
          findUnique: vi.fn().mockResolvedValue({
            id: 1,
            employee_id: 'ADM001',
            role: 'admin',
          }),
        },
      } as unknown as PrismaService;

      const service = new AdminEmployeesService(prisma);

      await expect(service.update(1, { role: 'user' }, 1)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('blocks demoting the last remaining admin', async () => {
      const prisma = {
        users: {
          findUnique: vi.fn().mockResolvedValue({
            id: 2,
            employee_id: 'ADM002',
            role: 'admin',
          }),
          count: vi.fn().mockResolvedValue(1),
        },
      } as unknown as PrismaService;

      const service = new AdminEmployeesService(prisma);

      await expect(service.update(2, { role: 'user' }, 99)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('remove', () => {
    it('clears non-cascading foreign keys in a transaction before deleting user', async () => {
      const quizSetsUpdateMany = vi.fn().mockResolvedValue({ count: 1 });
      const roomsUpdateMany = vi.fn().mockResolvedValue({ count: 1 });
      const luckyDrawsUpdateMany = vi.fn().mockResolvedValue({ count: 1 });
      const usersDelete = vi.fn().mockResolvedValue({ id: 30 });
      const transactionMock = vi
        .fn()
        .mockImplementation(async (ops: Promise<unknown>[]) => Promise.all(ops));

      const prisma = {
        users: {
          findUnique: vi.fn().mockResolvedValue({ id: 30, role: 'user' }),
          delete: usersDelete,
        },
        quiz_sets: { updateMany: quizSetsUpdateMany },
        rooms: { updateMany: roomsUpdateMany },
        lucky_draws: { updateMany: luckyDrawsUpdateMany },
        $transaction: transactionMock,
      } as unknown as PrismaService;

      const service = new AdminEmployeesService(prisma);
      const result = await service.remove(30, 1);

      expect(transactionMock).toHaveBeenCalledTimes(1);
      expect(quizSetsUpdateMany).toHaveBeenCalledWith({
        where: { created_by: 30 },
        data: { created_by: null },
      });
      expect(roomsUpdateMany).toHaveBeenCalledWith({
        where: { host_user_id: 30 },
        data: { host_user_id: null },
      });
      expect(luckyDrawsUpdateMany).toHaveBeenCalledWith({
        where: { drawn_by_user_id: 30 },
        data: { drawn_by_user_id: null },
      });
      expect(usersDelete).toHaveBeenCalledWith({ where: { id: 30 } });
      expect(result).toEqual({
        data: { id: 30 },
        message: 'ลบพนักงานสำเร็จ',
      });
    });

    it('throws NotFoundException when user does not exist', async () => {
      const prisma = {
        users: {
          findUnique: vi.fn().mockResolvedValue(null),
        },
      } as unknown as PrismaService;

      const service = new AdminEmployeesService(prisma);

      await expect(service.remove(404, 1)).rejects.toThrow(NotFoundException);
    });

    it('blocks deleting own active account', async () => {
      const prisma = {
        users: {
          findUnique: vi.fn().mockResolvedValue({ id: 1, role: 'admin' }),
        },
      } as unknown as PrismaService;

      const service = new AdminEmployeesService(prisma);

      await expect(service.remove(1, 1)).rejects.toThrow(BadRequestException);
    });

    it('blocks deleting the last remaining admin', async () => {
      const prisma = {
        users: {
          findUnique: vi.fn().mockResolvedValue({ id: 2, role: 'admin' }),
          count: vi.fn().mockResolvedValue(1),
        },
      } as unknown as PrismaService;

      const service = new AdminEmployeesService(prisma);

      await expect(service.remove(2, 99)).rejects.toThrow(BadRequestException);
    });
  });
});
