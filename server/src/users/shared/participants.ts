import type { Prisma } from '../../../generated/prisma/client.js';

/** จำนวนรายชื่อสูงสุดที่ส่งให้ผู้เล่นต่อครั้ง ที่เหลือโหลดเมื่อกดดูเพิ่ม */
export const PLAYER_LIST_LIMIT = 50;

/** ลำดับอันดับคะแนน ใช้ id ตัดสินเมื่อเข้าห้องในวินาทีเดียวกัน */
export const RANK_ORDER: Prisma.room_participantsOrderByWithRelationInput[] = [
  { score: 'desc' },
  { correct_count: 'desc' },
  { joined_at: 'asc' },
  { id: 'asc' },
];

/** เงื่อนไขของคนที่อยู่อันดับสูงกว่า ต้องตรงกับ RANK_ORDER เสมอ */
export function rankedAbove(me: {
  id: number;
  score: number;
  correct_count: number;
  joined_at: Date;
}): Prisma.room_participantsWhereInput {
  const { id, score, correct_count, joined_at } = me;
  return {
    OR: [
      { score: { gt: score } },
      { score, correct_count: { gt: correct_count } },
      { score, correct_count, joined_at: { lt: joined_at } },
      { score, correct_count, joined_at, id: { lt: id } },
    ],
  };
}

export const LOBBY_PLAYER_INCLUDE = {
  user: {
    select: {
      id: true,
      employee_id: true,
      name: true,
      role: true,
      departments: { select: { name: true } },
    },
  },
} satisfies Prisma.room_participantsInclude;

export function formatLobbyPlayer(
  p: Prisma.room_participantsGetPayload<{
    include: typeof LOBBY_PLAYER_INCLUDE;
  }>,
) {
  return {
    id: p.id,
    userId: p.user.id,
    employeeId: p.user.employee_id ?? '-',
    name: p.user.name ?? 'ไม่ระบุชื่อ',
    department: p.user.departments?.name ?? 'ไม่ระบุแผนก',
    role: p.user.role ?? ('user' as const),
    isConnected: p.is_connected,
  };
}
