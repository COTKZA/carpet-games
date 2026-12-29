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
  UploadedFile,
  UseFilters,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Roles } from '../../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../auth/guards/roles.guard.js';
import { PerformanceVoteGateway } from '../../users/performance-vote/performance-vote.gateway.js';
import {
  QUIZ_IMAGE_MULTER_OPTIONS,
  QuizUploadExceptionFilter,
} from '../quizzes/quiz-image.service.js';
import { createPerformanceVoteQr } from '../shared/qr-code.util.js';
import { CreatePerformanceTeamDto } from './dto/create-performance-team.dto.js';
import { UpdatePerformanceTeamDto } from './dto/update-performance-team.dto.js';
import { UpdatePerformanceVoteSettingsDto } from './dto/update-performance-vote-settings.dto.js';
import { AdminPerformanceVoteService } from './performance-vote.service.js';

@Controller('admin/performance-vote')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class AdminPerformanceVoteController {
  constructor(
    private readonly performanceVoteService: AdminPerformanceVoteService,
    private readonly performanceVoteGateway: PerformanceVoteGateway,
  ) {}

  @Get('results')
  getResults() {
    return this.performanceVoteService.getResults();
  }

  @Get('qr')
  getQr(@Query('baseUrl') baseUrl?: string) {
    return createPerformanceVoteQr(baseUrl);
  }

  @Patch('settings')
  async updateSettings(@Body() dto: UpdatePerformanceVoteSettingsDto) {
    const settings = await this.performanceVoteService.setOpen(dto.isOpen);
    await this.broadcastChange();
    return settings;
  }

  // รูปทีมใช้ข้อจำกัดเดียวกับรูปคำถาม คือ JPG, PNG, WebP ไม่เกิน 10 MB
  @Post('teams')
  @UseFilters(QuizUploadExceptionFilter)
  @UseInterceptors(FileInterceptor('image', QUIZ_IMAGE_MULTER_OPTIONS))
  async createTeam(
    @Body() dto: CreatePerformanceTeamDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const team = await this.performanceVoteService.createTeam(dto.teamNo, file);
    await this.broadcastChange();
    return team;
  }

  @Patch('teams/:id')
  @UseFilters(QuizUploadExceptionFilter)
  @UseInterceptors(FileInterceptor('image', QUIZ_IMAGE_MULTER_OPTIONS))
  async updateTeam(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePerformanceTeamDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const team = await this.performanceVoteService.updateTeam(
      id,
      dto.teamNo,
      file,
    );
    await this.broadcastChange();
    return team;
  }

  @Delete('teams/:id')
  async deleteTeam(@Param('id', ParseIntPipe) id: number) {
    const result = await this.performanceVoteService.deleteTeam(id);
    await this.broadcastChange();
    return result;
  }

  @Post('reset')
  async resetVotes() {
    const result = await this.performanceVoteService.resetVotes();
    this.performanceVoteGateway.broadcastVotesReset();
    this.performanceVoteGateway.broadcastResults();
    return result;
  }

  private async broadcastChange() {
    await this.performanceVoteGateway.broadcastPublicState();
    this.performanceVoteGateway.broadcastResults();
  }
}
