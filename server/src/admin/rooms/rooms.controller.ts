import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { Roles } from '../../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../auth/guards/roles.guard.js';
import type { jwtUser } from '../../auth/interfaces/jwt-user.interface.js';
import { CreateRoomDto } from './dto/create-room.dto.js';
import { UpdateRoomDto } from './dto/update-room.dto.js';
import { UpdateRoomStatusDto } from './dto/update-room-status.dto.js';
import { AdminRoomsService } from './rooms.service.js';

@Controller('admin/rooms')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class AdminRoomsController {
  constructor(private readonly roomsService: AdminRoomsService) {}

  @Get()
  findAll(
    @Query('status') status?: string,
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const parsedPage = Number.parseInt(page ?? '1', 10);
    const parsedLimit = Number.parseInt(limit ?? '10', 10);

    return this.roomsService.findAll({
      status,
      search,
      page: Number.isFinite(parsedPage) && parsedPage >= 1 ? parsedPage : 1,
      limit:
        Number.isFinite(parsedLimit) && parsedLimit >= 1
          ? Math.min(parsedLimit, 100)
          : 10,
    });
  }

  @Get(':id/qr')
  getJoinQr(
    @Param('id', ParseIntPipe) id: number,
    @Query('baseUrl') baseUrl?: string,
  ) {
    return this.roomsService.generateJoinQr(id, baseUrl);
  }

  @Post()
  create(
    @Body() dto: CreateRoomDto,
    @Req() req: Request & { user: jwtUser },
  ) {
    return this.roomsService.create(dto, req.user.id);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateRoomDto) {
    return this.roomsService.update(id, dto);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRoomStatusDto,
  ) {
    return this.roomsService.updateStatus(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.roomsService.remove(id);
  }
}
