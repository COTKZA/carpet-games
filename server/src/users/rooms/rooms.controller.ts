import {
  Controller,
  DefaultValuePipe,
  Get,
  Param,
  ParseIntPipe,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard.js';
import type { jwtUser } from '../../auth/interfaces/jwt-user.interface.js';
import { UsersRoomsService } from './rooms.service.js';

@Controller('users/rooms')
@UseGuards(JwtAuthGuard)
export class UsersRoomsController {
  constructor(private readonly roomsService: UsersRoomsService) {}

  @Get()
  findAvailableRooms() {
    return this.roomsService.findAvailableRooms();
  }

  @Get(':code')
  findRoomByCode(
    @Param('code') code: string,
    @Req() req: Request & { user: jwtUser },
  ) {
    return this.roomsService.findRoomByCode(code, req.user.id);
  }

  @Get(':code/qr')
  getJoinQr(@Param('code') code: string, @Query('baseUrl') baseUrl?: string) {
    return this.roomsService.getJoinQr(code, baseUrl);
  }

  @Get(':code/players')
  getPlayers(
    @Param('code') code: string,
    @Query('beforeId', new ParseIntPipe({ optional: true })) beforeId?: number,
  ) {
    return this.roomsService.getPlayers(code, beforeId);
  }

  @Get(':code/leaderboard')
  getLeaderboard(
    @Param('code') code: string,
    @Req() req: Request & { user: jwtUser },
    @Query('offset', new DefaultValuePipe(0), ParseIntPipe) offset: number,
  ) {
    return this.roomsService.getLeaderboard(
      code,
      req.user.id,
      Math.max(0, offset),
    );
  }

  @Get(':code/result')
  getResult(
    @Param('code') code: string,
    @Req() req: Request & { user: jwtUser },
  ) {
    return this.roomsService.getResult(code, req.user.id);
  }
}
