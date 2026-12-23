import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { GameGateway } from '../../users/game/game.gateway.js';
import { createQrSvgDataUrl, resolveSafeBaseUrl } from '../shared/qr-code.util.js';
import type { CreateRoomDto } from './dto/create-room.dto.js';
import type { UpdateRoomStatusDto } from './dto/update-room-status.dto.js';
import type { room_status } from '../../../generated/prisma/client.js';

const DEFAULT_THEMES = ['navy', 'teal', 'amber', 'rose'] as const;
const DEFAULT_ICONS = ['sparkles', 'shield', 'palette', 'zap'] as const;

@Injectable()
export class AdminRoomsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly gameGateway: GameGateway,
  ) {}

  private formatRoom(room: {
    id: number;
    code: string;
    title: string;
    description: string | null;
    quiz_set_id: number;
    max_players: number | null;
    time_per_question: number | null;
    status: room_status;
    is_locked: boolean;
    cover_theme: string | null;
    icon: string | null;
    created_at: Date;
    quiz_set: {
      title: string;
      default_time_sec: number;
      _count: { questions: number };
    };
    _count: { participants: number };
  }) {
    return {
      id: room.id,
      code: room.code,
      title: room.title,
      description: room.description ?? '',
      quizSetId: room.quiz_set_id,
      quizSet: room.quiz_set.title,
      players: room._count.participants,
      maxPlayers: room.max_players,
      rounds: room.quiz_set._count.questions,
      timePerQuestion: room.time_per_question ?? room.quiz_set.default_time_sec,
      status: room.status,
      isLocked: room.is_locked,
      coverTheme: room.cover_theme ?? 'navy',
      icon: room.icon ?? 'sparkles',
      createdAt: room.created_at.toISOString(),
    };
  }

  private async generateRoomCode(): Promise<string> {
    const latestRoom = await this.prisma.rooms.findFirst({
      orderBy: { id: 'desc' },
      select: { id: true, code: true },
    });

    let nextNumber = 101;
    if (latestRoom) {
      const match = latestRoom.code.match(/RM-(\d+)/i);
      const parsed = match ? Number.parseInt(match[1], 10) : latestRoom.id + 100;
      nextNumber = Math.max(parsed + 1, latestRoom.id + 101);
    }

    for (let attempt = 0; attempt < 20; attempt++) {
      const candidate = `RM-${nextNumber + attempt}`;
      const existing = await this.prisma.rooms.findUnique({
        where: { code: candidate },
        select: { id: true },
      });
      if (!existing) {
        return candidate;
      }
    }

    return `RM-${Date.now().toString().slice(-5)}`;
  }

  async findAll(
    params: {
      status?: string;
      search?: string;
      page?: number;
      limit?: number;
    } = {},
  ) {
    const validStatuses: room_status[] = [
      'upcoming',
      'open',
      'playing',
      'finished',
    ];
    const statusFilter =
      params.status && validStatuses.includes(params.status as room_status)
        ? (params.status as room_status)
        : undefined;

    const trimmedSearch = params.search?.trim();
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(100, Math.max(1, params.limit ?? 10));

    const where = {
      ...(statusFilter ? { status: statusFilter } : {}),
      ...(trimmedSearch
        ? {
            OR: [
              { title: { contains: trimmedSearch } },
              { code: { contains: trimmedSearch } },
              { quiz_set: { title: { contains: trimmedSearch } } },
            ],
          }
        : {}),
    };

    const [total, rooms] = await Promise.all([
      this.prisma.rooms.count({ where }),
      this.prisma.rooms.findMany({
        where,
        include: {
          quiz_set: {
            select: {
              title: true,
              default_time_sec: true,
              _count: {
                select: {
                  questions: { where: { deleted_at: null } },
                },
              },
            },
          },
          _count: {
            select: {
              participants: { where: { left_at: null } },
            },
          },
        },
        orderBy: { created_at: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    const total_page = Math.ceil(total / limit);

    return {
      data: rooms.map((room) => this.formatRoom(room)),
      pagination: {
        total: total,
        page: page,
        limit: limit,
        total_page: total_page,
      },
    };
  }

  async generateJoinQr(id: number, rawBaseUrl?: string) {
    const baseUrl = resolveSafeBaseUrl(rawBaseUrl);

    const room = await this.prisma.rooms.findUnique({
      where: { id },
      select: { code: true, title: true },
    });

    if (!room) {
      throw new NotFoundException('ไม่พบห้องเล่นเกมนี้');
    }

    const joinUrl = `${baseUrl}/join/${encodeURIComponent(room.code)}`;

    return {
      data: {
        code: room.code,
        title: room.title,
        joinUrl,
        qrDataUrl: await createQrSvgDataUrl(joinUrl),
      },
    };
  }

  async create(dto: CreateRoomDto, hostUserId: number) {
    const quizSet = await this.prisma.quiz_sets.findFirst({
      where: { id: dto.quizSetId, deleted_at: null },
      select: {
        id: true,
        title: true,
        _count: {
          select: {
            questions: { where: { deleted_at: null } },
          },
        },
      },
    });

    if (!quizSet) {
      throw new NotFoundException('ไม่พบชุดคำถามที่เลือก');
    }

    const code = await this.generateRoomCode();
    const totalRooms = await this.prisma.rooms.count();
    const coverTheme =
      dto.coverTheme?.trim() ||
      DEFAULT_THEMES[totalRooms % DEFAULT_THEMES.length];
    const icon =
      dto.icon || DEFAULT_ICONS[totalRooms % DEFAULT_ICONS.length];

    const created = await this.prisma.rooms.create({
      data: {
        code,
        title: dto.title.trim(),
        description:
          dto.description?.trim() ||
          `แข่งขันตอบคำถามจากชุด "${quizSet.title}" ร่วมสนุกและชิงคะแนนโบนัสความไว`,
        quiz_set_id: quizSet.id,
        host_user_id: hostUserId,
        max_players: dto.maxPlayers ?? null,
        time_per_question: dto.timePerQuestion,
        status: dto.status ?? 'open',
        cover_theme: coverTheme,
        icon,
      },
      include: {
        quiz_set: {
          select: {
            title: true,
            default_time_sec: true,
            _count: {
              select: {
                questions: { where: { deleted_at: null } },
              },
            },
          },
        },
        _count: {
          select: {
            participants: { where: { left_at: null } },
          },
        },
      },
    });

    this.gameGateway.broadcastRoomsUpdated();

    return {
      data: this.formatRoom(created),
      message: 'สร้างห้องเล่นเกมสำเร็จ',
    };
  }

  async updateStatus(id: number, dto: UpdateRoomStatusDto) {
    const existing = await this.prisma.rooms.findUnique({
      where: { id },
      select: { id: true, status: true },
    });

    if (!existing) {
      throw new NotFoundException('ไม่พบห้องเล่นเกมนี้');
    }

    if (existing.status === 'finished') {
      throw new BadRequestException(
        'ไม่สามารถเปลี่ยนสถานะห้องที่จบการแข่งขันแล้วได้',
      );
    }

    const updated = await this.prisma.rooms.update({
      where: { id },
      data: { status: dto.status },
      include: {
        quiz_set: {
          select: {
            title: true,
            default_time_sec: true,
            _count: {
              select: {
                questions: { where: { deleted_at: null } },
              },
            },
          },
        },
        _count: {
          select: {
            participants: { where: { left_at: null } },
          },
        },
      },
    });

    this.gameGateway.broadcastRoomsUpdated();

    return {
      data: this.formatRoom(updated),
      message: 'อัปเดตสถานะห้องสำเร็จ',
    };
  }

  async remove(id: number) {
    const existing = await this.prisma.rooms.findUnique({
      where: { id },
      select: { id: true, code: true, status: true },
    });

    if (!existing) {
      throw new NotFoundException('ไม่พบห้องเล่นเกมนี้');
    }

    if (existing.status === 'playing') {
      throw new BadRequestException('ไม่สามารถลบห้องที่กำลังแข่งขันอยู่ได้');
    }

    await this.prisma.rooms.delete({ where: { id } });

    this.gameGateway.broadcastRoomsUpdated();

    return {
      data: { id },
      message: 'ลบห้องเล่นเกมสำเร็จ',
    };
  }
}
