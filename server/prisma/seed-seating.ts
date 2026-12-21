import 'dotenv/config';
import { randomBytes } from 'node:crypto';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../generated/prisma/client.js';
import {
  INITIAL_SEATING_TABLES,
  MISSING_EMPLOYEES_TO_ENSURE,
} from './data/seating-initial.js';

function generateQrToken(): string {
  return randomBytes(9).toString('base64url');
}

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is not configured in server/.env');
  }

  const resetAssignments = process.argv.includes('--reset-assignments');
  const replaceAll = process.argv.includes('--replace');
  const adapter = new PrismaMariaDb(databaseUrl);
  const prisma = new PrismaClient({ adapter });

  try {
    await prisma.$connect();

    // 1. Ensure missing employees exist in `users`
    let createdUsers = 0;
    for (const emp of MISSING_EMPLOYEES_TO_ENSURE) {
      const existing = await prisma.users.findUnique({
        where: { employee_id: emp.employeeId },
        select: { id: true },
      });

      if (!existing) {
        let departmentId: number | null = null;
        for (const deptName of emp.preferredDepartmentNames) {
          const dept = await prisma.departments.findFirst({
            where: { name: deptName },
            select: { id: true },
          });
          if (dept) {
            departmentId = dept.id;
            break;
          }
        }

        if (departmentId === null && emp.preferredDepartmentNames.length > 0) {
          const createdDept = await prisma.departments.create({
            data: { name: emp.preferredDepartmentNames[0] },
            select: { id: true },
          });
          departmentId = createdDept.id;
        }

        await prisma.users.create({
          data: {
            employee_id: emp.employeeId,
            name: emp.name,
            department_id: departmentId,
            role: 'user',
          },
        });
        createdUsers += 1;
      }
    }

    // 2. Load employee_id -> user.id lookup map
    const allUsers = await prisma.users.findMany({
      where: { employee_id: { not: null } },
      select: { id: true, employee_id: true },
    });
    const userIdByEmployeeId = new Map<string, number>();
    for (const user of allUsers) {
      if (user.employee_id) {
        userIdByEmployeeId.set(user.employee_id.trim(), user.id);
      }
    }

    let deletedSeats = 0;
    let deletedTables = 0;

    if (replaceAll) {
      const seatDel = await prisma.table_seats.deleteMany({});
      const tableDel = await prisma.event_tables.deleteMany({});
      deletedSeats = seatDel.count;
      deletedTables = tableDel.count;
    } else if (resetAssignments) {
      await prisma.table_seats.updateMany({
        data: { user_id: null, checked_in_at: null, checked_in_by: null },
      });
    }

    let createdTables = 0;
    let existingTables = 0;
    let createdSeats = 0;
    let updatedSeats = 0;
    let assignedSeats = 0;
    let vacantSeats = 0;
    const missingEmployeeIds: string[] = [];

    for (const tableSeed of INITIAL_SEATING_TABLES) {
      let table = await prisma.event_tables.findUnique({
        where: { code: tableSeed.code },
      });

      if (!table) {
        table = await prisma.event_tables.create({
          data: {
            code: tableSeed.code,
            zone: tableSeed.zone,
            row_number: tableSeed.rowNumber,
            capacity: tableSeed.capacity,
            qr_token: generateQrToken(),
          },
        });
        createdTables += 1;
      } else {
        existingTables += 1;
      }

      for (const seatSeed of tableSeed.seats) {
        let targetUserId: number | null = null;
        if (seatSeed.employeeId) {
          const resolvedId = userIdByEmployeeId.get(seatSeed.employeeId);
          if (resolvedId) {
            targetUserId = resolvedId;
          } else {
            missingEmployeeIds.push(
              `${seatSeed.employeeId} (${tableSeed.code}#${seatSeed.seatNo})`,
            );
          }
        }

        const existingSeat = await prisma.table_seats.findUnique({
          where: {
            table_id_seat_no: {
              table_id: table.id,
              seat_no: seatSeed.seatNo,
            },
          },
        });

        if (!existingSeat) {
          // Ensure user is not already seated elsewhere before creating
          if (targetUserId !== null) {
            const occupiedElsewhere = await prisma.table_seats.findUnique({
              where: { user_id: targetUserId },
              select: { id: true },
            });
            if (occupiedElsewhere) {
              targetUserId = null;
            }
          }

          await prisma.table_seats.create({
            data: {
              table_id: table.id,
              seat_no: seatSeed.seatNo,
              user_id: targetUserId,
            },
          });
          createdSeats += 1;
          if (targetUserId !== null) assignedSeats += 1;
          else vacantSeats += 1;
        } else if (resetAssignments) {
          await prisma.table_seats.update({
            where: { id: existingSeat.id },
            data: {
              user_id: targetUserId,
              checked_in_at: null,
              checked_in_by: null,
            },
          });
          updatedSeats += 1;
          if (targetUserId !== null) assignedSeats += 1;
          else vacantSeats += 1;
        } else {
          if (existingSeat.user_id !== null) assignedSeats += 1;
          else vacantSeats += 1;
        }
      }
    }

    console.log('Seeding seating tables completed:', {
      replaceAll,
      deletedTables,
      deletedSeats,
      createdUsers,
      createdTables,
      existingTables,
      createdSeats,
      updatedSeats,
      assignedSeats,
      vacantSeats,
      missingEmployeeIds,
    });
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error('Failed to seed seating tables:', err);
  process.exit(1);
});
