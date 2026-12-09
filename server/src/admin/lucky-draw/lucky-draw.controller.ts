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
import { CancelWinnersDto } from './dto/cancel-winners.dto.js';
import { CreateParticipantDto } from './dto/create-participant.dto.js';
import { CreatePrizeDto } from './dto/create-prize.dto.js';
import { ExecuteDrawDto } from './dto/execute-draw.dto.js';
import { UpdateParticipantDto } from './dto/update-participant.dto.js';
import { UpdatePrizeDto } from './dto/update-prize.dto.js';
import {
  AdminLuckyDrawService,
  type LuckyEligibilityMode,
} from './lucky-draw.service.js';

function parseOptionalInt(value?: string): number | undefined {
  if (!value) return undefined;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}

function parseOptionalBool(
  value: string | undefined,
  defaultValue: boolean,
): boolean {
  if (value === undefined) return defaultValue;
  return value === 'true' || value === '1';
}

function parseOptionalIntList(value?: string): number[] | undefined {
  if (!value) return undefined;
  const parsed = value
    .split(',')
    .map((part) => Number.parseInt(part.trim(), 10))
    .filter((num) => Number.isFinite(num) && num > 0);
  return parsed.length > 0 ? parsed : undefined;
}

@Controller('admin/lucky-draw')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class AdminLuckyDrawController {
  constructor(private readonly luckyDrawService: AdminLuckyDrawService) {}

  @Get('eligible')
  getEligible(
    @Query('mode') mode?: string,
    @Query('includeAllUsers') includeAllUsers?: string,
    @Query('roomId') roomId?: string,
    @Query('excludeAdmins') excludeAdmins?: string,
    @Query('excludePreviousWinners') excludePreviousWinners?: string,
    @Query('department') department?: string,
    @Query('search') search?: string,
    @Query('excludedUserIds') excludedUserIds?: string,
    @Query('includedUserIds') includedUserIds?: string,
  ) {
    const validMode: LuckyEligibilityMode =
      mode === 'online' || mode === 'participants' || mode === 'both'
        ? mode
        : 'both';

    return this.luckyDrawService.getEligibleUsers({
      mode: validMode,
      includeAllUsers: parseOptionalBool(includeAllUsers, false),
      roomId: parseOptionalInt(roomId),
      excludeAdmins: parseOptionalBool(excludeAdmins, true),
      excludePreviousWinners: parseOptionalBool(excludePreviousWinners, true),
      department,
      search,
      excludedUserIds: parseOptionalIntList(excludedUserIds),
      includedUserIds: parseOptionalIntList(includedUserIds),
    });
  }

  @Get('users')
  listSelectableUsers(
    @Query('search') search?: string,
    @Query('department') department?: string,
  ) {
    return this.luckyDrawService.listSelectableUsers({ search, department });
  }

  @Post('participants')
  createParticipant(@Body() dto: CreateParticipantDto) {
    return this.luckyDrawService.createParticipant(dto);
  }

  @Patch('participants/:id')
  updateParticipant(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateParticipantDto,
  ) {
    return this.luckyDrawService.updateParticipant(id, dto);
  }

  @Delete('participants/:id')
  deleteParticipant(@Param('id', ParseIntPipe) id: number) {
    return this.luckyDrawService.deleteParticipant(id);
  }

  @Get('prizes')
  listPrizes() {
    return this.luckyDrawService.listPrizes();
  }

  @Post('prizes')
  createPrize(@Body() dto: CreatePrizeDto) {
    return this.luckyDrawService.createPrize(dto);
  }

  @Patch('prizes/:id')
  updatePrize(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePrizeDto,
  ) {
    return this.luckyDrawService.updatePrize(id, dto);
  }

  @Delete('prizes/:id')
  deletePrize(@Param('id', ParseIntPipe) id: number) {
    return this.luckyDrawService.deletePrize(id);
  }

  @Post('draw')
  executeDraw(
    @Body() dto: ExecuteDrawDto,
    @Req() req: Request & { user: jwtUser },
  ) {
    return this.luckyDrawService.executeDraw(dto, req.user.id);
  }

  @Get('winners')
  listWinners(@Query('prizeId') prizeId?: string) {
    return this.luckyDrawService.listWinners(parseOptionalInt(prizeId));
  }

  @Patch('winners/:id/cancel')
  cancelWinner(@Param('id', ParseIntPipe) id: number) {
    return this.luckyDrawService.cancelWinner(id);
  }

  @Post('winners/cancel-batch')
  cancelWinnersBatch(@Body() dto: CancelWinnersDto) {
    return this.luckyDrawService.cancelWinnersBatch(dto.drawIds);
  }

  @Post('reset')
  resetDraws(@Body('prizeId') prizeId?: number) {
    const parsedPrizeId =
      typeof prizeId === 'number' && Number.isFinite(prizeId) && prizeId > 0
        ? prizeId
        : undefined;
    return this.luckyDrawService.resetDraws(parsedPrizeId);
  }
}
