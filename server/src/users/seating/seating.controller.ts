import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard.js';
import type { jwtUser } from '../../auth/interfaces/jwt-user.interface.js';
import { CheckInDto } from './dto/checkin.dto.js';
import { SeatingGateway } from './seating.gateway.js';
import { UsersSeatingService } from './seating.service.js';

@Controller('seating')
export class UsersSeatingController {
  constructor(
    private readonly usersSeatingService: UsersSeatingService,
    private readonly seatingGateway: SeatingGateway,
  ) {}

  @Get('preview/:code')
  getPublicPreview(@Param('code') code: string, @Query('t') token?: string) {
    return this.usersSeatingService.getPublicTablePreview(code, token);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  getMySeating(@Req() req: Request & { user: jwtUser }) {
    return this.usersSeatingService.getMySeating(req.user.id);
  }

  @Post('checkin')
  @UseGuards(JwtAuthGuard)
  async checkIn(
    @Body() dto: CheckInDto,
    @Req() req: Request & { user: jwtUser },
  ) {
    const { result, changedTableCode } =
      await this.usersSeatingService.checkInByQr(
        req.user.id,
        dto.tableCode,
        dto.token,
      );

    if (changedTableCode) {
      this.seatingGateway.broadcastAdminOverviewUpdated();
      this.seatingGateway.broadcastTableUpdated(changedTableCode);
    }

    return result;
  }
}
