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
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { Roles } from '../../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../auth/guards/roles.guard.js';
import type { jwtUser } from '../../auth/interfaces/jwt-user.interface.js';
import { SeatingGateway } from '../../users/seating/seating.gateway.js';
import { AdminCheckInDto } from './dto/admin-checkin.dto.js';
import { AssignSeatDto } from './dto/assign-seat.dto.js';
import { CreateTableDto } from './dto/create-table.dto.js';
import { AdminSeatingService } from './seating.service.js';

@Controller('admin/seating')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class AdminSeatingController {
  constructor(
    private readonly adminSeatingService: AdminSeatingService,
    private readonly seatingGateway: SeatingGateway,
  ) {}

  @Get()
  getOverview() {
    return this.adminSeatingService.getAdminOverview();
  }

  @Get('users')
  listUsersForAssignment(
    @Query('search') search?: string,
    @Query('onlyUnassigned') onlyUnassigned?: string,
  ) {
    const unassignedOnly = onlyUnassigned !== 'false';
    return this.adminSeatingService.listUsersForAssignment(
      search,
      unassignedOnly,
    );
  }

  @Get('qr-codes')
  getAllTableQrs(@Query('baseUrl') baseUrl?: string) {
    return this.adminSeatingService.generateAllTableQrs(baseUrl);
  }

  @Get('tables/:code/qr')
  async downloadTableQrPng(
    @Param('code') code: string,
    @Query('baseUrl') baseUrl: string | undefined,
    @Res() res: Response,
  ) {
    const { buffer, filename } =
      await this.adminSeatingService.generateTableQrPng(code, baseUrl);
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Cache-Control', 'no-store');
    res.send(buffer);
  }

  @Post('tables')
  async createTable(@Body() dto: CreateTableDto) {
    const created = await this.adminSeatingService.createTable(dto);
    this.seatingGateway.broadcastAdminOverviewUpdated();
    return created;
  }

  @Delete('tables/:id')
  async deleteTable(@Param('id', ParseIntPipe) id: number) {
    const result = await this.adminSeatingService.deleteTable(id);
    this.seatingGateway.broadcastAdminOverviewUpdated();
    this.seatingGateway.broadcastTableUpdated(result.code);
    return result;
  }

  @Post('tables/:id/regenerate-token')
  async regenerateTableToken(@Param('id', ParseIntPipe) id: number) {
    const result = await this.adminSeatingService.regenerateTableToken(id);
    this.seatingGateway.broadcastAdminOverviewUpdated();
    return result;
  }

  @Patch('seats/:seatId/assign')
  async assignSeat(
    @Param('seatId', ParseIntPipe) seatId: number,
    @Body() dto: AssignSeatDto,
  ) {
    const { seat, affectedTableCodes } =
      await this.adminSeatingService.assignSeat(
        seatId,
        dto.userId ?? null,
        Boolean(dto.forceMove),
      );
    this.seatingGateway.broadcastAdminOverviewUpdated();
    for (const code of affectedTableCodes) {
      this.seatingGateway.broadcastTableUpdated(code);
    }
    return seat;
  }

  @Patch('seats/:seatId/checkin')
  async toggleCheckIn(
    @Param('seatId', ParseIntPipe) seatId: number,
    @Body() dto: AdminCheckInDto,
    @Req() req: Request & { user: jwtUser },
  ) {
    const { seat, tableCode } =
      await this.adminSeatingService.adminToggleCheckIn(
        seatId,
        dto.checkedIn,
        req.user.id,
      );
    this.seatingGateway.broadcastAdminOverviewUpdated();
    this.seatingGateway.broadcastTableUpdated(tableCode);
    return seat;
  }

  @Post('reset-checkins')
  async resetAllCheckIns() {
    const result = await this.adminSeatingService.resetAllCheckIns();
    this.seatingGateway.broadcastAdminOverviewUpdated();
    this.seatingGateway.broadcastAllTablesUpdated();
    return result;
  }
}
