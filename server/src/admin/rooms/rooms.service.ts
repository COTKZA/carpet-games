import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { GameGateway } from '../../users/game/game.gateway.js';
import { createRoomJoinQr } from '../shared/qr-code.util.js';
import type { CreateRoomDto } from './dto/create-room.dto.js';
import type { UpdateRoomDto } from './dto/update-room.dto.js';
import type { UpdateRoomStatusDto } from './dto/update-room-status.dto.js';
import type { room_status } from '../../../generated/prisma/client.js';

const DEFAULT_THEMES = ['navy', 'teal', 'amber', 'rose'] as const;
const DEFAULT_ICONS = ['sparkles', 'shield', 'palette', 'zap'] as const;
const EDITABLE_STATUSES: room_status[] = ['upcoming', 'open'];
const NOT_EDITABLE_MESSAGE =
  'แก้ไขได้เฉพาะห้องที่ยังไม่เริ่มแข่งขัน ห้องนี้เริ่มหรือจบการแข่งขันแล้ว';

function buildDefaultDescription(quizSetTitle: string): string {
  return `แข่งขันตอบคำถามจากชุด "${quizSetTitle}" ร่วมสนุกและชิงคะแนนโบนัสความไว`;
}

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
    const room = await this.prisma.rooms.findUnique({
      where: { id },
      select: { code: true, title: true },
    });

    if (!room) {
      throw new NotFoundException('ไม่พบห้องเล่นเกมนี้');
    }

    return { data: await createRoomJoinQr(room, rawBaseUrl) };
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
          dto.description?.trim() || buildDefaultDescription(quizSet.title),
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

  async update(id: number, dto: UpdateRoomDto) {
    const existing = await this.prisma.rooms.findUnique({
      where: { id },
      select: {
        code: true,
        title: true,
        description: true,
        quiz_set_id: true,
        max_players: true,
        time_per_question: true,
        status: true,
        cover_theme: true,
        icon: true,
        quiz_set: { select: { title: true } },
        _count: {
          select: {
            participants: { where: { left_at: null } },
          },
        },
      },
    });

    if (!existing) {
      throw new NotFoundException('ไม่พบห้องเล่นเกมนี้');
    }

    if (!EDITABLE_STATUSES.includes(existing.status)) {
      throw new BadRequestException(NOT_EDITABLE_MESSAGE);
    }

    const title = (dto.title ?? existing.title).trim();
    if (!title) {
      throw new BadRequestException('กรุณากรอกชื่อห้องเล่นเกม');
    }

    const maxPlayers =
      dto.maxPlayers === undefined ? existing.max_players : dto.maxPlayers;
    const currentPlayers = existing._count.participants;
    if (
      dto.maxPlayers !== undefined &&
      maxPlayers !== null &&
      maxPlayers < currentPlayers
    ) {
      throw new BadRequestException(
        `ตอนนี้มีผู้เล่นในห้อง ${currentPlayers} คน จำนวนผู้เล่นสูงสุดต้องไม่น้อยกว่านี้`,
      );
    }

    const quizSetId = dto.quizSetId ?? existing.quiz_set_id;
    let quizSetTitle = existing.quiz_set.title;
    if (quizSetId !== existing.quiz_set_id) {
      const quizSet = await this.prisma.quiz_sets.findFirst({
        where: { id: quizSetId, deleted_at: null },
        select: { title: true },
      });
      if (!quizSet) {
        throw new NotFoundException('ไม่พบชุดคำถามที่เลือก');
      }
      quizSetTitle = quizSet.title;
    }

    // คำอธิบายที่ระบบสร้างให้มีชื่อชุดคำถามอยู่ จึงต้องเปลี่ยนตามชุดใหม่
    const description = (dto.description ?? existing.description ?? '').trim();
    const isDefaultDescription =
      !description ||
      description === buildDefaultDescription(existing.quiz_set.title);

    // เช็กสถานะซ้ำตอนบันทึก กันกรณีเกมเริ่มไประหว่างที่แอดมินกำลังแก้ไข
    const { count } = await this.prisma.rooms.updateMany({
      where: { id, status: { in: EDITABLE_STATUSES } },
      data: {
        title,
        description: isDefaultDescription
          ? buildDefaultDescription(quizSetTitle)
          : description,
        quiz_set_id: quizSetId,
        max_players: maxPlayers,
        time_per_question: dto.timePerQuestion ?? existing.time_per_question,
        cover_theme: dto.coverTheme?.trim() || existing.cover_theme,
        icon: dto.icon ?? existing.icon,
      },
    });

    if (count === 0) {
      throw new BadRequestException(NOT_EDITABLE_MESSAGE);
    }

    const updated = await this.prisma.rooms.findUnique({
      where: { id },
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

    if (!updated) {
      throw new NotFoundException('ไม่พบห้องเล่นเกมนี้');
    }

    this.gameGateway.broadcastRoomsUpdated();
    await this.gameGateway.broadcastLobbyState(existing.code);

    return {
      data: this.formatRoom(updated),
      message: 'บันทึกการแก้ไขห้องสำเร็จ',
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
